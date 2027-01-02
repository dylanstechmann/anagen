import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { test } from "node:test";

import {
  DEFAULT_CHECKLIST_PATH,
  DEFAULT_CONTRACT_PATH,
  DEFAULT_FIXTURES_DIR,
  DEFAULT_OUT_PATH,
  DEFAULT_SCENARIO_PATH,
  CREWED_RESEARCH_SITES,
  HAIR_FOLLICLE_ANCHOR_GENES,
  buildAnagenContribution,
  buildAnagenVirtualCellFixtures,
  canonicalJsonBytes,
  parseCliArgs as parseEmitArgs,
  sha256Bytes,
} from "./emit-settlement-007.mjs";
import {
  MAX_CANDIDATE_BYTES,
  REPO_ROOT,
  SCENARIO_ID,
  buildOwnerReviewRefreshChecklist,
  parseCliArgs as parseChecklistArgs,
  validateCandidateTrialRecord,
} from "./review-refresh-checklist.mjs";
import { loadProgramRecords, loadTrialRecords } from "./source-staleness.mjs";

const root = process.cwd();
const FORBIDDEN_ATLAS_REPO = ["geroscience", "compound", "atlas"].join("-");
const HOST_PATH_NEEDLE = ["", "workspace", ""].join("/");

const EXPECTED_SCENARIO_BYTES = 16908;
const EXPECTED_SCENARIO_SHA256 = "c116fd948ed6bd31aa4b4f4145330ab20ae06b77cb656273a021050c145ab475";
const EXPECTED_CONTRACT_BYTES = 107744;
const EXPECTED_CONTRACT_SHA256 = "90c3245a41067833281c309ffb885be0e30c7be7a5256885f92b5f444c2f511e";
const EXPECTED_CHECKLIST_BYTES = 20210;
const EXPECTED_CHECKLIST_SHA256 =
  "1083275fab250860c5d0603bfc12268c7697914165799d279b2d0c130d66e110";
const EXPECTED_CONTRIBUTION_BYTES = 16892;
const EXPECTED_CONTRIBUTION_SHA256 =
  "82d24414bb2998fc35ecfb2051574c548182aeb6d3ffd3093ee198d5069e6c67";

const EXPECTED_FIXTURES = Object.freeze({
  "cellgemma-hair-dp-screen.json": {
    adapter: "cellgemma",
    schema: "cellgemma-perturbation-request/1",
    bytes: 1807,
    sha256: "4732f444324d51138b87854b5c96ea1cd032245824f14994c70241897443c93d",
  },
  "arc-state-st-follicle-niche.json": {
    adapter: "arc-state-st",
    schema: "arc-state-st-request/1",
    bytes: 1818,
    sha256: "63d75e695b324e89599b2a336a2d2df809a783b692866768ecafff65f810ffd7",
  },
  "arc-state-se-scalp-donor-batch.json": {
    adapter: "arc-state-se",
    schema: "arc-state-se-request/1",
    bytes: 1531,
    sha256: "e35fba367eaa0d20eb7d1836a327670cb757b856eda62473eceb74283a0104b3",
  },
  "arc-stack-dp-incontext.json": {
    adapter: "arc-stack",
    schema: "arc-stack-request/1",
    bytes: 2189,
    sha256: "b6b5f88753d96dfff72e8562acadcf7e8ca9a8f65af20d2c12486d404ee3a01f",
  },
  "tahoe-x1-follicle-compounds.json": {
    adapter: "tahoe-x1",
    schema: "tahoe-x1-request/1",
    bytes: 2757,
    sha256: "e07a11e69558d0d773176d94820d34c535314c552a59a31a294f5b09aea955a9",
  },
  "luna-hair-follicle-niche-3d.json": {
    adapter: "luna",
    schema: "luna-spatial-request/1",
    bytes: 1731,
    sha256: "f8ac5c13249336ec77a0f1f5be11f32e8dd6d5f35c25f4bdabad560f1b65b37f",
  },
  "c2s-scale-dp-bulge-sentence.json": {
    adapter: "c2s-scale",
    schema: "c2s-scale-request/1",
    bytes: 1786,
    sha256: "767a75e5fc402e488fc9b0446be6ea564544a1d717477fbfa3ab8bea5fc738f4",
  },
  "omtx-ar-mpc1-screen.json": {
    adapter: "omtx",
    schema: "omtx-screen-request/1",
    bytes: 2497,
    sha256: "f62a3df74f51e0dccd5ea53f59951f20f95224164061a1091edd62388c27a096",
  },
});

test("vendored settlement-007 scenario and contract match exact bytes and SHA-256", () => {
  const scenRaw = readFileSync(DEFAULT_SCENARIO_PATH);
  assert.equal(scenRaw.length, EXPECTED_SCENARIO_BYTES);
  assert.equal(sha256Bytes(scenRaw), EXPECTED_SCENARIO_SHA256);

  const contractRaw = readFileSync(DEFAULT_CONTRACT_PATH);
  assert.equal(contractRaw.length, EXPECTED_CONTRACT_BYTES);
  assert.equal(sha256Bytes(contractRaw), EXPECTED_CONTRACT_SHA256);
});

test("zero external compound-atlas substring matches and zero host workspace paths across all anagen settlement-007 authored and emitted files", () => {
  const checkedFiles = [
    join(root, "scripts", "review-refresh-checklist.mjs"),
    join(root, "scripts", "emit-settlement-007.mjs"),
    join(root, "docs", "settlement-007.md"),
    DEFAULT_CHECKLIST_PATH,
    DEFAULT_OUT_PATH,
    ...Object.keys(EXPECTED_FIXTURES).map((name) => join(DEFAULT_FIXTURES_DIR, name)),
  ];
  for (const filePath of checkedFiles) {
    const text = readFileSync(filePath, "utf8");
    assert.ok(
      !text.toLowerCase().includes(FORBIDDEN_ATLAS_REPO),
      `Forbidden atlas substring found in ${filePath}`,
    );
    assert.ok(!text.includes(HOST_PATH_NEEDLE), `Host path leak found in ${filePath}`);
  }
});

function makeSynthTrial() {
  return {
    id: "synth-vdphl01",
    name: "VDPHL01 (Synthetic)",
    compareName: "VDPHL01 (Synthetic)",
    org: "Veradermics",
    sponsor: "Veradermics",
    phase: "Phase 2/3 topline",
    year: "2026",
    horizon: "rescue",
    status: "results-reported",
    sourceStatus: "sponsor-reported topline",
    mechanism: "Extended-release oral minoxidil.",
    signal: "Topline co-primary endpoints reported.",
    why: "Formulation comparison.",
    comparison: {
      target: "Minoxidil formulation",
      limits: "Sponsor topline only.",
      timeline: "Confirmatory readout planned.",
    },
    registryIds: [
      { study: "302", id: "NCT06724614", url: "https://clinicaltrials.gov/study/NCT06724614" },
      { study: "304", id: "NCT06972264", url: "https://clinicaltrials.gov/study/NCT06972264" },
    ],
    milestones: [
      {
        study: "302",
        phase: "Phase 2/3",
        status: "results-reported",
        sourceDate: "2026-04-27",
        outcome: "Positive topline reported.",
      },
      {
        study: "304",
        phase: "Phase 3",
        status: "planned",
        sourceDate: "2026-08-11",
        outcome: "Confirmatory readout planned.",
      },
    ],
    outcomes: {
      objectiveHairCount: { type: "co-primary", note: "6-month change" },
    },
    review: {
      date: "2026-10-03",
      sources: [
        {
          label: "Study 302 release",
          url: "https://ir.veradermics.com/news-releases/study-302",
          sourceDate: "2026-04-27",
        },
        {
          label: "Q2 2026 update",
          url: "https://ir.veradermics.com/news-releases/q2-2026",
          sourceDate: "2026-08-11",
        },
      ],
    },
  };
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
    signal: "Preclinical mouse cycling.",
    why: "Multiply horizon.",
    comparison: {
      target: "Germ reconstitution",
      evidence: "Preclinical validation in mice.",
      limits: "Preclinical only.",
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

test("owner-review-refresh-checklist validates committed artifact, live schema invariants, and isolated temp fixtures", () => {
  assert.ok(REPO_ROOT);
  assert.equal(MAX_CANDIDATE_BYTES, 1024 * 1024);
  assert.equal(SCENARIO_ID, "settlement-007-operations-v5");

  const committed = readFileSync(DEFAULT_CHECKLIST_PATH);
  assert.equal(committed.length, EXPECTED_CHECKLIST_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_CHECKLIST_SHA256);

  // Live schema invariants without locking mutable docs/ byte hashes or requiring
  // all records to share a single simultaneous freshness window.
  const trialRecords = loadTrialRecords();
  const programRecords = loadProgramRecords();
  const latestReviewDate = [...trialRecords, ...programRecords]
    .map((r) => r.review.date)
    .sort()
    .at(-1);
  const built = buildOwnerReviewRefreshChecklist({ repoRoot: root, asOfDate: latestReviewDate });
  assert.equal(built.schema, "anagen-owner-review-refresh-checklist/2");
  assert.equal(built.authorizing, false);
  assert.equal(built.human_owner_approval_required, true);
  assert.equal(built.static_pages_untouched, true);
  assert.equal(built.network_calls_made, 0);
  assert.equal(built.as_of_date, latestReviewDate);

  assert.equal(built.summary.deadline_group_count, built.upcoming_deadlines.length);
  assert.ok(built.summary.deadline_group_count >= 1);
  assert.match(built.summary.earliest_review_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.match(built.summary.earliest_staleness_boundary_date, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(built.summary.trial_record_count, trialRecords.length);
  assert.equal(built.summary.program_record_count, programRecords.length);
  assert.equal(built.summary.unverified_entry_count, built.unverified_entries.length);
  assert.ok(built.summary.verified_entry_count > 0);
  assert.ok(
    built.summary.verified_entry_count + built.summary.unverified_entry_count > 0,
    "checklist must scan at least one atlas entry",
  );
  assert.ok(
    built.pinned_inputs.some((p) => p.path === "docs/programs/program-record.schema.json"),
    "program-record.schema.json must be pinned in checklist pinned_inputs",
  );

  // Every canonical trial record passes preflight validation at its own review.date,
  // and every program record passes schema & URL hygiene without errors.
  for (const rec of trialRecords) {
    const directPreflight = validateCandidateTrialRecord(rec, { asOfDate: rec.review.date });
    assert.equal(directPreflight.status, "VALID", `direct validateCandidate failed for ${rec.id}`);
  }
  for (const prog of programRecords) {
    assert.deepEqual(built.summary.program_records_summary[prog.id]?.errors, []);
    assert.notEqual(built.summary.program_records_summary[prog.id]?.preflight_status, "INVALID");
  }

  const nctIds = built.registry_pre_edit_checks.map((item) => item.nct_id);
  for (const requiredNct of [
    "NCT05910450",
    "NCT05914805",
    "NCT06724614",
    "NCT06972264",
    "NCT07819435",
    "NCT07317544",
    "NCT06622824",
    "NCT06126965",
    "NCT06692465",
    "NCT07327359",
    "NCT07302581",
    "NCT07618195",
    "NCT03491267",
    "NCT05802173",
    "NCT01226459",
    "NCT07273799",
    "NCT07580521",
    "NCT00734708",
    "NCT00199290",
    "NCT01015404",
    "NCT01286649",
  ]) {
    assert.ok(nctIds.includes(requiredNct), `missing ${requiredNct}`);
  }
  assert.equal(built.registry_pre_edit_checks.length, 34);
  assert.equal(built.summary.trial_record_count, 26);
  assert.equal(built.summary.program_record_count, 9);
  assert.equal(built.atlas_section_audit.baldScope.entry_count, 7);
  assert.equal(built.atlas_section_audit.regenScope.entry_count, 10);
  assert.equal(built.atlas_section_audit.pipeline.entry_count, 17);
  assert.equal(built.atlas_section_audit.hairCompareTrials.entry_count, 25);
  assert.equal(built.atlas_section_audit.toothPipe.entry_count, 6);
  assert.equal(built.atlas_section_audit.toothCompareTrials.entry_count, 10);
  const sdscCheck = built.registry_pre_edit_checks.find((item) => item.nct_id === "NCT01286649");
  assert.deepEqual(sdscCheck.target_sections, [
    "docs/data/sdsc-cell-therapy.json",
    "docs/atlas.js#hairCompareTrials",
  ]);
  const implantCheck = built.registry_pre_edit_checks.find((item) => item.nct_id === "NCT07302581");
  assert.deepEqual(implantCheck.target_sections, [
    "docs/data/pdl-integrated-implant.json",
    "docs/atlas.js#toothPipe",
    "docs/atlas.js#toothCompareTrials",
  ]);
  const regrothCheck = built.registry_pre_edit_checks.find((item) => item.nct_id === "NCT00734708");
  assert.deepEqual(regrothCheck.target_sections, [
    "docs/data/regroth.json",
    "docs/atlas.js#toothPipe",
    "docs/atlas.js#toothCompareTrials",
  ]);

  // Isolated self-contained temp-fixture checklist (zero live clinical data copies).
  const dir = mkdtempSync(join(tmpdir(), "anagen-checklist-fixture-"));
  try {
    const tempData = join(dir, "docs", "data");
    const tempPrograms = join(dir, "docs", "programs");
    mkdirSync(tempData, { recursive: true });
    mkdirSync(tempPrograms, { recursive: true });
    writeFileSync(
      join(tempData, "trial-record.schema.json"),
      readFileSync(join(root, "docs", "data", "trial-record.schema.json")),
    );
    writeFileSync(
      join(tempPrograms, "program-record.schema.json"),
      readFileSync(join(root, "docs", "programs", "program-record.schema.json")),
    );
    const synthTrial = makeSynthTrial();
    const synthProgram = makeSynthProgram();
    writeFileSync(join(tempData, "synth-vdphl01.json"), JSON.stringify(synthTrial, null, 2));
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(synthProgram, null, 2),
    );
    const synthAtlas = [
      "const pipeline = [",
      '  { id: "synth-vdphl01", dataKey: "synth-vdphl01", name: "VDPHL01", review: null },',
      '  { id: "synth-organtech", dataKey: "synth-organtech", name: "OrganTech", review: null },',
      '  { id: "unlinked", name: "Unlinked", review: null },',
      "];",
      "const hairCompareTrials = [",
      '  { id: "synth-vdphl01", dataKey: "synth-vdphl01", name: "VDPHL01", review: null },',
      "];",
      "const toothPipe = [",
      '  { id: "t1", name: "Tooth 1", review: null },',
      "];",
      "const toothCompareTrials = [",
      '  { id: "t1", name: "Tooth 1", review: null },',
      "];",
      "const baldScope = [",
      "  {",
      '    title: "Bald Card",',
      "    review: {",
      '      date: "2026-10-15",',
      '      sources: [{ label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/8496421/" }],',
      "    },",
      "  },",
      "];",
      "const regenScope = [",
      "  {",
      '    title: "Regen Card",',
      "    review: {",
      '      date: "2026-11-20",',
      '      sources: [{ label: "PubMed", url: "https://pubmed.ncbi.nlm.nih.gov/41762869/" }],',
      "    },",
      "  },",
      "];",
      "",
    ].join("\n");
    writeFileSync(join(dir, "docs", "atlas.js"), synthAtlas, "utf8");

    const fxChecklist = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.deepEqual(Object.keys(fxChecklist.deadlines_by_review_date), [
      "2026-10-03",
      "2026-10-15",
      "2026-11-12",
      "2026-11-20",
    ]);
    assert.equal(fxChecklist.summary.unverified_entry_count, 3);
    assert.equal(fxChecklist.summary.deadline_group_count, 4);
    assert.equal(
      fxChecklist.deadlines_by_review_date["2026-10-15"].days_until_staleness_boundary,
      18,
    );
    assert.equal(
      fxChecklist.summary.program_records_summary["synth-organtech"].preflight_status,
      "PROGRAM_RECORD",
    );
    const verifiedWithGoodProg = fxChecklist.summary.verified_entry_count;

    // Invalid program record (schema-only drift OR non-HTTPS URL) must be marked INVALID/UNVERIFIED,
    // excluded from verified_entry_count (both record and linked pipeline row), and omit its FRESH deadline bucket.
    const schemaDriftProg = makeSynthProgram();
    schemaDriftProg.compareId = "unexpected-field";
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(schemaDriftProg, null, 2),
    );
    const schemaDriftChecklist = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.equal(
      schemaDriftChecklist.summary.program_records_summary["synth-organtech"].preflight_status,
      "INVALID",
    );
    assert.equal(
      schemaDriftChecklist.summary.program_records_summary["synth-organtech"].state,
      "UNVERIFIED",
    );
    assert.equal(schemaDriftChecklist.summary.verified_entry_count, verifiedWithGoodProg - 2);
    assert.ok(
      schemaDriftChecklist.unverified_entries.some(
        (e) => e.section === "pipeline" && e.id === "synth-organtech",
      ),
      "linked pipeline row for invalid program must appear in unverified_entries",
    );
    assert.equal(
      Object.hasOwn(schemaDriftChecklist.deadlines_by_review_date, "2026-11-12"),
      false,
      "invalid non-future program must not emit a FRESH deadline bucket",
    );

    const badProgram = makeSynthProgram();
    badProgram.review.sources = [{ label: "Bad", url: "http://example.com/study" }];
    writeFileSync(join(tempPrograms, "synth-organtech.json"), JSON.stringify(badProgram, null, 2));
    const badProgChecklist = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.equal(
      badProgChecklist.summary.program_records_summary["synth-organtech"].preflight_status,
      "INVALID",
    );
    assert.equal(
      badProgChecklist.summary.program_records_summary["synth-organtech"].state,
      "UNVERIFIED",
    );
    assert.equal(badProgChecklist.summary.verified_entry_count, verifiedWithGoodProg - 2);
    writeFileSync(
      join(tempPrograms, "synth-organtech.json"),
      JSON.stringify(synthProgram, null, 2),
    );

    // Trial record failing non-staleness validation (malformed NCT ID) must report state UNVERIFIED (not FRESH)
    const badTrialNct = makeSynthTrial();
    badTrialNct.registryIds[0].id = "BAD123";
    writeFileSync(join(tempData, "synth-vdphl01.json"), JSON.stringify(badTrialNct, null, 2));
    const badTrialChecklist = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.equal(
      badTrialChecklist.summary.trial_records_summary["synth-vdphl01"].preflight_status,
      "INVALID",
    );
    assert.equal(
      badTrialChecklist.summary.trial_records_summary["synth-vdphl01"].state,
      "UNVERIFIED",
    );
    assert.equal(badTrialChecklist.summary.verified_entry_count, verifiedWithGoodProg - 3);
    writeFileSync(join(tempData, "synth-vdphl01.json"), JSON.stringify(synthTrial, null, 2));

    // Overdue STALE case
    const overdue = buildOwnerReviewRefreshChecklist({ repoRoot: dir, asOfDate: "2027-01-10" });
    assert.ok(overdue.summary.overdue_deadline_groups >= 1);
    assert.equal(overdue.deadlines_by_review_date["2026-10-03"].state, "STALE");
    assert.equal(overdue.deadlines_by_review_date["2026-10-03"].urgency, "stale_overdue");
    assert.match(overdue.deadlines_by_review_date["2026-10-03"].note, /days overdue/);

    // Future date UNVERIFIED case
    const futureCheck = buildOwnerReviewRefreshChecklist({ repoRoot: dir, asOfDate: "2026-10-01" });
    assert.equal(futureCheck.deadlines_by_review_date["2026-10-03"].state, "UNVERIFIED");
    assert.equal(
      futureCheck.deadlines_by_review_date["2026-10-03"].urgency,
      "invalid_future_review_date",
    );

    // Refreshed record date shifts deadline bucket cleanly (old 2026-10-03 bucket disappears)
    const refreshedTrial = structuredClone(synthTrial);
    refreshedTrial.review.date = "2026-12-20";
    writeFileSync(join(tempData, "synth-vdphl01.json"), JSON.stringify(refreshedTrial, null, 2));
    const afterRefresh = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.equal(Object.hasOwn(afterRefresh.deadlines_by_review_date, "2026-10-03"), false);
    assert.equal(afterRefresh.deadlines_by_review_date["2026-12-20"].state, "FRESH");

    // Impossible calendar date in trial JSON must NOT crash buildOwnerReviewRefreshChecklist
    const badDateTrial = structuredClone(synthTrial);
    badDateTrial.review.date = "2026-02-30";
    writeFileSync(join(tempData, "synth-vdphl01.json"), JSON.stringify(badDateTrial, null, 2));
    const badDateChecklist = buildOwnerReviewRefreshChecklist({
      repoRoot: dir,
      asOfDate: "2026-12-26",
    });
    assert.equal(
      badDateChecklist.summary.trial_records_summary["synth-vdphl01"].preflight_status,
      "INVALID",
    );
    assert.equal(
      badDateChecklist.summary.trial_records_summary["synth-vdphl01"].state,
      "UNVERIFIED",
    );

    // CLI --emit + order-independent --out <path> --check round-trip
    const tmpOut = join(dir, "checklist.json");
    execFileSync(
      process.execPath,
      [
        join(root, "scripts", "review-refresh-checklist.mjs"),
        "--emit",
        "--as-of",
        latestReviewDate,
        "--out",
        tmpOut,
      ],
      { cwd: root, encoding: "utf8" },
    );
    const checkOut = execFileSync(
      process.execPath,
      [
        join(root, "scripts", "review-refresh-checklist.mjs"),
        "--out",
        tmpOut,
        "--check",
        "--as-of",
        latestReviewDate,
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.match(checkOut, /^OK:/);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("review-refresh-checklist --validate-candidate validates fresh candidates and fails closed on stale, bad dates, schema errors, and atlas coupling", () => {
  const scriptPath = join(root, "scripts", "review-refresh-checklist.mjs");
  const baseRecord = makeSynthTrial();

  const dir = mkdtempSync(join(tmpdir(), "anagen-refresh-cand-"));
  try {
    const synthPath = join(dir, "base-vdphl01.json");
    writeFileSync(synthPath, `${JSON.stringify(baseRecord, null, 2)}\n`, "utf8");

    // Synthetic base record is VALID on 2026-12-02 (30 days remaining).
    const okRun = spawnSync(
      process.execPath,
      [scriptPath, "--validate-candidate", synthPath, "--as-of", "2026-12-02"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(okRun.status, 0, okRun.stderr);
    const okJson = JSON.parse(okRun.stdout);
    assert.equal(okJson.status, "VALID");
    assert.equal(okJson.state, "FRESH");
    assert.equal(okJson.days_until_staleness_boundary, 30);
    assert.equal(okJson.docs_untouched, true);

    // Same record fails closed on 2027-01-02 (STALE).
    const staleRun = spawnSync(
      process.execPath,
      [scriptPath, "--validate-candidate", synthPath, "--as-of", "2027-01-02"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(staleRun.status, 2);
    const staleJson = JSON.parse(staleRun.stdout);
    assert.equal(staleJson.status, "INVALID");
    assert.equal(staleJson.state, "STALE");

    // Fresh simulated candidate passes cleanly without touching docs/.
    const refreshed = structuredClone(baseRecord);
    refreshed.review.date = "2026-12-20";
    refreshed.review.sources.push({
      label: "December 2026 clinical registry verification",
      url: "https://clinicaltrials.gov/study/NCT06972264?tab=history",
      sourceDate: "2026-12-18",
    });
    const candPath = join(dir, "candidate-vdphl01.json");
    writeFileSync(candPath, `${JSON.stringify(refreshed, null, 2)}\n`, "utf8");
    const candRun = spawnSync(
      process.execPath,
      [scriptPath, "--validate-candidate", candPath, "--as-of", "2026-12-20"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(candRun.status, 0, candRun.stdout + candRun.stderr);
    const candJson = JSON.parse(candRun.stdout);
    assert.equal(candJson.status, "VALID");
    assert.equal(candJson.state, "FRESH");
    assert.equal(candJson.staleness_boundary_date, "2027-03-20");

    // Symlink candidate is rejected.
    const linkPath = join(dir, "link.json");
    symlinkSync(candPath, linkPath);
    const symRun = spawnSync(
      process.execPath,
      [scriptPath, "--validate-candidate", linkPath, "--as-of", "2026-12-20"],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(symRun.status, 2);
    assert.match(symRun.stderr, /symlink/i);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }

  // Unit fail-closed mutation suite + scoped URL deduplication checks.
  const sharedUrlCandidate = structuredClone(baseRecord);
  sharedUrlCandidate.review.sources.push({
    label: "ClinicalTrials.gov registry",
    url: sharedUrlCandidate.registryIds[0].url,
    sourceDate: "2026-10-01",
  });
  const sharedOk = validateCandidateTrialRecord(sharedUrlCandidate, { asOfDate: "2026-12-02" });
  assert.equal(
    sharedOk.status,
    "VALID",
    "same URL across registryIds and review.sources must be allowed",
  );

  const mutations = [
    [
      "sourceDate after review.date",
      (r) => {
        r.review.sources[0].sourceDate = "2026-10-04";
      },
    ],
    [
      "review.date after asOf",
      (r) => {
        r.review.date = "2026-12-03";
      },
    ],
    [
      "invalid status enum",
      (r) => {
        r.status = "invented-status";
      },
    ],
    [
      "invalid NCT pattern",
      (r) => {
        r.registryIds[0].id = "BAD123";
      },
    ],
    [
      "non-HTTPS source URL",
      (r) => {
        r.review.sources[0].url = "http://example.com/study";
      },
    ],
    [
      "duplicate URL within registryIds",
      (r) => {
        r.registryIds[1].url = r.registryIds[0].url;
      },
    ],
    [
      "duplicate URL within review.sources",
      (r) => {
        r.review.sources[1].url = r.review.sources[0].url;
      },
    ],
    [
      "empty outcomes",
      (r) => {
        r.outcomes = {};
      },
    ],
    [
      "host workspace path leak",
      (r) => {
        r.why = `${HOST_PATH_NEEDLE}anagen/docs`;
      },
    ],
    [
      "forbidden atlas coupling",
      (r) => {
        r.why = `Refers to ${FORBIDDEN_ATLAS_REPO}`;
      },
    ],
  ];
  for (const [label, mutate] of mutations) {
    const bad = structuredClone(baseRecord);
    mutate(bad);
    const res = validateCandidateTrialRecord(bad, { asOfDate: "2026-12-02" });
    assert.equal(res.status, "INVALID", `expected INVALID for ${label}`);
    assert.ok(res.errors.length > 0, `expected errors for ${label}`);
  }
});

test("all 8 hair-follicle virtual-cell dry-run fixtures match pins and anchor all 18 genes and Zhao 2025 caveat", () => {
  const built = buildAnagenVirtualCellFixtures();
  assert.equal(built.length, 8);

  const seenGenes = new Set();
  for (const fx of built) {
    const expected = EXPECTED_FIXTURES[fx.filename];
    assert.ok(expected, `unexpected fixture ${fx.filename}`);
    assert.equal(fx.adapter_id, expected.adapter);
    assert.equal(fx.schema_version, expected.schema);
    assert.equal(fx.byte_length, expected.bytes);
    assert.equal(fx.sha256, expected.sha256);

    const diskPath = join(DEFAULT_FIXTURES_DIR, fx.filename);
    const diskRaw = readFileSync(diskPath);
    assert.equal(diskRaw.length, expected.bytes);
    assert.equal(sha256Bytes(diskRaw), expected.sha256);
    assert.ok(fx.bytes.equals(diskRaw));

    const parsed = JSON.parse(diskRaw.toString("utf8"));
    assert.equal(parsed.target_repo, "anagen");
    for (const g of parsed.genes ?? parsed.gene_panel ?? parsed.cell_sentence ?? []) {
      seenGenes.add(g);
    }
  }
  for (const anchorGene of HAIR_FOLLICLE_ANCHOR_GENES) {
    assert.ok(seenGenes.has(anchorGene), `missing anchor gene ${anchorGene}`);
  }
});

test(
  "optional sibling integration: validate all 8 virtual-cell fixtures against live regen-workbench schemas (RUN_SIBLING_INTEGRATION=1)",
  { skip: process.env.RUN_SIBLING_INTEGRATION !== "1" },
  () => {
    const regenPy = resolve(root, "..", "regen-workbench", "tools", "regen.py");
    assert.ok(existsSync(regenPy), `sibling regen.py not found at ${regenPy}`);
    for (const [filename, meta] of Object.entries(EXPECTED_FIXTURES)) {
      const fpath = join(DEFAULT_FIXTURES_DIR, filename);
      const out = execFileSync(
        "python3",
        ["-B", regenPy, "vc", "validate", "--adapter", meta.adapter, fpath],
        { cwd: root, encoding: "utf8" },
      );
      const parsed = JSON.parse(out);
      assert.equal(parsed.status, "valid", `${filename} failed regen vc validate`);
      assert.equal(parsed.schema_version, meta.schema);
      assert.equal(parsed.evidence_tier, "in_silico_or_synthetic_only");
      assert.equal(parsed.confirmatory_claim_allowed, false);
      assert.equal(parsed.clinical_or_cosmetic_intervention_authorized, false);
      assert.equal(parsed.target_repo, "anagen");
    }

    const cgOut = execFileSync(
      "python3",
      [
        "-B",
        regenPy,
        "cellgemma",
        "validate",
        join(DEFAULT_FIXTURES_DIR, "cellgemma-hair-dp-screen.json"),
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(JSON.parse(cgOut).status, "valid");

    const omtxOut = execFileSync(
      "python3",
      ["-B", regenPy, "omtx", "validate", join(DEFAULT_FIXTURES_DIR, "omtx-ar-mpc1-screen.json")],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(JSON.parse(omtxOut).status, "valid");
  },
);

test("operations-contribution.json matches emitter, CLI --check, vendored settlement_007_contract.py, Python canonical parity, and fail-closed hook checks", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const built = buildAnagenContribution(DEFAULT_SCENARIO_PATH);
  const rebuilt = canonicalJsonBytes(built);

  assert.equal(committed.length, EXPECTED_CONTRIBUTION_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_CONTRIBUTION_SHA256);
  assert.ok(rebuilt.equals(committed));

  assert.equal(built.schema, "operations-contribution/5");
  assert.equal(built.scenario_id, "settlement-007");
  assert.equal(built.scenario_sha256, EXPECTED_SCENARIO_SHA256);
  assert.equal(built.repo, "anagen");
  assert.equal(built.zone_id, "medical-research");
  assert.deepEqual(built.capabilities, []);
  assert.equal(built.tasks.length, 2);
  for (const task of built.tasks) {
    assert.deepEqual(task.site_ids, [...CREWED_RESEARCH_SITES]);
  }
  assert.equal(built.longevity_links.length, 2);
  for (const link of built.longevity_links) {
    assert.equal(link.evidence_level, "literature_evidence_only");
    assert.equal(link.owner_review_status, "pending");
    assert.notEqual(link.evidence_depth, "E4_human_or_lifespan");
  }
  assert.equal(built.virtual_cell_tool_hooks.length, 8);
  for (const hook of built.virtual_cell_tool_hooks) {
    assert.equal(hook.adapter_status, "offline_dry_run_fixture");
    assert.equal(hook.evidence_depth_cap, "in_silico_or_synthetic_only");
    assert.equal(hook.wet_lab_validation_required, true);
    assert.equal(hook.clinical_or_therapeutic_authorized, false);
    assert.ok(existsSync(join(root, hook.source_ref)));
  }
  assert.deepEqual(
    built.dependencies.map((d) => d.on_repo),
    ["habitat-resource-sandbox", "regen-workbench"],
  );

  const checkOut = execFileSync(
    process.execPath,
    [join(root, "scripts", "emit-settlement-007.mjs"), "--check"],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(checkOut, /^OK:/);
  assert.ok(checkOut.includes(EXPECTED_CONTRIBUTION_SHA256));

  const scenOut = execFileSync(
    "python3",
    ["-B", DEFAULT_CONTRACT_PATH, "validate-scenario", DEFAULT_SCENARIO_PATH],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(
    scenOut.trim(),
    /^OK: .+scenario_id=settlement-007, schema=settlement-operations-scenario\/5/,
  );

  const contribOut = execFileSync(
    "python3",
    [
      "-B",
      DEFAULT_CONTRACT_PATH,
      "validate-contribution",
      DEFAULT_OUT_PATH,
      "--scenario",
      DEFAULT_SCENARIO_PATH,
      "--repo-root",
      root,
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(
    contribOut.trim(),
    /^OK: .+ \(repo=anagen, zone=medical-research, tasks=2, capabilities=0, longevity_links=2, virtual_cell_tool_hooks=8, dependencies=2\)$/,
  );

  // Byte-exact Python canonical parity + fail-closed virtual_cell_tool_hooks mutation tests.
  const pyOut = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import copy, pathlib, sys",
        "sys.path.insert(0, 'scripts')",
        "import settlement_007_contract as c",
        "scen, scen_sha = c.load_scenario(pathlib.Path('examples/settlement-007/scenario.json'))",
        "for rel, canonize in [",
        "  ('examples/settlement-007/owner-review-refresh-checklist.json', False),",
        "  ('examples/settlement-007/operations-contribution.json', True),",
        "  *[('examples/settlement-007/virtual-cell-fixtures/' + p.name, False) for p in sorted(pathlib.Path('examples/settlement-007/virtual-cell-fixtures').glob('*.json'))],",
        "]:",
        "  obj, raw = c.load_strict_json(pathlib.Path(rel))",
        "  canon = c.canonical_json_bytes(c.canonicalize_contribution(obj) if canonize else obj)",
        "  assert raw == canon, f'canonical mismatch for {rel}'",
        "contrib, _ = c.load_strict_json(pathlib.Path('examples/settlement-007/operations-contribution.json'))",
        "muts = [",
        "  lambda d: d['virtual_cell_tool_hooks'][0].__setitem__('evidence_depth_cap', 'E1_in_vitro_or_correlative'),",
        "  lambda d: d['virtual_cell_tool_hooks'][0].__setitem__('wet_lab_validation_required', False),",
        "  lambda d: d['virtual_cell_tool_hooks'][0].__setitem__('clinical_or_therapeutic_authorized', True),",
        "  lambda d: d['virtual_cell_tool_hooks'][0].__setitem__('hook_id', d['longevity_links'][0]['link_id']),",
        "]",
        "for fn in muts:",
        "  bad = copy.deepcopy(contrib)",
        "  fn(bad)",
        "  errs = c.validate_contribution(bad, scen, scen_sha, repo_root=pathlib.Path('.'), raise_on_error=False)",
        "  assert len(errs) > 0, 'expected fail-closed rejection'",
        "print('PY_PARITY_AND_NEG_OK')",
      ].join("\n"),
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(pyOut.trim(), "PY_PARITY_AND_NEG_OK");

  // Docs pin every emitted hash and key deadline.
  const doc = readFileSync(join(root, "docs", "settlement-007.md"), "utf8");
  for (const token of [
    EXPECTED_SCENARIO_SHA256,
    EXPECTED_CONTRACT_SHA256,
    EXPECTED_CHECKLIST_SHA256,
    EXPECTED_CONTRIBUTION_SHA256,
    ...Object.values(EXPECTED_FIXTURES).map((f) => f.sha256),
    "2026-12-27",
    "2027-01-01",
    "NCT05910450",
    "NCT05914805",
    "NCT06724614",
    "NCT06972264",
    "Zhao",
    "57,181",
    "Not medical or dental advice",
  ]) {
    assert.ok(doc.includes(token), `docs/settlement-007.md missing ${token}`);
  }
});

test("CLI parsers for review-refresh-checklist and emit-settlement-007 accept valid flags and reject invalid arguments", () => {
  const c0 = parseChecklistArgs([]);
  assert.equal(c0.mode, "report");
  assert.match(c0.asOfDate, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(parseChecklistArgs(["--help"]).help, true);

  const c1 = parseChecklistArgs(["--check", "--as-of=2026-12-02", "--out", "/tmp/checklist.json"]);
  assert.equal(c1.mode, "check");
  assert.equal(c1.asOfDate, "2026-12-02");
  // Order-independent: --out before --check must also work
  const c1Reordered = parseChecklistArgs([
    "--out",
    "/tmp/checklist.json",
    "--check",
    "--as-of=2026-12-02",
  ]);
  assert.equal(c1Reordered.mode, "check");

  const c2 = parseChecklistArgs(["--validate-candidate", "docs/data/vdphl01.json"]);
  assert.equal(c2.mode, "validate-candidate");
  assert.throws(() => parseChecklistArgs(["--check"]), /requires an explicit --out/);
  assert.throws(() => parseChecklistArgs(["--emit"]), /requires an explicit --out/);
  assert.throws(() => parseChecklistArgs(["--emit", "--check"]), /mutually exclusive/);
  assert.throws(() => parseChecklistArgs(["--validate-candidate"]), /requires a path/);
  assert.throws(() => parseChecklistArgs(["--unknown"]), /unknown argument/);

  const e1 = parseEmitArgs([
    "--check",
    "--fixtures-dir=examples/settlement-007/virtual-cell-fixtures",
  ]);
  assert.equal(e1.checkOnly, true);
  assert.throws(() => parseEmitArgs(["--check", "--check"]), /duplicate argument/);
  assert.throws(() => parseEmitArgs(["--fixtures-dir"]), /requires a path/);
  assert.throws(() => parseEmitArgs(["--unknown"]), /unknown argument/);
});
