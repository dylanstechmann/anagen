import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, symlinkSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { validateProgramRecordSchema } from "./audit-catalog-freshness.mjs";
import {
  MAX_AGE_DAYS,
  buildStalenessReport,
  loadProgramRecords,
  loadTrialRecords,
  resolveAsOfDate,
} from "./source-staleness.mjs";

const root = process.cwd();

function addUtcDays(isoDate, days) {
  const ms = Date.parse(`${isoDate}T00:00:00Z`) + days * 86_400_000;
  return new Date(ms).toISOString().slice(0, 10);
}

test("canonical trial records and program records have valid schemas and auditable reviews at each record's own review date", () => {
  const records = loadTrialRecords();
  const programs = loadProgramRecords();
  assert.ok(records.length >= 3);
  assert.deepEqual(
    records.map((r) => r.id),
    [
      "abs-201",
      "amp-303",
      "ccca-wound-pilot",
      "clascoterone",
      "dutasteride",
      "epi-001",
      "et-02",
      "gt20029",
      "hmi-115",
      "kx-826",
      "microneedling",
      "olx72021",
      "oral-finasteride",
      "oral-minoxidil",
      "pdl-cell-sheets",
      "pdl-integrated-implant",
      "pp405",
      "regroth",
      "rls-1496",
      "sdsc-cell-therapy",
      "tdm-105795",
      "topical-finasteride",
      "topical-minoxidil",
      "trg035",
      "vdphl01",
      "wihn",
    ],
  );
  assert.deepEqual(
    programs.map((p) => p.id),
    [
      "bioengineered-tooth-germ",
      "conventional-dental-implant",
      "hair-transplant",
      "ipsc-organoid",
      "ipsc-tooth-organoid",
      "organtech",
      "orthodontic-retention",
      "periodontal-regeneration",
      "tooth-autotransplantation",
    ],
  );

  const trialSchema = JSON.parse(
    readFileSync(join(root, "docs/data/trial-record.schema.json"), "utf8"),
  );
  const programSchema = JSON.parse(
    readFileSync(join(root, "docs/programs/program-record.schema.json"), "utf8"),
  );
  assert.deepEqual(trialSchema.properties.status.enum, [
    "planned",
    "authorized",
    "recruiting",
    "completed",
    "results-reported",
    "approved",
  ]);

  // Evaluate each live record at its own review.date so refreshing one record
  // never fails tests because another record has an older review cadence.
  for (const record of records) {
    assert.ok(record.registryIds.every((trial) => /^NCT\d{8}$/.test(trial.id)));
    assert.ok(record.review.sources.every((source) => source.url.startsWith("https://")));
    const report = buildStalenessReport([record], new Date(`${record.review.date}T00:00:00Z`));
    assert.equal(report.results[0].state, "FRESH", `${record.id} must be FRESH on its review.date`);
    assert.equal(report.results[0].daysOld, 0);
    assert.match(report.markdown, /does not certify that an external URL remains live/);
  }

  for (const program of programs) {
    const schemaErrors = validateProgramRecordSchema(program, programSchema);
    assert.deepEqual(schemaErrors, [], `${program.id} schema errors: ${schemaErrors.join("; ")}`);
    const report = buildStalenessReport([], new Date(`${program.review.date}T00:00:00Z`), {
      programRecords: [program],
    });
    assert.equal(
      report.results[0].state,
      "FRESH",
      `${program.id} must be FRESH on its review.date`,
    );
    assert.match(report.markdown, new RegExp(`\`${program.id}\` \\(program\\)`));
  }
});

test("review age reports become stale after the 90-day review window expires", () => {
  const synthTrial = {
    id: "synth-trial",
    status: "results-reported",
    milestones: [{ study: "302", status: "results-reported", sourceDate: "2026-04-27" }],
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Primary release",
          url: "https://clinicaltrials.gov/study/NCT06724614",
          sourceDate: "2026-04-27",
        },
      ],
    },
  };
  const synthProgram = {
    id: "synth-program",
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Preclinical paper",
          url: "https://pubmed.ncbi.nlm.nih.gov/41762869/",
        },
      ],
    },
  };

  const onBoundary = buildStalenessReport(
    [synthTrial],
    new Date(`${addUtcDays("2026-10-03", MAX_AGE_DAYS)}T00:00:00Z`),
    { programRecords: [synthProgram] },
  );
  assert.deepEqual(
    onBoundary.results.map(({ state }) => state),
    ["FRESH", "FRESH"],
  );

  const pastBoundary = buildStalenessReport(
    [synthTrial],
    new Date(`${addUtcDays("2026-10-03", MAX_AGE_DAYS + 1)}T00:00:00Z`),
    { programRecords: [synthProgram] },
  );
  assert.deepEqual(
    pastBoundary.results.map(({ state }) => state),
    ["STALE", "STALE"],
  );
  assert.match(pastBoundary.markdown, /STALE/);
});

test("programRecords fail closed on invalid optional sourceDate, non-HTTPS URL, missing sources, and schema drift", () => {
  const programSchema = JSON.parse(
    readFileSync(join(root, "docs/programs/program-record.schema.json"), "utf8"),
  );
  const validProgram = {
    id: "synth-prog",
    name: "Synthetic germ",
    org: "Lab",
    phase: "Preclinical",
    statusLabel: "preclinical",
    year: "2026+",
    horizon: "multiply",
    mechanism: "Reconstitution",
    signal: "Mouse model",
    why: "Research path",
    comparison: { target: "Germ", limits: "Preclinical", timeline: "TBD" },
    review: {
      date: "2026-11-12",
      sources: [
        {
          label: "Preclinical paper",
          url: "https://pubmed.ncbi.nlm.nih.gov/41762869/",
          sourceDate: "2026-11",
        },
      ],
    },
  };
  assert.deepEqual(validateProgramRecordSchema(validProgram, programSchema), []);

  const badCases = [
    [
      "empty sources",
      (p) => {
        p.review.sources = [];
      },
    ],
    [
      "non-HTTPS source URL",
      (p) => {
        p.review.sources[0].url = "http://pubmed.ncbi.nlm.nih.gov/41762869/";
      },
    ],
    [
      "sourceDate after review.date",
      (p) => {
        p.review.sources[0].sourceDate = "2026-11-13";
      },
    ],
    [
      "impossible optional sourceDate",
      (p) => {
        p.review.sources[0].sourceDate = "2026-02-30";
      },
    ],
    [
      "future review.date",
      (p) => {
        p.review.date = "2026-12-01";
      },
    ],
  ];
  for (const [label, mutate] of badCases) {
    const mutated = structuredClone(validProgram);
    mutate(mutated);
    const res = buildStalenessReport([], new Date("2026-11-15T00:00:00Z"), {
      programRecords: [mutated],
    }).results[0];
    assert.equal(res.state, "UNVERIFIED", `expected UNVERIFIED for ${label}`);
  }

  const badSchema = structuredClone(validProgram);
  badSchema.compareId = "legacy-unused-field";
  badSchema.horizon = "unknown";
  const schemaErrors = validateProgramRecordSchema(badSchema, programSchema);
  assert.ok(schemaErrors.some((e) => e.includes("unexpected property 'compareId'")));
  assert.ok(schemaErrors.some((e) => e.includes("schema.horizon")));
});

test("future, impossible and malformed review dates fail closed without cascading false reasons", () => {
  const today = new Date("2026-10-04T00:00:00Z");
  const synthRecord = {
    id: "synth-trial",
    status: "results-reported",
    milestones: [{ study: "302", status: "results-reported", sourceDate: "2026-04-27" }],
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Primary release",
          url: "https://clinicaltrials.gov/study/NCT06724614",
          sourceDate: "2026-04-27",
        },
      ],
    },
  };

  for (const date of ["2026-10-05", "2026-02-30", "2026-13-01", "2026-10", "bad", null]) {
    const record = structuredClone(synthRecord);
    record.review.date = date;
    const result = buildStalenessReport([record], today).results[0];
    assert.equal(result.state, "UNVERIFIED", String(date));
    assert.ok(result.reasons.some((reason) => reason.startsWith("review_date_")));
    assert.equal(
      result.reasons.includes("source_metadata_invalid_or_after_review"),
      false,
      `unexpected cascading source reason for ${String(date)}`,
    );
    assert.equal(
      result.reasons.includes("status_or_milestone_metadata_invalid"),
      false,
      `unexpected cascading milestone reason for ${String(date)}`,
    );
  }
  assert.throws(() => buildStalenessReport([], new Date("bad")), /valid as-of date/);
});

test("resolveAsOfDate rejects empty or impossible SOURCE_STALENESS_AS_OF dates", () => {
  for (const bad of ["", "   ", "2026-02-30", "2026-13-01", "not-a-date"]) {
    assert.throws(
      () => resolveAsOfDate({ SOURCE_STALENESS_AS_OF: bad }),
      /Invalid SOURCE_STALENESS_AS_OF/,
      `expected rejection for ${JSON.stringify(bad)}`,
    );
  }
  const ok = resolveAsOfDate({ SOURCE_STALENESS_AS_OF: "2026-12-26" });
  assert.equal(ok.toISOString().slice(0, 10), "2026-12-26");
});

test("one invalid linked source cannot be hidden by other valid sources", () => {
  const base = {
    id: "synth-trial",
    status: "results-reported",
    milestones: [{ study: "302", status: "results-reported", sourceDate: "2026-04-27" }],
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Source A",
          url: "https://clinicaltrials.gov/study/NCT06724614",
          sourceDate: "2026-04-27",
        },
        {
          label: "Source B",
          url: "https://clinicaltrials.gov/study/NCT06972264",
          sourceDate: "2026-08-11",
        },
      ],
    },
  };
  for (const change of [
    { sourceDate: "2026-02-30" },
    { sourceDate: "2026-10-04" },
    { sourceDate: "yesterday" },
    { label: " " },
    { url: "javascript:alert(1)" },
  ]) {
    const record = structuredClone(base);
    Object.assign(record.review.sources[0], change);
    const result = buildStalenessReport([record], new Date("2026-10-04T00:00:00Z")).results[0];
    assert.equal(result.state, "UNVERIFIED", JSON.stringify(change));
    assert.ok(result.reasons.includes("source_metadata_invalid_or_after_review"));
  }
});

test("missing or invalid milestone metadata is unverified", () => {
  const base = {
    id: "synth-trial",
    status: "results-reported",
    milestones: [{ study: "302", status: "results-reported", sourceDate: "2026-04-27" }],
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Source A",
          url: "https://clinicaltrials.gov/study/NCT06724614",
          sourceDate: "2026-04-27",
        },
      ],
    },
  };
  for (const milestones of [
    undefined,
    [],
    [null],
    [{ status: "approved", sourceDate: "2026-02-30" }],
    [{ status: "invented", sourceDate: "2026-01-01" }],
  ]) {
    const record = structuredClone(base);
    record.milestones = milestones;
    assert.equal(
      buildStalenessReport([record], new Date("2026-10-04T00:00:00Z")).results[0].state,
      "UNVERIFIED",
    );
  }
});

test("CLI runs cleanly via symlink, writes GITHUB_STEP_SUMMARY once, and exits 1 when stale", () => {
  const dir = mkdtempSync(join(tmpdir(), "anagen-staleness-link-"));
  try {
    const linkPath = join(dir, "staleness-link.mjs");
    const summaryPath = join(dir, "summary.md");
    symlinkSync(join(root, "scripts", "source-staleness.mjs"), linkPath);

    const allDates = [...loadTrialRecords(), ...loadProgramRecords()]
      .map((r) => r.review.date)
      .sort();
    const minDate = allDates[0];
    const maxDate = allDates[allDates.length - 1];
    const withinWindow =
      (Date.parse(`${maxDate}T00:00:00Z`) - Date.parse(`${minDate}T00:00:00Z`)) / 86_400_000 <=
      MAX_AGE_DAYS;

    const run = spawnSync(process.execPath, [linkPath], {
      cwd: root,
      env: {
        ...process.env,
        SOURCE_STALENESS_AS_OF: maxDate,
        GITHUB_STEP_SUMMARY: summaryPath,
      },
      encoding: "utf8",
    });
    if (withinWindow) {
      assert.equal(run.status, 0, run.stderr);
    } else {
      assert.ok(run.status === 0 || run.status === 1, `unexpected exit ${run.status}`);
    }
    assert.match(run.stdout, new RegExp(`Trial source review-age report \\(${maxDate}\\)`));
    assert.match(run.stdout, /`clascoterone` \(trial\)/);
    assert.match(run.stdout, /`pp405` \(trial\)/);
    assert.match(run.stdout, /`hmi-115` \(trial\)/);
    assert.match(run.stdout, /`vdphl01` \(trial\)/);
    assert.match(run.stdout, /`topical-minoxidil` \(trial\)/);
    assert.match(run.stdout, /`oral-finasteride` \(trial\)/);
    assert.match(run.stdout, /`microneedling` \(trial\)/);
    assert.match(run.stdout, /`regroth` \(trial\)/);
    assert.match(run.stdout, /`amp-303` \(trial\)/);
    assert.match(run.stdout, /`et-02` \(trial\)/);
    assert.match(run.stdout, /`sdsc-cell-therapy` \(trial\)/);
    assert.match(run.stdout, /`wihn` \(trial\)/);
    assert.match(run.stdout, /`organtech` \(program\)/);
    assert.match(run.stdout, /`orthodontic-retention` \(program\)/);
    assert.match(run.stdout, /`hair-transplant` \(program\)/);
    assert.match(run.stdout, /`periodontal-regeneration` \(program\)/);
    assert.match(run.stdout, /`conventional-dental-implant` \(program\)/);
    assert.equal(run.stdout.includes("**UNVERIFIED**"), false, run.stdout);

    const summaryContent = readFileSync(summaryPath, "utf8");
    assert.equal(summaryContent, run.stdout, "GITHUB_STEP_SUMMARY must match stdout exactly once");

    const staleRun = spawnSync(process.execPath, [linkPath], {
      cwd: root,
      env: { ...process.env, SOURCE_STALENESS_AS_OF: "2099-01-01", GITHUB_STEP_SUMMARY: "" },
      encoding: "utf8",
    });
    assert.equal(staleRun.status, 1, "CLI must exit 1 when records are stale");
    assert.match(staleRun.stdout, /\*\*STALE\*\*/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
