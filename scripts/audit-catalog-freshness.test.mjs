import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  copyFileSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import { loadProgramRecords, loadTrialRecords } from "./source-staleness.mjs";

import {
  AUDIT_SCHEMA,
  DEFAULT_AS_OF_DATE,
  DEFAULT_OUT_PATH,
  assertSafeOutputPath,
  auditScopeSection,
  auditTrialRecords,
  buildCatalogFreshnessAudit,
  canonicalJsonBytes,
  loadDataRecordsById,
  parseCliArgs,
  parseConstArrayBlock,
  sha256Bytes,
  sha256File,
  validateAuditUrl,
} from "./audit-catalog-freshness.mjs";

const root = process.cwd();

const EXPECTED_AUDIT_BYTES = 10700;
const EXPECTED_AUDIT_SHA256 = "da80d83237f5d88d8fc304c78635e4ed7334cd2466aea612afd6114f6e8e60b5";

function latestLiveReviewDate() {
  const dates = [...loadTrialRecords(), ...loadProgramRecords()]
    .map((r) => r.review?.date)
    .filter((d) => typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d))
    .sort();
  return dates[dates.length - 1];
}

function makeSynthProgram() {
  return {
    id: "synth-organtech",
    name: "Follicle germ reconstitution",
    compareName: "Follicle Germ Reconstitution",
    org: "OrganTech / Takashi Tsuji",
    sponsor: "OrganTech / Takashi Tsuji (RIKEN)",
    phase: "Preclinical; preparing for clinical research",
    statusLabel: "preclinical",
    year: "2026+",
    horizon: "multiply",
    mechanism: "Bioengineered hair-follicle germs.",
    signal: "Preclinical only.",
    why: "Multiply horizon.",
    comparison: {
      target: "Germ reconstitution",
      evidence: "Mouse studies.",
      limits: "Preclinical.",
      timeline: "No confirmed first-in-human date.",
    },
    review: {
      date: "2026-11-12",
      sources: [
        {
          label: "OrganTech pipeline page",
          url: "https://www.organ-tech.jp/en/business/hair_regeneration.html",
        },
        {
          label: "Toyoshima et al, BBRC 2026",
          url: "https://pubmed.ncbi.nlm.nih.gov/41762869/",
        },
      ],
    },
  };
}

test("committed catalog-freshness-audit.json preserves historical artifact pin and live v2 audit passes structural invariants", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  assert.equal(committed.length, EXPECTED_AUDIT_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_AUDIT_SHA256);
  assert.equal(sha256File(DEFAULT_OUT_PATH), EXPECTED_AUDIT_SHA256);
  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(
    !committed.toString("utf8").includes(hostPathNeedle),
    "committed audit JSON must not contain host workspace paths",
  );

  // Vite config disables Nitro's root index.html template auto-discovery so TanStack Start SSR wires cleanly.
  const viteConfig = readFileSync(join(root, "vite.config.ts"), "utf8");
  assert.match(viteConfig, /renderer:\s*false/);

  const liveAsOf = latestLiveReviewDate();
  const liveAudit = buildCatalogFreshnessAudit({ asOfDate: liveAsOf });
  assert.equal(liveAudit.schema, AUDIT_SCHEMA);
  assert.equal(AUDIT_SCHEMA, "anagen-catalog-freshness-audit/2");
  // Independent refresh cadences may leave an older record STALE relative to a newly refreshed record,
  // but structural checks must NEVER be FAIL or UNVERIFIED.
  assert.notEqual(liveAudit.status, "FAIL");
  assert.equal(liveAudit.network_calls_made, 0);
  assert.equal(liveAudit.atlas_opened_scopes.baldScope.card_count, 7);
  assert.equal(liveAudit.atlas_opened_scopes.baldScope.unique_url_count, 28);
  assert.equal(liveAudit.atlas_opened_scopes.regenScope.card_count, 10);
  assert.equal(liveAudit.atlas_opened_scopes.regenScope.unique_url_count, 45);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_pipeline_json_backed_rows, 17);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_pipeline_rows, 17);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_pipeline_static_linked_rows, 0);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_pipeline_unlinked_rows, 0);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_compare_rows, 25);
  assert.equal(liveAudit.atlas_pipeline_summary.hair_compare_json_backed_rows, 25);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_pipeline_rows, 6);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_pipeline_json_backed_rows, 6);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_pipeline_static_linked_rows, 0);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_pipeline_unlinked_rows, 0);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_compare_rows, 10);
  assert.equal(liveAudit.atlas_pipeline_summary.tooth_compare_json_backed_rows, 10);
  assert.equal(liveAudit.atlas_pipeline_summary.invalid_url_count, 0);
  assert.equal(liveAudit.atlas_pipeline_summary.unresolved_data_key_count, 0);
  assert.equal(liveAudit.trial_records_freshness.record_count, 26);
  assert.equal(liveAudit.trial_records_freshness.unverified_count, 0);
  for (const trialFile of [
    "docs/data/amp-303.json",
    "docs/data/et-02.json",
    "docs/data/sdsc-cell-therapy.json",
    "docs/data/wihn.json",
  ]) {
    const rec = liveAudit.trial_records_freshness.records.find(
      (item) => item.source_file === trialFile,
    );
    assert.ok(rec, `missing audited trial record ${trialFile}`);
    assert.equal(rec.schema_error_count, 0);
    assert.equal(rec.invalid_url_count, 0);
  }
  assert.equal(liveAudit.program_records_freshness.record_count, 9);
  assert.equal(liveAudit.program_records_freshness.unverified_count, 0);
  assert.deepEqual(
    liveAudit.program_records_freshness.records.map((record) => record.source_file).sort(),
    [
      "docs/programs/bioengineered-tooth-germ.json",
      "docs/programs/conventional-dental-implant.json",
      "docs/programs/hair-transplant.json",
      "docs/programs/ipsc-organoid.json",
      "docs/programs/ipsc-tooth-organoid.json",
      "docs/programs/organtech.json",
      "docs/programs/orthodontic-retention.json",
      "docs/programs/periodontal-regeneration.json",
      "docs/programs/tooth-autotransplantation.json",
    ],
  );
  for (const record of liveAudit.program_records_freshness.records) {
    assert.equal(record.schema_error_count, 0);
  }
  assert.ok(
    liveAudit.inputs.some((item) => item.path === "docs/programs/program-record.schema.json"),
    "program-record.schema.json must be pinned in inputs",
  );

  // Each live record passes audit cleanly on its own review.date.
  for (const rec of loadTrialRecords()) {
    const ownAudit = auditTrialRecords([rec], rec.review.date).records[0];
    assert.equal(ownAudit.state, "FRESH");
    assert.equal(ownAudit.invalid_url_count, 0);
    assert.equal(ownAudit.registry_check_ref, null);
    assert.equal(ownAudit.owner_review_status, "pending");
  }

  // CLI default stdout, --out + --check round-trip, drift exit code 2, and --help check.
  const tempDir = mkdtempSync(join(tmpdir(), "anagen-audit-cli-"));
  try {
    const stdoutRun = spawnSync(
      process.execPath,
      [join(root, "scripts", "audit-catalog-freshness.mjs"), "--as-of", liveAsOf],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(stdoutRun.status, liveAudit.status === "PASS" ? 0 : 2, stdoutRun.stderr);
    assert.equal(JSON.parse(stdoutRun.stdout).schema, AUDIT_SCHEMA);

    const tmpOut = join(tempDir, "audit.json");
    const emitRun = spawnSync(
      process.execPath,
      [join(root, "scripts", "audit-catalog-freshness.mjs"), "--as-of", liveAsOf, "--out", tmpOut],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(emitRun.status, liveAudit.status === "PASS" ? 0 : 2);
    assert.ok(canonicalJsonBytes(liveAudit).equals(readFileSync(tmpOut)));

    const checkRun = spawnSync(
      process.execPath,
      [
        join(root, "scripts", "audit-catalog-freshness.mjs"),
        "--check",
        "--as-of",
        liveAsOf,
        "--out",
        tmpOut,
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(checkRun.status, liveAudit.status === "PASS" ? 0 : 2);
    if (liveAudit.status === "PASS") assert.match(checkRun.stdout, /^OK:/);

    // Byte drift in --check target must exit 2 with DRIFT:
    writeFileSync(tmpOut, '{"drifted":true}\n', "utf8");
    const driftRun = spawnSync(
      process.execPath,
      [
        join(root, "scripts", "audit-catalog-freshness.mjs"),
        "--check",
        "--as-of",
        liveAsOf,
        "--out",
        tmpOut,
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(driftRun.status, 2);
    assert.match(driftRun.stderr, /^DRIFT:/);

    // Non-PASS (STALE) CLI run exits 2 in both default stdout and matching-bytes --check modes
    const staleRun = spawnSync(
      process.execPath,
      [join(root, "scripts", "audit-catalog-freshness.mjs"), "--as-of", "2099-01-01"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(staleRun.status, 2);
    assert.equal(JSON.parse(staleRun.stdout).status, "STALE");

    const staleOut = join(tempDir, "stale-audit.json");
    spawnSync(
      process.execPath,
      [
        join(root, "scripts", "audit-catalog-freshness.mjs"),
        "--as-of",
        "2099-01-01",
        "--out",
        staleOut,
      ],
      { cwd: root, encoding: "utf8" },
    );
    const staleCheckRun = spawnSync(
      process.execPath,
      [
        join(root, "scripts", "audit-catalog-freshness.mjs"),
        "--check",
        "--as-of",
        "2099-01-01",
        "--out",
        staleOut,
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(staleCheckRun.status, 2);
    assert.match(staleCheckRun.stderr, /^AUDIT STALE:/);

    const helpRun = spawnSync(
      process.execPath,
      [join(root, "scripts", "audit-catalog-freshness.mjs"), "--help"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(helpRun.status, 0);
    assert.match(helpRun.stdout, /Usage:/);

    // Dangling symlink output path is rejected by assertSafeOutputPath.
    const danglingLink = join(tempDir, "dangling.json");
    symlinkSync(join(tempDir, "nonexistent-target.json"), danglingLink);
    assert.throws(() => assertSafeOutputPath(danglingLink), /symlink/);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test("parseConstArrayBlock parses static literals and rejects executable/RCE JS constructs", () => {
  const valid = 'const items = [{ id: "a", count: -1, ok: true, empty: null }];';
  assert.deepEqual(parseConstArrayBlock(valid, "items"), [
    { id: "a", count: -1, ok: true, empty: null },
  ]);

  const maliciousBlocks = [
    'const baldScope = [(() => { Array.prototype.map = () => "pwn"; return {}; })()];',
    "const baldScope = [{ get title() { return process.env; } }];",
    "const baldScope = [{ [String('x')]: 'y' }];",
    "const baldScope = [{ fn: () => 1 }];",
    "const baldScope = [{ __proto__: {} }];",
    "const baldScope = [...other];",
  ];
  for (const bad of maliciousBlocks) {
    assert.throws(() => parseConstArrayBlock(bad, "baldScope"), /disallowed/i, bad);
  }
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

test("committed settlement-005 audit snapshot preserves historical v1 schema and 51 opened URLs", () => {
  const audit = JSON.parse(readFileSync(DEFAULT_OUT_PATH, "utf8"));
  assert.equal(audit.schema, "anagen-catalog-freshness-audit/1");
  assert.equal(audit.scenario_id, "settlement-005");
  assert.equal(audit.repo, "anagen");
  assert.equal(audit.as_of_date, "2026-12-02");
  assert.equal(audit.network_calls_made, 0);
  assert.equal(audit.status, "PASS");
  assert.equal(audit.opened_url_summary.section_unique_url_sum, 51);
  assert.equal(audit.opened_url_summary.distinct_url_count, 48);
  assert.equal(audit.opened_url_summary.geroscience_coupling_hits, 0);
});

test("synthetic trial review-age boundary math and impossible-date fail-closed handling", () => {
  const synthVdphl01 = {
    id: "vdphl01",
    status: "results-reported",
    sourceStatus: "sponsor-reported topline",
    registryIds: [
      { study: "302", id: "NCT06724614", url: "https://clinicaltrials.gov/study/NCT06724614" },
      { study: "304", id: "NCT06972264", url: "https://clinicaltrials.gov/study/NCT06972264" },
    ],
    milestones: [{ study: "302", status: "results-reported", sourceDate: "2026-04-27" }],
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Release",
          url: "https://ir.veradermics.com/news-releases/study-302",
          sourceDate: "2026-04-27",
        },
        {
          label: "Deck",
          url: "https://ir.veradermics.com/static-files/study-302",
          sourceDate: "2026-04",
        },
        {
          label: "Update",
          url: "https://ir.veradermics.com/news-releases/q2-2026",
          sourceDate: "2026-08-11",
        },
      ],
    },
  };

  const dec2 = auditTrialRecords([synthVdphl01], DEFAULT_AS_OF_DATE).records[0];
  assert.equal(dec2.days_old, 60);
  assert.equal(dec2.days_until_staleness_boundary, 30);
  assert.equal(dec2.staleness_boundary_date, "2027-01-01");
  assert.equal(dec2.first_stale_date, "2027-01-02");
  assert.equal(dec2.state, "FRESH");
  assert.equal(dec2.upcoming_staleness_warning, true);
  assert.equal(dec2.owner_review_status, "pending");
  assert.equal(dec2.registry_check_ref, null);

  const onBoundary = auditTrialRecords([synthVdphl01], "2027-01-01").records[0];
  assert.equal(onBoundary.days_old, 90);
  assert.equal(onBoundary.days_until_staleness_boundary, 0);
  assert.equal(onBoundary.state, "FRESH");

  const pastBoundary = auditTrialRecords([synthVdphl01], "2027-01-02").records[0];
  assert.equal(pastBoundary.days_old, 91);
  assert.equal(pastBoundary.days_until_staleness_boundary, -1);
  assert.equal(pastBoundary.state, "STALE");

  const sameDay = auditTrialRecords([synthVdphl01], "2026-10-03").records[0];
  assert.equal(sameDay.days_old, 0);
  assert.equal(sameDay.upcoming_staleness_warning, false);

  // Impossible calendar date ("2026-02-30") must NOT throw — returns UNVERIFIED with null boundaries.
  const impossible = structuredClone(synthVdphl01);
  impossible.review.date = "2026-02-30";
  const badRes = auditTrialRecords([impossible], "2026-12-26").records[0];
  assert.equal(badRes.state, "UNVERIFIED");
  assert.equal(badRes.days_old, null);
  assert.equal(badRes.staleness_boundary_date, null);
  assert.equal(badRes.first_stale_date, null);
});

test("validateAuditUrl preserves return contract and rejects non-HTTPS, leading-dot hosts, blank labels, placeholders, workspace leaks, and geroscience coupling", () => {
  const good = validateAuditUrl("https://pubmed.ncbi.nlm.nih.gov/41762869/", "Toyoshima 2026");
  assert.deepEqual(good, {
    valid: true,
    url: "https://pubmed.ncbi.nlm.nih.gov/41762869/",
    host: "pubmed.ncbi.nlm.nih.gov",
    reasons: [],
  });

  const emptyUrl = validateAuditUrl("", "Label");
  assert.equal(emptyUrl.valid, false);
  assert.deepEqual(emptyUrl.reasons, ["empty_or_non_string_url"]);

  const blankLabel = validateAuditUrl("https://pubmed.ncbi.nlm.nih.gov/41762869/", "   ");
  assert.equal(blankLabel.valid, false);
  assert.ok(blankLabel.reasons.includes("empty_anchor_label"));

  for (const [badUrl, expectedReason] of [
    ["not-a-url", "invalid_url_syntax"],
    ["http://pubmed.ncbi.nlm.nih.gov/41762869/", "non_https_protocol"],
    ["javascript:alert(1)", "non_https_protocol"],
    ["https://.pubmed.gov/123/", "invalid_or_unqualified_hostname"],
    ["https://example.com/study", "placeholder_or_local_hostname"],
    ["https://clinicaltrials.gov/study/TODO", "broken_or_placeholder_token"],
    ["https://pubmed.ncbi.nlm.nih.gov/{{pmid}}", "broken_or_placeholder_token"],
    ["https://localhost/docs", "invalid_or_unqualified_hostname"],
    ["https://user:pass@pubmed.ncbi.nlm.nih.gov/1/", "embedded_url_credentials"],
    [["file://", "workspace", "anagen", "docs", "atlas.js"].join("/"), "host_workspace_path_leak"],
    [
      "https://example.org/geroscience-compound-atlas/card",
      "forbidden_geroscience_compound_atlas_coupling",
    ],
  ]) {
    const result = validateAuditUrl(badUrl, "Test");
    assert.equal(result.valid, false, badUrl);
    assert.ok(result.reasons.includes(expectedReason), `${badUrl}: ${result.reasons.join(",")}`);
  }
});

test("auditScopeSection flags within-card duplicates, placeholders, and mixed future review dates", () => {
  const syntheticBlock = `const fakeScope = [
    {
      title: "Synthetic duplicate and broken card",
      review: {
        date: "2026-11-12",
        sources: [
          { label: "Ref A", url: "https://pubmed.ncbi.nlm.nih.gov/1/" },
          { label: "Ref A dup", url: "https://pubmed.ncbi.nlm.nih.gov/1/" },
          { label: "Broken", url: "https://example.com/TODO" },
        ],
      },
    },
  ];`;
  const report = auditScopeSection(syntheticBlock, "fakeScope", "2026-12-02");
  assert.equal(report.within_card_duplicate_count, 1);
  assert.equal(report.invalid_url_count, 1);
  assert.equal(report.placeholder_url_count, 1);

  // Mixed dates: one older card + one future card must still fail closed as UNVERIFIED.
  const mixedFutureBlock = `const mixedScope = [
    {
      title: "Past card",
      review: {
        date: "2026-11-12",
        sources: [{ label: "Ref A", url: "https://pubmed.ncbi.nlm.nih.gov/1/" }],
      },
    },
    {
      title: "Future card",
      review: {
        date: "2027-06-01",
        sources: [{ label: "Ref B", url: "https://pubmed.ncbi.nlm.nih.gov/2/" }],
      },
    },
  ];`;
  const mixedReport = auditScopeSection(mixedFutureBlock, "mixedScope", "2026-12-27");
  assert.equal(mixedReport.review_state, "UNVERIFIED");
});

test("CLI parser defaults asOfDate to today, requires --out for --check, supports --help, and rejects bad flags", () => {
  const defaultParsed = parseCliArgs([]);
  assert.match(defaultParsed.asOfDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(defaultParsed.checkOnly, false);

  const parsed = parseCliArgs(["--as-of=2026-12-02", "--check", "--out", "/tmp/audit.json"]);
  assert.equal(parsed.asOfDate, "2026-12-02");
  assert.equal(parsed.checkOnly, true);

  assert.equal(parseCliArgs(["--help"]).help, true);
  assert.throws(() => parseCliArgs(["--check"]), /requires an explicit --out/);
  assert.throws(() => parseCliArgs(["--as-of", "2026-02-30"]), /impossible calendar date/);
  assert.throws(() => parseCliArgs(["--as-of", "not-a-date"]), /invalid ISO date/);
  assert.throws(() => parseCliArgs(["--as-of"]), /requires a YYYY-MM-DD date argument/);
  assert.throws(() => parseCliArgs(["--out"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--bogus"]), /unknown argument/);
});

test("buildCatalogFreshnessAudit handles self-contained fixtures, program hygiene, STALE status, unresolved dataKey, duplicate IDs, and invalid_registry_ids", () => {
  const tempRoot = mkdtempSync(join(tmpdir(), "anagen-multi-record-audit-"));
  try {
    const tempDocs = join(tempRoot, "docs");
    const tempData = join(tempDocs, "data");
    const tempPrograms = join(tempDocs, "programs");
    mkdirSync(tempData, { recursive: true });
    mkdirSync(tempPrograms, { recursive: true });

    copyFileSync(
      join(root, "docs", "data", "trial-record.schema.json"),
      join(tempData, "trial-record.schema.json"),
    );
    copyFileSync(
      join(root, "docs", "programs", "program-record.schema.json"),
      join(tempPrograms, "program-record.schema.json"),
    );

    const recordA = {
      id: "trial-a",
      name: "Trial A",
      phase: "Phase 2",
      status: "recruiting",
      sourceStatus: "registry record",
      registryIds: [
        { study: "A1", id: "NCT11111111", url: "https://clinicaltrials.gov/study/NCT11111111" },
      ],
      milestones: [
        {
          study: "A1",
          phase: "Phase 2",
          status: "recruiting",
          sourceDate: "2026-11-01",
          outcome: "Recruiting",
        },
      ],
      outcomes: { primary: "placeholder" },
      review: {
        date: "2026-11-10",
        sources: [
          {
            label: "ClinicalTrials.gov A1",
            url: "https://clinicaltrials.gov/study/NCT11111111",
            sourceDate: "2026-11-01",
          },
        ],
      },
    };
    const synthProgram = makeSynthProgram();
    writeFileSync(join(tempData, "trial-a.json"), JSON.stringify(recordA, null, 2));
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(synthProgram, null, 2),
    );

    const synthAtlas = `
const baldScope = [
  {
    title: "Bald Card",
    review: {
      date: "2026-11-12",
      sources: [{ label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/8496421/" }],
    },
  },
];
const regenScope = [
  {
    title: "Regen Card",
    review: {
      date: "2026-11-12",
      sources: [{ label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/41762869/" }],
    },
  },
];
const pipeline = [
  {
    id: "trial-a",
    dataKey: "trial-a",
    name: "Trial A",
    review: null,
  },
  {
    id: "synth-organtech",
    dataKey: "synth-organtech",
    name: "OrganTech",
    review: null,
  },
];
const toothPipe = [
  {
    id: "tooth-1",
    name: "Tooth 1",
    review: null,
  },
];
const hairCompareTrials = [
  {
    id: "trial-a",
    dataKey: "trial-a",
    name: "Trial A",
    review: null,
  },
];
const toothCompareTrials = [
  {
    id: "tooth-1",
    name: "Tooth 1",
    review: null,
  },
];
`;
    writeFileSync(join(tempDocs, "atlas.js"), synthAtlas, "utf8");

    const audit = buildCatalogFreshnessAudit({ repoRoot: tempRoot, asOfDate: "2026-12-02" });
    assert.equal(audit.status, "PASS");
    assert.equal(audit.trial_records_freshness.record_count, 1);
    assert.equal(audit.trial_records_freshness.records[0].duplicate_url_count, 0);
    assert.equal(audit.program_records_freshness.record_count, 1);
    assert.equal(audit.program_records_freshness.fresh_count, 1);
    assert.equal(
      audit.program_records_freshness.records[0].source_file,
      "docs/programs/synth-organtech.json",
    );
    assert.equal(audit.program_records_freshness.records[0].schema_error_count, 0);
    assert.equal(audit.atlas_pipeline_summary.hair_pipeline_json_backed_rows, 2);
    assert.equal(audit.atlas_pipeline_summary.unresolved_data_key_count, 0);

    // STALE status when asOfDate passes 90-day window
    const staleAudit = buildCatalogFreshnessAudit({ repoRoot: tempRoot, asOfDate: "2027-06-01" });
    assert.equal(staleAudit.status, "STALE");

    // Program record schema-only drift (valid HTTPS URLs & dates, disallowed property) flips status to FAIL
    const schemaBadProgram = makeSynthProgram();
    schemaBadProgram.compareId = "unexpected-field";
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(schemaBadProgram, null, 2),
    );
    const schemaBadProgAudit = buildCatalogFreshnessAudit({
      repoRoot: tempRoot,
      asOfDate: "2026-12-02",
    });
    assert.equal(schemaBadProgAudit.status, "FAIL");
    assert.ok(schemaBadProgAudit.program_records_freshness.records[0].schema_error_count >= 1);
    assert.equal(schemaBadProgAudit.program_records_freshness.records[0].state, "UNVERIFIED");
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(synthProgram, null, 2),
    );

    // Trial record schema-only drift (valid HTTPS URLs & dates, empty outcomes) flips status to FAIL
    const schemaBadTrial = structuredClone(recordA);
    schemaBadTrial.outcomes = {};
    writeFileSync(join(tempData, "trial-a.json"), JSON.stringify(schemaBadTrial, null, 2));
    const schemaBadTrialAudit = buildCatalogFreshnessAudit({
      repoRoot: tempRoot,
      asOfDate: "2026-12-02",
    });
    assert.equal(schemaBadTrialAudit.status, "FAIL");
    assert.ok(schemaBadTrialAudit.trial_records_freshness.records[0].schema_error_count >= 1);
    assert.equal(schemaBadTrialAudit.trial_records_freshness.records[0].state, "UNVERIFIED");
    writeFileSync(join(tempData, "trial-a.json"), JSON.stringify(recordA, null, 2));

    // Program record with placeholder/duplicate URL must flip status to FAIL
    const badProgram = makeSynthProgram();
    badProgram.review.sources.push({ label: "Bad", url: "https://example.com/TODO" });
    writeFileSync(join(tempPrograms, "synth-organtech.json"), JSON.stringify(badProgram, null, 2));
    const badProgAudit = buildCatalogFreshnessAudit({ repoRoot: tempRoot, asOfDate: "2026-12-02" });
    assert.equal(badProgAudit.status, "FAIL");
    assert.ok(badProgAudit.program_records_freshness.records[0].invalid_url_count >= 1);
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(synthProgram, null, 2),
    );

    // Unresolved dataKey in pipeline OR hairCompareTrials must NOT count as jsonBacked and must flip status to FAIL
    writeFileSync(
      join(tempDocs, "atlas.js"),
      synthAtlas.replace('dataKey: "synth-organtech"', 'dataKey: "missing-key"'),
      "utf8",
    );
    const unresolvedAudit = buildCatalogFreshnessAudit({
      repoRoot: tempRoot,
      asOfDate: "2026-12-02",
    });
    assert.equal(unresolvedAudit.status, "FAIL");
    assert.equal(unresolvedAudit.atlas_pipeline_summary.hair_pipeline_json_backed_rows, 1);
    assert.equal(unresolvedAudit.atlas_pipeline_summary.unresolved_data_key_count, 1);

    writeFileSync(
      join(tempDocs, "atlas.js"),
      synthAtlas.replace(
        'const hairCompareTrials = [\n  {\n    id: "trial-a",\n    dataKey: "trial-a",',
        'const hairCompareTrials = [\n  {\n    id: "trial-a",\n    dataKey: "missing-compare-key",',
      ),
      "utf8",
    );
    const unresolvedCompareAudit = buildCatalogFreshnessAudit({
      repoRoot: tempRoot,
      asOfDate: "2026-12-02",
    });
    assert.equal(unresolvedCompareAudit.status, "FAIL");
    assert.equal(unresolvedCompareAudit.atlas_pipeline_summary.unresolved_data_key_count, 1);
    assert.equal(
      unresolvedCompareAudit.atlas_pipeline_summary.unresolved_data_keys[0].section,
      "hairCompareTrials",
    );
    writeFileSync(join(tempDocs, "atlas.js"), synthAtlas, "utf8");

    // Malformed NCT ID must flip overall audit status to FAIL.
    const badNct = structuredClone(recordA);
    badNct.registryIds[0].id = "BAD123";
    writeFileSync(join(tempData, "trial-a.json"), JSON.stringify(badNct, null, 2));
    const failedAudit = buildCatalogFreshnessAudit({ repoRoot: tempRoot, asOfDate: "2026-12-02" });
    assert.equal(failedAudit.status, "FAIL");
    assert.equal(failedAudit.opened_url_summary.invalid_registry_id_count, 1);
    assert.deepEqual(failedAudit.trial_records_freshness.records[0].invalid_registry_ids, [
      "BAD123",
    ]);

    // Duplicate record id across docs/data and docs/programs fails closed
    const dupProg = makeSynthProgram();
    dupProg.id = "trial-a";
    writeFileSync(join(tempPrograms, "dup.json"), JSON.stringify(dupProg, null, 2));
    assert.throws(() => loadDataRecordsById(tempRoot), /duplicate record id/);
  } finally {
    rmSync(tempRoot, { recursive: true, force: true });
  }
});
