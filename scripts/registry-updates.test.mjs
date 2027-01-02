import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { buildRegistryReport, listRegistryEntries } from "./registry-updates.mjs";
import { loadTrialRecords } from "./source-staleness.mjs";

const root = process.cwd();

function record(id, sourceDate, overrides = {}) {
  return {
    id: "sample",
    registryIds: [{ study: "Study 1", id, url: `https://clinicaltrials.gov/study/${id}` }],
    review: {
      date: "2026-12-28",
      sources: [{ label: "Registry", url: `https://clinicaltrials.gov/study/${id}`, sourceDate }],
    },
    ...overrides,
  };
}

function study(id, date, { status = "RECRUITING", hasResults = false } = {}) {
  return {
    protocolSection: {
      identificationModule: { nctId: id },
      statusModule: { overallStatus: status, lastUpdatePostDateStruct: { date } },
    },
    hasResults,
  };
}

const ok = (body) => ({ ok: true, status: 200, json: async () => body });
const options = (fetchImpl) => ({
  fetchImpl,
  retryDelayMs: 0,
  today: new Date("2026-12-28T00:00:00Z"),
});

test("every stored trial registry entry has a dated source to compare against", () => {
  const entries = listRegistryEntries(loadTrialRecords());
  assert.ok(entries.length >= 15);
  assert.deepEqual(
    entries.filter((entry) => !entry.storedDate).map((entry) => `${entry.record} ${entry.id}`),
    [],
    "add a dated ClinicalTrials.gov source for each registry number",
  );
});

test("registry report separates unchanged entries from edited ones", async () => {
  const requested = [];
  const live = {
    NCT00000001: study("NCT00000001", "2026-01-05"),
    NCT00000002: study("NCT00000002", "2026-12-20", { status: "COMPLETED", hasResults: true }),
  };
  const report = await buildRegistryReport(
    [record("NCT00000001", "2026-01-05"), record("NCT00000002", "2026-01-05")],
    options(async (url) => {
      requested.push(url);
      return ok(live[/NCT\d{8}/.exec(url)[0]]);
    }),
  );
  assert.deepEqual(
    report.results.map((item) => item.state),
    ["CURRENT", "CHANGED"],
  );
  assert.equal(requested.length, 2, "a successful request is not repeated");
  assert.ok(requested.every((url) => url.startsWith("https://clinicaltrials.gov/api/v2/studies/")));
  assert.match(report.markdown, /# Trial registry update report \(2026-12-28\)/);
  assert.match(
    report.markdown,
    /\*\*CHANGED\*\* `sample` Study 1 \(NCT00000002\) · stored 2026-01-05 · registry 2026-12-20 · COMPLETED · results posted/,
  );
});

test("registry report flags entries with no usable stored date", async () => {
  const id = "NCT00000003";
  const fetchImpl = async () => ok(study(id, "2026-01-05"));
  const otherStudy = record(id, "2026-01-05");
  otherStudy.review.sources[0].url = "https://clinicaltrials.gov/study/NCT00000004";
  const lookalike = record(id, "2026-01-05");
  lookalike.review.sources[0].url = `https://example.com/study/${id}`;
  for (const sample of [
    record(id, undefined),
    record(id, "2026-01"),
    otherStudy,
    lookalike,
    record(id, "2026-01-05", { review: undefined }),
  ]) {
    const { results } = await buildRegistryReport([sample], options(fetchImpl));
    assert.equal(results[0].state, "NO_BASELINE");
  }
});

test("stored baseline is the newest dated registry source for a study", () => {
  const sample = record("NCT00000007", "2026-01-05");
  sample.review.sources.push(
    {
      label: "Older",
      url: "https://clinicaltrials.gov/study/NCT00000007/",
      sourceDate: "2025-08-01",
    },
    { label: "Undated", url: "https://clinicaltrials.gov/study/NCT00000007" },
    {
      label: "Newer",
      url: "https://clinicaltrials.gov/study/NCT00000007",
      sourceDate: "2026-11-30",
    },
  );
  assert.equal(listRegistryEntries([sample])[0].storedDate, "2026-11-30");
});

test("malformed registry ids fail closed without requesting the registry", async () => {
  let calls = 0;
  const fetchImpl = async () => {
    calls += 1;
    return ok(study("NCT00000006", "2026-01-05"));
  };
  for (const bad of ["NCT1234567", "NCT123456789", "../NCT00000006", "NCT00000006?fields=x"]) {
    const { results, markdown } = await buildRegistryReport(
      [record(bad, "2026-01-05")],
      options(fetchImpl),
    );
    assert.equal(results[0].state, "UNREACHABLE");
    assert.match(markdown, /invalid ClinicalTrials\.gov id/);
  }
  assert.equal(calls, 0);
});

test("registry report retries once and never reports a failed lookup as current", async () => {
  const id = "NCT00000005";
  let calls = 0;
  const flaky = await buildRegistryReport(
    [record(id, "2026-01-05")],
    options(async () => {
      calls += 1;
      if (calls === 1) throw new Error("socket closed");
      return ok(study(id, "2026-01-05"));
    }),
  );
  assert.equal(calls, 2);
  assert.equal(flaky.results[0].state, "CURRENT");

  for (const [response, reason] of [
    [{ ok: false, status: 503 }, /HTTP 503/],
    [ok(study("NCT99999999", "2026-01-05")), /returned NCT99999999 instead/],
    [ok({}), /returned no study number instead/],
    [ok(study(id, "2026-02-30")), /no valid last-update date/],
    [ok(study(id, undefined)), /no valid last-update date/],
  ]) {
    let attempts = 0;
    const { results, markdown } = await buildRegistryReport(
      [record(id, "2026-01-05")],
      options(async () => {
        attempts += 1;
        return response;
      }),
    );
    assert.equal(attempts, 2);
    assert.equal(results[0].state, "UNREACHABLE");
    assert.match(markdown, reason);
  }
});

test("registry check exits non-zero for edited or unreachable entries and writes the job summary", () => {
  const dir = mkdtempSync(join(tmpdir(), "anagen-registry-"));
  try {
    const stored = Object.fromEntries(
      listRegistryEntries(loadTrialRecords()).map((entry) => [entry.id, entry.storedDate]),
    );
    const run = (name, body) => {
      const summary = join(dir, `${name}.md`);
      const stub = `const stored = ${JSON.stringify(stored)};
        globalThis.fetch = async (url) => {
          const id = /NCT\\d{8}/.exec(String(url))[0];
          ${body}
          return new Response(JSON.stringify({
            protocolSection: {
              identificationModule: { nctId: id },
              statusModule: { overallStatus: "COMPLETED", lastUpdatePostDateStruct: { date } },
            },
          }));
        };`;
      const result = spawnSync(
        process.execPath,
        [
          "--import",
          `data:text/javascript,${encodeURIComponent(stub)}`,
          join(root, "scripts/registry-updates.mjs"),
        ],
        { encoding: "utf8", env: { ...process.env, GITHUB_STEP_SUMMARY: summary } },
      );
      assert.equal(readFileSync(summary, "utf8"), result.stdout);
      return result;
    };

    const current = run("current", "const date = stored[id];");
    assert.equal(current.status, 0, current.stderr);
    assert.doesNotMatch(current.stdout, /CHANGED|NO_BASELINE|UNREACHABLE/);

    const changed = run(
      "changed",
      'const date = id === "NCT07819435" ? "2030-01-01" : stored[id];',
    );
    assert.equal(changed.status, 1);
    assert.equal(changed.stdout.match(/\*\*CHANGED\*\*/g).length, 1);
    assert.match(changed.stdout, /\*\*CHANGED\*\* `pp405` AWAKEN \(NCT07819435\)/);

    const unreachable = run(
      "unreachable",
      'if (id === "NCT07327359") return new Response("down", { status: 503 });\nconst date = stored[id];',
    );
    assert.equal(unreachable.status, 1);
    assert.equal(unreachable.stdout.match(/\*\*UNREACHABLE\*\*/g).length, 1);
    assert.match(
      unreachable.stdout,
      /\*\*UNREACHABLE\*\* `olx72021` .* \(NCT07327359\) .*HTTP 503/,
    );
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("weekly workflow runs the registry check even when the review-age check fails", () => {
  const workflow = readFileSync(
    join(root, ".github/workflows/trial-source-staleness.yml"),
    "utf8",
  ).replace(/\r\n/g, "\n");
  assert.match(workflow, /schedule:\n\s+- cron:/);
  assert.match(
    workflow,
    /- name: [^\n]+\n\s+if: \$\{\{ !cancelled\(\) \}\}\n\s+run: node scripts\/registry-updates\.mjs\n/,
  );
  // Worst case is two 20 s attempts plus a 3 s retry delay per registry entry.
  const worstCaseMinutes = (listRegistryEntries(loadTrialRecords()).length * (2 * 20 + 3)) / 60;
  const timeout = Number(/timeout-minutes:\s*(\d+)/.exec(workflow)?.[1]);
  assert.ok(
    timeout >= Math.ceil(worstCaseMinutes),
    `job timeout (${timeout} min) must cover worst-case sequential lookups (${worstCaseMinutes.toFixed(1)} min)`,
  );
});
