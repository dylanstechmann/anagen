import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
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
  sha256File,
} from "./emit-settlement-007.mjs";
import {
  buildOwnerReviewRefreshChecklist,
  parseCliArgs as parseChecklistArgs,
  validateCandidateTrialRecord,
} from "./review-refresh-checklist.mjs";

const root = process.cwd();
const FORBIDDEN_ATLAS_REPO = ["geroscience", "compound", "atlas"].join("-");
const HOST_PATH_NEEDLE = ["", "workspace", ""].join("/");

const EXPECTED_SCENARIO_BYTES = 16908;
const EXPECTED_SCENARIO_SHA256 =
  "c116fd948ed6bd31aa4b4f4145330ab20ae06b77cb656273a021050c145ab475";
const EXPECTED_CONTRACT_BYTES = 107744;
const EXPECTED_CONTRACT_SHA256 =
  "90c3245a41067833281c309ffb885be0e30c7be7a5256885f92b5f444c2f511e";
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

const PROTECTED_DOCS_PINS = Object.freeze({
  "docs/atlas.js": "65f5bbecbd29b6483412342a90c4249ab15bbe2f99590aecb22e6af7d2ab4b43",
  "docs/data/trial-record.schema.json":
    "82327bdf3f9985aa916707654e83c0036e90bc6e849ab2e2156832ed8f8e64c1",
  "docs/data/vdphl01.json": "db30b06c1aa7af4251974de2c77db6feac702519f855b815fbe4f970dd1f1583",
});

test("vendored settlement-007 pins and untouched protected docs/ files match exact bytes and SHA-256", () => {
  const scenRaw = readFileSync(DEFAULT_SCENARIO_PATH);
  assert.equal(scenRaw.length, EXPECTED_SCENARIO_BYTES);
  assert.equal(sha256Bytes(scenRaw), EXPECTED_SCENARIO_SHA256);

  const contractRaw = readFileSync(DEFAULT_CONTRACT_PATH);
  assert.equal(contractRaw.length, EXPECTED_CONTRACT_BYTES);
  assert.equal(sha256Bytes(contractRaw), EXPECTED_CONTRACT_SHA256);

  for (const [relPath, expectedSha] of Object.entries(PROTECTED_DOCS_PINS)) {
    assert.equal(sha256File(join(root, relPath)), expectedSha, `protected file modified: ${relPath}`);
  }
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

test("owner-review-refresh-checklist.json tracks both 2026-12-27 (25d) and 2027-01-01 (30d) deadlines, all 4 NCT IDs, and matches CLI --check", () => {
  const committed = readFileSync(DEFAULT_CHECKLIST_PATH);
  assert.equal(committed.length, EXPECTED_CHECKLIST_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_CHECKLIST_SHA256);

  const built = buildOwnerReviewRefreshChecklist({ repoRoot: root, asOfDate: "2026-12-02" });
  const rebuilt = canonicalJsonBytes(built);
  assert.ok(rebuilt.equals(committed));

  assert.equal(built.schema, "anagen-owner-review-refresh-checklist/1");
  assert.equal(built.authorizing, false);
  assert.equal(built.human_owner_approval_required, true);
  assert.equal(built.static_pages_untouched, true);
  assert.equal(built.network_calls_made, 0);

  // Imminent 90-day staleness deadlines: 2026-12-27 (25d) and 2027-01-01 (30d)
  assert.equal(built.summary.imminent_deadlines_within_30_days, 2);
  assert.equal(built.summary.earliest_staleness_boundary_date, "2026-12-27");
  assert.equal(built.summary.earliest_days_remaining, 25);
  assert.equal(built.summary.atlas_2026_09_28_entry_count, 21);
  assert.equal(built.summary.vdphl01_staleness_boundary_date, "2027-01-01");
  assert.equal(built.summary.vdphl01_days_remaining, 30);
  assert.equal(built.summary.atlas_2026_11_12_staleness_boundary_date, "2027-02-10");
  assert.equal(built.summary.atlas_2026_11_12_days_remaining, 70);
  assert.equal(built.summary.atlas_2026_11_12_entry_count, 18);

  assert.deepEqual(
    built.registry_pre_edit_checks.map((item) => item.nct_id),
    ["NCT05910450", "NCT05914805", "NCT06724614", "NCT06972264"],
  );
  assert.equal(built.atlas_section_audit.baldScope.entry_count, 7);
  assert.equal(built.atlas_section_audit.regenScope.entry_count, 10);
  assert.equal(built.atlas_section_audit.pipeline.entry_count, 7);
  assert.equal(built.atlas_section_audit.hairCompareTrials.entry_count, 7);
  assert.equal(built.atlas_section_audit.toothPipe.entry_count, 5);
  assert.equal(built.atlas_section_audit.toothCompareTrials.entry_count, 5);

  const checkOut = execFileSync(
    process.execPath,
    [join(root, "scripts", "review-refresh-checklist.mjs"), "--check"],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(checkOut, /^OK:/);
  assert.ok(checkOut.includes(EXPECTED_CHECKLIST_SHA256));
});

test("review-refresh-checklist --validate-candidate validates fresh candidates and fails closed on stale, bad dates, schema errors, and atlas coupling", () => {
  const scriptPath = join(root, "scripts", "review-refresh-checklist.mjs");
  const vdphl01Path = join(root, "docs", "data", "vdphl01.json");
  const baseRecord = JSON.parse(readFileSync(vdphl01Path, "utf8"));

  // Current untouched vdphl01.json is VALID on 2026-12-02.
  const okRun = spawnSync(
    process.execPath,
    [scriptPath, "--validate-candidate", vdphl01Path, "--as-of", "2026-12-02"],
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
    [scriptPath, "--validate-candidate", vdphl01Path, "--as-of", "2027-01-02"],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(staleRun.status, 2);
  const staleJson = JSON.parse(staleRun.stdout);
  assert.equal(staleJson.status, "INVALID");
  assert.equal(staleJson.state, "STALE");

  // Fresh simulated candidate passes cleanly without touching docs/.
  const dir = mkdtempSync(join(tmpdir(), "anagen-refresh-cand-"));
  try {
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

  // Unit fail-closed mutation suite.
  const mutations = [
    ["sourceDate after review.date", (r) => { r.review.sources[0].sourceDate = "2026-10-04"; }],
    ["review.date after asOf", (r) => { r.review.date = "2026-12-03"; }],
    ["invalid status enum", (r) => { r.status = "invented-status"; }],
    ["invalid NCT pattern", (r) => { r.registryIds[0].id = "BAD123"; }],
    ["non-HTTPS source URL", (r) => { r.review.sources[0].url = "http://example.com/study"; }],
    ["empty outcomes", (r) => { r.outcomes = {}; }],
    ["host workspace path leak", (r) => { r.why = `${HOST_PATH_NEEDLE}anagen/docs`; }],
    ["forbidden atlas coupling", (r) => { r.why = `Refers to ${FORBIDDEN_ATLAS_REPO}`; }],
  ];
  for (const [label, mutate] of mutations) {
    const bad = structuredClone(baseRecord);
    mutate(bad);
    const res = validateCandidateTrialRecord(bad, { asOfDate: "2026-12-02" });
    assert.equal(res.status, "INVALID", `expected INVALID for ${label}`);
    assert.ok(res.errors.length > 0, `expected errors for ${label}`);
  }
});

test("all 8 hair-follicle virtual-cell dry-run fixtures match pins, anchor all 18 genes and Zhao 2025 caveat, and validate against live regen-workbench schemas", () => {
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

  // Validate every single fixture directly against sibling regen-workbench/tools/regen.py when present.
  const regenPy = resolve(root, "..", "regen-workbench", "tools", "regen.py");
  if (existsSync(regenPy)) {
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
      ["-B", regenPy, "cellgemma", "validate", join(DEFAULT_FIXTURES_DIR, "cellgemma-hair-dp-screen.json")],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(JSON.parse(cgOut).status, "valid");

    const omtxOut = execFileSync(
      "python3",
      ["-B", regenPy, "omtx", "validate", join(DEFAULT_FIXTURES_DIR, "omtx-ar-mpc1-screen.json")],
      { cwd: root, encoding: "utf8" },
    );
    assert.equal(JSON.parse(omtxOut).status, "valid");
  }
});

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
  assert.match(scenOut.trim(), /^OK: .+scenario_id=settlement-007, schema=settlement-operations-scenario\/5/);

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
  const c1 = parseChecklistArgs(["--check", "--as-of=2026-12-02"]);
  assert.equal(c1.mode, "check");
  assert.equal(c1.asOfDate, "2026-12-02");
  const c2 = parseChecklistArgs(["--validate-candidate", "docs/data/vdphl01.json"]);
  assert.equal(c2.mode, "validate-candidate");
  assert.throws(() => parseChecklistArgs(["--emit", "--check"]), /mutually exclusive/);
  assert.throws(() => parseChecklistArgs(["--validate-candidate"]), /requires a path/);
  assert.throws(() => parseChecklistArgs(["--unknown"]), /unknown argument/);

  const e1 = parseEmitArgs(["--check", "--fixtures-dir=examples/settlement-007/virtual-cell-fixtures"]);
  assert.equal(e1.checkOnly, true);
  assert.throws(() => parseEmitArgs(["--check", "--check"]), /duplicate argument/);
  assert.throws(() => parseEmitArgs(["--fixtures-dir"]), /requires a path/);
  assert.throws(() => parseEmitArgs(["--unknown"]), /unknown argument/);
});
