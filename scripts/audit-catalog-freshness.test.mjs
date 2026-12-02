import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { loadTrialRecords } from "./source-staleness.mjs";

import {
  AUDIT_SCHEMA,
  DEFAULT_AS_OF_DATE,
  DEFAULT_OUT_PATH,
  auditScopeSection,
  buildCatalogFreshnessAudit,
  canonicalJsonBytes,
  parseCliArgs,
  sha256Bytes,
  sha256File,
  validateAuditUrl,
} from "./audit-catalog-freshness.mjs";

const root = process.cwd();

const EXPECTED_AUDIT_BYTES = 10700;
const EXPECTED_AUDIT_SHA256 =
  "da80d83237f5d88d8fc304c78635e4ed7334cd2466aea612afd6114f6e8e60b5";

test("re-emitted catalog-freshness-audit.json matches committed bytes and SHA-256 pin", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const rebuilt = canonicalJsonBytes(buildCatalogFreshnessAudit({ asOfDate: DEFAULT_AS_OF_DATE }));

  assert.equal(committed.length, EXPECTED_AUDIT_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_AUDIT_SHA256);
  assert.ok(rebuilt.equals(committed), "re-emitted audit bytes drifted from committed artifact");
  assert.equal(sha256File(DEFAULT_OUT_PATH), EXPECTED_AUDIT_SHA256);
  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(
    !committed.toString("utf8").includes(hostPathNeedle),
    "committed audit JSON must not contain host workspace paths",
  );

  const checkOut = execFileSync(
    process.execPath,
    [
      join(root, "scripts", "audit-catalog-freshness.mjs"),
      "--check",
      "--as-of",
      DEFAULT_AS_OF_DATE,
      "--out",
      DEFAULT_OUT_PATH,
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(checkOut, /^OK:/);
  assert.ok(checkOut.includes(EXPECTED_AUDIT_SHA256));
});

test("catalog-freshness-audit.json has byte-exact parity with Python canonical_json_bytes", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const pyBytes = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import pathlib, sys",
        "sys.path.insert(0, 'scripts')",
        "import settlement_005_contract as c",
        "obj, _ = c.load_strict_json(pathlib.Path('examples/settlement-005/catalog-freshness-audit.json'))",
        "sys.stdout.buffer.write(c.canonical_json_bytes(obj))",
      ].join("; "),
    ],
    { cwd: root },
  );
  assert.ok(committed.equals(pyBytes), "ESM canonical JSON must match Python canonical_json_bytes");
});

test("offline audit verifies baldScope (20) + regenScope (31) = 51 opened HTTPS URLs with zero coupling", () => {
  const audit = JSON.parse(readFileSync(DEFAULT_OUT_PATH, "utf8"));
  assert.equal(audit.schema, AUDIT_SCHEMA);
  assert.equal(audit.scenario_id, "settlement-005");
  assert.equal(audit.repo, "anagen");
  assert.equal(audit.as_of_date, "2026-12-02");
  assert.equal(audit.network_calls_made, 0);
  assert.equal(audit.status, "PASS");

  assert.equal(audit.atlas_opened_scopes.baldScope.card_count, 7);
  assert.equal(audit.atlas_opened_scopes.baldScope.unique_url_count, 20);
  assert.equal(audit.atlas_opened_scopes.baldScope.valid_unique_url_count, 20);
  assert.equal(audit.atlas_opened_scopes.baldScope.within_card_duplicate_count, 0);
  assert.equal(audit.atlas_opened_scopes.baldScope.invalid_url_count, 0);
  assert.equal(audit.atlas_opened_scopes.baldScope.placeholder_url_count, 0);

  assert.equal(audit.atlas_opened_scopes.regenScope.card_count, 10);
  assert.equal(audit.atlas_opened_scopes.regenScope.unique_url_count, 31);
  assert.equal(audit.atlas_opened_scopes.regenScope.valid_unique_url_count, 31);
  assert.equal(audit.atlas_opened_scopes.regenScope.within_card_duplicate_count, 0);
  assert.equal(audit.atlas_opened_scopes.regenScope.cross_card_reused_url_count, 0);
  assert.equal(audit.atlas_opened_scopes.regenScope.invalid_url_count, 0);
  assert.equal(audit.atlas_opened_scopes.regenScope.placeholder_url_count, 0);

  assert.equal(audit.opened_url_summary.bald_scope_unique_urls, 20);
  assert.equal(audit.opened_url_summary.regen_scope_unique_urls, 31);
  assert.equal(audit.opened_url_summary.section_unique_url_sum, 51);
  assert.equal(audit.opened_url_summary.distinct_url_count, 48);
  assert.equal(audit.opened_url_summary.shared_across_sections_count, 3);
  assert.equal(audit.opened_url_summary.invalid_url_count, 0);
  assert.equal(audit.opened_url_summary.placeholder_url_count, 0);
  assert.equal(audit.opened_url_summary.within_card_duplicate_count, 0);
  assert.equal(audit.opened_url_summary.geroscience_coupling_hits, 0);

  assert.equal(audit.atlas_pipeline_summary.static_pipeline_unique_url_count, 5);
  assert.equal(audit.atlas_pipeline_summary.invalid_url_count, 0);
});

test("vdphl01 review-age math flags 2027-01-01 boundary cleanly without fabricating trial statuses", () => {
  const dec2 = buildCatalogFreshnessAudit({ asOfDate: "2026-12-02" });
  const recDec2 = dec2.trial_records_freshness.records[0];
  assert.equal(recDec2.id, "vdphl01");
  assert.equal(recDec2.review_date, "2026-10-03");
  assert.equal(recDec2.days_old, 60);
  assert.equal(recDec2.max_age_days, 90);
  assert.equal(recDec2.days_until_staleness_boundary, 30);
  assert.equal(recDec2.staleness_boundary_date, "2027-01-01");
  assert.equal(recDec2.first_stale_date, "2027-01-02");
  assert.equal(recDec2.state, "FRESH");
  assert.equal(recDec2.upcoming_staleness_warning, true);
  assert.equal(recDec2.owner_review_status, "pending");
  assert.equal(recDec2.recorded_status, "results-reported");
  assert.equal(recDec2.source_count, 3);
  assert.equal(recDec2.registry_id_count, 2);
  assert.equal(recDec2.unique_url_count, 5);
  assert.equal(recDec2.invalid_url_count, 0);
  assert.match(recDec2.warning_note, /2027-01-01/);
  assert.match(recDec2.warning_note, /no trial phase, enrollment, or status is fabricated/i);

  const onBoundary = buildCatalogFreshnessAudit({ asOfDate: "2027-01-01" });
  assert.equal(onBoundary.trial_records_freshness.records[0].days_old, 90);
  assert.equal(onBoundary.trial_records_freshness.records[0].days_until_staleness_boundary, 0);
  assert.equal(onBoundary.trial_records_freshness.records[0].state, "FRESH");
  assert.equal(onBoundary.trial_records_freshness.records[0].upcoming_staleness_warning, true);
  assert.equal(onBoundary.status, "PASS");

  const pastBoundary = buildCatalogFreshnessAudit({ asOfDate: "2027-01-02" });
  assert.equal(pastBoundary.trial_records_freshness.records[0].days_old, 91);
  assert.equal(pastBoundary.trial_records_freshness.records[0].days_until_staleness_boundary, -1);
  assert.equal(pastBoundary.trial_records_freshness.records[0].state, "STALE");
  assert.equal(pastBoundary.trial_records_freshness.stale_count, 1);
  assert.equal(pastBoundary.status, "STALE");

  const sameDay = buildCatalogFreshnessAudit({ asOfDate: "2026-10-03" });
  assert.equal(sameDay.trial_records_freshness.records[0].days_old, 0);
  assert.equal(sameDay.trial_records_freshness.records[0].upcoming_staleness_warning, false);
});

test("validateAuditUrl rejects non-HTTPS, placeholders, workspace leaks, and geroscience coupling", () => {
  assert.equal(validateAuditUrl("https://pubmed.ncbi.nlm.nih.gov/41762869/", "Toyoshima 2026").valid, true);

  for (const [badUrl, expectedReason] of [
    ["http://pubmed.ncbi.nlm.nih.gov/41762869/", "non_https_protocol"],
    ["javascript:alert(1)", "non_https_protocol"],
    ["https://example.com/study", "placeholder_or_local_hostname"],
    ["https://clinicaltrials.gov/study/TODO", "broken_or_placeholder_token"],
    ["https://pubmed.ncbi.nlm.nih.gov/{{pmid}}", "broken_or_placeholder_token"],
    ["https://localhost/docs", "invalid_or_unqualified_hostname"],
    ["https://user:pass@pubmed.ncbi.nlm.nih.gov/1/", "embedded_url_credentials"],
    [["file://", "workspace", "anagen", "docs", "atlas.js"].join("/"), "host_workspace_path_leak"],
    ["https://example.org/geroscience-compound-atlas/card", "forbidden_geroscience_compound_atlas_coupling"],
  ]) {
    const result = validateAuditUrl(badUrl, "Test");
    assert.equal(result.valid, false, badUrl);
    assert.ok(result.reasons.includes(expectedReason), `${badUrl}: ${result.reasons.join(",")}`);
  }
});

test("auditScopeSection flags within-card duplicates and invalid placeholders on synthetic cards", () => {
  const syntheticBlock = `const fakeScope = [
    {
      title: "Synthetic duplicate and broken card",
      review: '<p class="faint">Reviewed on 2026-11-12 · Sources: <a href="https://pubmed.ncbi.nlm.nih.gov/1/">Ref A</a>, <a href="https://pubmed.ncbi.nlm.nih.gov/1/">Ref A dup</a>, <a href="https://example.com/TODO">Broken</a></p>',
    },
  ];`;
  const report = auditScopeSection(syntheticBlock, "fakeScope", "2026-12-02");
  assert.equal(report.within_card_duplicate_count, 1);
  assert.equal(report.invalid_url_count, 1);
  assert.equal(report.placeholder_url_count, 1);
});

test("CLI parser accepts valid flags and rejects malformed dates or unknown flags", () => {
  const parsed = parseCliArgs(["--as-of=2026-12-02", "--check"]);
  assert.equal(parsed.asOfDate, "2026-12-02");
  assert.equal(parsed.checkOnly, true);

  assert.throws(() => parseCliArgs(["--as-of", "2026-02-30"]), /impossible calendar date/);
  assert.throws(() => parseCliArgs(["--as-of", "not-a-date"]), /invalid ISO date/);
  assert.throws(() => parseCliArgs(["--as-of"]), /requires a YYYY-MM-DD date argument/);
  assert.throws(() => parseCliArgs(["--out"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--bogus"]), /unknown argument/);
});

test("loadTrialRecords(targetDataDir) and buildCatalogFreshnessAudit handle multi-record temp roots", () => {
  const tempRoot = mkdtempSync(join(tmpdir(), "anagen-multi-record-audit-"));
  try {
    const tempDocs = join(tempRoot, "docs");
    const tempData = join(tempDocs, "data");
    mkdirSync(tempData, { recursive: true });

    copyFileSync(join(root, "docs", "atlas.js"), join(tempDocs, "atlas.js"));
    copyFileSync(
      join(root, "docs", "registry-check-2026-10-08.md"),
      join(tempDocs, "registry-check-2026-10-08.md"),
    );
    copyFileSync(
      join(root, "docs", "data", "trial-record.schema.json"),
      join(tempData, "trial-record.schema.json"),
    );
    copyFileSync(join(root, "docs", "data", "vdphl01.json"), join(tempData, "vdphl01.json"));

    const secondRecord = JSON.parse(readFileSync(join(root, "docs", "data", "vdphl01.json"), "utf8"));
    secondRecord.id = "synthetic-follow-on";
    secondRecord.name = "Synthetic Follow-On Trial";
    secondRecord.review.date = "2026-08-15";
    writeFileSync(
      join(tempData, "synthetic-follow-on.json"),
      `${JSON.stringify(secondRecord, null, 2)}\n`,
      "utf8",
    );

    const loaded = loadTrialRecords(tempData);
    assert.deepEqual(
      loaded.map((r) => r.id),
      ["synthetic-follow-on", "vdphl01"],
    );

    const audit = buildCatalogFreshnessAudit({ repoRoot: tempRoot, asOfDate: "2026-12-02" });
    assert.equal(audit.trial_records_freshness.record_count, 2);
    assert.equal(audit.trial_records_freshness.fresh_count, 1);
    assert.equal(audit.trial_records_freshness.stale_count, 1);
    assert.equal(audit.trial_records_freshness.unverified_count, 0);
    assert.equal(audit.status, "STALE");

    const byId = new Map(audit.trial_records_freshness.records.map((r) => [r.id, r]));
    assert.equal(byId.get("synthetic-follow-on")?.state, "STALE");
    assert.equal(byId.get("synthetic-follow-on")?.days_old, 109);
    assert.equal(byId.get("vdphl01")?.state, "FRESH");
    assert.equal(byId.get("vdphl01")?.days_until_staleness_boundary, 30);

    const inputPaths = audit.inputs.map((item) => item.path);
    assert.ok(inputPaths.includes("docs/data/synthetic-follow-on.json"));
    assert.ok(inputPaths.includes("docs/data/vdphl01.json"));
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
