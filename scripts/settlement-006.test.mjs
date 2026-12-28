import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";

import {
  CREWED_RESEARCH_SITES,
  DEFAULT_CONTRACT_PATH,
  DEFAULT_OUT_PATH,
  DEFAULT_REGISTRY_CHECK_PATH,
  DEFAULT_SCENARIO_PATH,
  DEFAULT_WORKSHEET_PATH,
  buildAnagenContribution,
  buildAnagenOwnerS3Worksheet,
  canonicalJsonBytes,
  parseCliArgs,
  sha256Bytes,
  sha256File,
} from "./emit-settlement-006.mjs";

const root = process.cwd();

const EXPECTED_SCENARIO_BYTES = 16069;
const EXPECTED_SCENARIO_SHA256 =
  "ede4fbba0218b1fc2a05c4cf329e0730f952c81094161a45395d13ed16e92ff8";

const EXPECTED_CONTRACT_BYTES = 96957;
const EXPECTED_CONTRACT_SHA256 =
  "334ecabac318a5b1de02e80c9c0de48862f680bea3ca8269428d02e5cadc6aca";

const EXPECTED_REGISTRY_BYTES = 9831;
const EXPECTED_REGISTRY_SHA256 =
  "13a92dac5a70e0f3f933f98115671deee5a655accdad59e5d2a2b2958ed0d234";

const EXPECTED_CONTRIBUTION_BYTES = 9851;
const EXPECTED_CONTRIBUTION_SHA256 =
  "b3af16fb45b115caabb7061959d90cb0a4ab52ae69c2ada78462843fab5dcbb7";

const EXPECTED_WORKSHEET_BYTES = 14631;
const EXPECTED_WORKSHEET_SHA256 =
  "fe13e87d5aab6bf2ee6c2afa48babeee40363ab8749c6c5a048f28dbff5b79e5";

test("vendored settlement-006 scenario.json and settlement_006_contract.py match pinned bytes and SHA-256", () => {
  const scenRaw = readFileSync(DEFAULT_SCENARIO_PATH);
  assert.equal(scenRaw.length, EXPECTED_SCENARIO_BYTES);
  assert.equal(sha256Bytes(scenRaw), EXPECTED_SCENARIO_SHA256);

  const contractRaw = readFileSync(DEFAULT_CONTRACT_PATH);
  assert.equal(contractRaw.length, EXPECTED_CONTRACT_BYTES);
  assert.equal(sha256Bytes(contractRaw), EXPECTED_CONTRACT_SHA256);
});

test("live ClinicalTrials.gov v2 registry-check-2026-12-02.json records all 4 NCT IDs, HTTP 200s, diff vs 2026-10-08, and exact 30-day countdown", () => {
  const raw = readFileSync(DEFAULT_REGISTRY_CHECK_PATH);
  assert.equal(raw.length, EXPECTED_REGISTRY_BYTES);
  assert.equal(sha256Bytes(raw), EXPECTED_REGISTRY_SHA256);

  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(!raw.toString("utf8").includes(hostPathNeedle));

  const reg = JSON.parse(raw.toString("utf8"));
  assert.equal(reg.schema, "anagen-clinicaltrials-v2-registry-check/1");
  assert.equal(reg.scenario_id, "settlement-006");
  assert.equal(reg.repo, "anagen");
  assert.equal(reg.as_of_date, "2026-12-02");
  assert.equal(reg.static_pages_untouched, true);
  assert.equal(reg.summary.studies_checked, 4);
  assert.equal(reg.summary.http_200_count, 4);
  assert.equal(reg.summary.fetch_error_count, 0);
  assert.equal(reg.summary.studies_with_changes_vs_2026_10_08, 0);
  assert.equal(reg.summary.results_posted_count, 0);

  assert.equal(reg.vdphl01_staleness_countdown.review_date, "2026-10-03");
  assert.equal(reg.vdphl01_staleness_countdown.days_old, 60);
  assert.equal(reg.vdphl01_staleness_countdown.days_until_staleness_boundary, 30);
  assert.equal(reg.vdphl01_staleness_countdown.staleness_boundary_date, "2027-01-01");
  assert.equal(reg.vdphl01_staleness_countdown.first_stale_date, "2027-01-02");
  assert.equal(reg.vdphl01_staleness_countdown.state, "FRESH");
  assert.equal(reg.vdphl01_staleness_countdown.upcoming_staleness_warning, true);

  assert.deepEqual(
    reg.studies.map((s) => s.nct_id),
    ["NCT05910450", "NCT05914805", "NCT06724614", "NCT06972264"],
  );
  for (const s of reg.studies) {
    assert.equal(s.http_status, 200);
    assert.equal(s.fetch_error, null);
    assert.match(s.response_sha256, /^[0-9a-f]{64}$/);
    assert.ok(s.lastUpdatePostDateStruct?.date);
    assert.ok(s.primaryCompletionDateStruct?.date);
    assert.ok(s.completionDateStruct?.date);
    assert.equal(s.hasResults, false);
    assert.deepEqual(s.diff_vs_2026_10_08.changed_fields, []);
  }

  // Verify docs/registry-check-2026-12-02.md contains all 4 NCT IDs, countdown, and zero host paths.
  const regDoc = readFileSync(join(root, "docs", "registry-check-2026-12-02.md"), "utf8");
  assert.ok(!regDoc.includes(hostPathNeedle));
  for (const token of [
    "NCT05910450",
    "NCT05914805",
    "NCT06724614",
    "NCT06972264",
    "2027-01-01",
    "30",
    EXPECTED_REGISTRY_SHA256,
  ]) {
    assert.ok(regDoc.includes(token), `docs/registry-check-2026-12-02.md missing ${token}`);
  }
});

test("re-emitted settlement-006 contribution and owner-S3 worksheet match structural invariants, temp CLI --check round-trip, and Python canonical parity", () => {
  const committedContrib = readFileSync(DEFAULT_OUT_PATH);
  const builtContrib = buildAnagenContribution(DEFAULT_SCENARIO_PATH);
  const rebuiltContrib = canonicalJsonBytes(builtContrib);

  assert.equal(committedContrib.length, EXPECTED_CONTRIBUTION_BYTES);
  assert.equal(sha256Bytes(committedContrib), EXPECTED_CONTRIBUTION_SHA256);
  assert.ok(rebuiltContrib.equals(committedContrib));
  assert.equal(sha256File(DEFAULT_OUT_PATH), EXPECTED_CONTRIBUTION_SHA256);

  const committedWorksheet = readFileSync(DEFAULT_WORKSHEET_PATH);
  const builtWorksheet = buildAnagenOwnerS3Worksheet({
    scenarioPath: DEFAULT_SCENARIO_PATH,
    contribution: builtContrib,
    contributionBytes: rebuiltContrib,
  });
  const rebuiltWorksheet = canonicalJsonBytes(builtWorksheet);

  assert.equal(committedWorksheet.length, EXPECTED_WORKSHEET_BYTES);
  assert.equal(sha256Bytes(committedWorksheet), EXPECTED_WORKSHEET_SHA256);
  assert.equal(sha256File(DEFAULT_WORKSHEET_PATH), EXPECTED_WORKSHEET_SHA256);
  assert.equal(builtWorksheet.source_contribution_sha256, EXPECTED_CONTRIBUTION_SHA256);
  assert.equal(builtWorksheet.links.length, 2);

  // Live rebuilt worksheet keeps identical immutable historical pins while allowing live docs/ and scripts/ refreshes.
  const immutablePins = new Set([
    "examples/settlement-006/registry-check-2026-12-02.json",
    "docs/registry-check-2026-12-02.md",
    "docs/registry-check-2026-10-08.md",
    "examples/settlement-005/catalog-freshness-audit.json",
  ]);
  const committedWsObj = JSON.parse(committedWorksheet.toString("utf8"));
  for (let i = 0; i < committedWsObj.links.length; i += 1) {
    const committedPins = new Map(committedWsObj.links[i].receipt_pins.map((p) => [p.path, p.sha256]));
    const builtPins = new Map(builtWorksheet.links[i].receipt_pins.map((p) => [p.path, p.sha256]));
    for (const pinPath of immutablePins) {
      if (committedPins.has(pinPath)) {
        assert.equal(builtPins.get(pinPath), committedPins.get(pinPath), `pin mismatch for ${pinPath}`);
      }
    }
  }

  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(!committedContrib.toString("utf8").includes(hostPathNeedle));
  assert.ok(!committedWorksheet.toString("utf8").includes(hostPathNeedle));

  // Verify emit-settlement-006.mjs emit + --check round-trip in an isolated temp dir.
  const tempDir = mkdtempSync(join(tmpdir(), "anagen-s006-check-"));
  try {
    const tmpContrib = join(tempDir, "operations-contribution.json");
    const tmpWorksheet = join(tempDir, "owner-s3-worksheet.json");
    execFileSync(
      process.execPath,
      [
        join(root, "scripts", "emit-settlement-006.mjs"),
        "--scenario",
        DEFAULT_SCENARIO_PATH,
        "--out",
        tmpContrib,
        "--worksheet-out",
        tmpWorksheet,
      ],
      { cwd: root, encoding: "utf8" },
    );
    const checkOut = execFileSync(
      process.execPath,
      [
        join(root, "scripts", "emit-settlement-006.mjs"),
        "--check",
        "--scenario",
        DEFAULT_SCENARIO_PATH,
        "--out",
        tmpContrib,
        "--worksheet-out",
        tmpWorksheet,
      ],
      { cwd: root, encoding: "utf8" },
    );
    assert.match(checkOut, /^OK:/);
    assert.ok(checkOut.includes(EXPECTED_CONTRIBUTION_SHA256));
    assert.ok(checkOut.includes(sha256Bytes(rebuiltWorksheet)));
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }

  // Byte-exact Python canonical_json_bytes parity for all 3 settlement-006 emitted JSONs.
  const pyOut = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import pathlib, sys",
        "sys.path.insert(0, 'scripts')",
        "import settlement_006_contract as c",
        "for rel, canonize in [",
        "  ('examples/settlement-006/registry-check-2026-12-02.json', False),",
        "  ('examples/settlement-006/operations-contribution.json', True),",
        "  ('examples/settlement-006/owner-s3-worksheet.json', False),",
        "]:",
        "  obj, raw = c.load_strict_json(pathlib.Path(rel))",
        "  canon = c.canonical_json_bytes(c.canonicalize_contribution(obj) if canonize else obj)",
        "  assert raw == canon, f'canonical mismatch for {rel}'",
        "print('PARITY_OK')",
      ].join("\n"),
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(pyOut.trim(), "PARITY_OK");
});

test("vendored settlement_006_contract.py validates scenario, contribution, and S3 worksheet structurally and rejects rubber-stamped worksheets", () => {
  const scenOut = execFileSync(
    "python3",
    ["-B", DEFAULT_CONTRACT_PATH, "validate-scenario", DEFAULT_SCENARIO_PATH],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(scenOut.trim(), /^OK: .+scenario_id=settlement-006, schema=settlement-operations-scenario\/4/);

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
    /^OK: .+ \(repo=anagen, zone=medical-research, tasks=2, capabilities=0, longevity_links=2, dependencies=2\)$/,
  );

  // Omit --repo-root so historical S3 worksheet receipt_pins do not lock mutable live scripts/docs.
  const wsOut = execFileSync(
    "python3",
    ["-B", DEFAULT_CONTRACT_PATH, "validate-worksheet", DEFAULT_WORKSHEET_PATH],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(wsOut.trim(), /^OK: .+ \(repo=anagen, links=2, authorizing=False/);

  // Fail-closed anti-rubber-stamp checks via validate_owner_s3_worksheet (repo_root=None).
  const negOut = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import copy, pathlib, sys",
        "sys.path.insert(0, 'scripts')",
        "import settlement_006_contract as c",
        "ws, _ = c.load_strict_json(pathlib.Path('examples/settlement-006/owner-s3-worksheet.json'))",
        "assert c.validate_owner_s3_worksheet(ws, repo_root=None, raise_on_error=False) == []",
        "muts = [",
        "  lambda w: w.__setitem__('authorizing', True),",
        "  lambda w: w.__setitem__('human_adjudication_required', False),",
        "  lambda w: w.__setitem__('agent_self_sign_forbidden', False),",
        "  lambda w: w['links'][0].__setitem__('proposed_owner_decision', 'approved'),",
        "  lambda w: w['links'][0].__setitem__('reviewer_identity', 'agent'),",
        "  lambda w: w['links'][0].__setitem__('review_date_utc', '2026-12-02T00:00:00Z'),",
        "  lambda w: w['links'][0].__setitem__('full_text_checked', True),",
        "  lambda w: w['links'][0].__setitem__('current_evidence_tier', 'E4_human_or_lifespan'),",
        "  lambda w: w['links'][0]['receipt_pins'][0].__setitem__('sha256', 'not-a-sha256'),",
        "]",
        "for fn in muts:",
        "  bad = copy.deepcopy(ws)",
        "  fn(bad)",
        "  errs = c.validate_owner_s3_worksheet(bad, repo_root=None, raise_on_error=False)",
        "  assert len(errs) > 0, 'expected fail-closed rejection'",
        "print('NEG_OK')",
      ].join("\n"),
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.equal(negOut.trim(), "NEG_OK");
});

test("settlement-006 contribution, S3 worksheet, and docs preserve strict decoupling, 0 E4, and exploratory virtual-cell tool boundaries", () => {
  const scenario = JSON.parse(readFileSync(DEFAULT_SCENARIO_PATH, "utf8"));
  const retiredRepos = new Set(scenario.retired_repos.map((r) => r.repo));
  const obj = JSON.parse(readFileSync(DEFAULT_OUT_PATH, "utf8"));
  const ws = JSON.parse(readFileSync(DEFAULT_WORKSHEET_PATH, "utf8"));

  assert.equal(obj.schema, "operations-contribution/4");
  assert.equal(obj.scenario_id, "settlement-006");
  assert.equal(obj.scenario_sha256, EXPECTED_SCENARIO_SHA256);
  assert.equal(obj.repo, "anagen");
  assert.equal(obj.zone_id, "medical-research");
  assert.deepEqual(obj.capabilities, []);
  assert.equal(obj.tasks.length, 2);
  for (const task of obj.tasks) {
    assert.deepEqual(task.site_ids, [...CREWED_RESEARCH_SITES]);
  }

  assert.equal(obj.longevity_links.length, 2);
  for (const link of obj.longevity_links) {
    assert.equal(link.evidence_level, "literature_evidence_only");
    assert.equal(link.owner_review_status, "pending");
    assert.notEqual(link.evidence_depth, "E4_human_or_lifespan");
  }

  const depRepos = obj.dependencies.map((dep) => dep.on_repo);
  assert.deepEqual(depRepos, ["habitat-resource-sandbox", "regen-workbench"]);
  assert.ok(!depRepos.includes("geroscience-compound-atlas"));
  for (const dep of depRepos) {
    assert.ok(!retiredRepos.has(dep));
  }

  assert.equal(ws.schema_version, "owner-s3-adjudication-worksheet/1");
  assert.equal(ws.authorizing, false);
  assert.equal(ws.human_adjudication_required, true);
  assert.equal(ws.agent_self_sign_forbidden, true);
  assert.equal(ws.source_contribution_sha256, EXPECTED_CONTRIBUTION_SHA256);
  assert.equal(ws.source_contribution_bytes, EXPECTED_CONTRIBUTION_BYTES);
  assert.equal(ws.links.length, 2);
  const pinnedPaths = new Set(ws.links.flatMap((l) => l.receipt_pins.map((p) => p.path)));
  for (const requiredPin of [
    "examples/settlement-006/registry-check-2026-12-02.json",
    "examples/settlement-005/catalog-freshness-audit.json",
    "scripts/audit-catalog-freshness.mjs",
    "scripts/source-staleness.mjs",
    "docs/data/vdphl01.json",
  ]) {
    assert.ok(pinnedPaths.has(requiredPin), `worksheet missing receipt pin ${requiredPin}`);
  }

  const doc = readFileSync(join(root, "docs", "settlement-006.md"), "utf8");
  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(!doc.includes(hostPathNeedle));
  for (const token of [
    EXPECTED_SCENARIO_SHA256,
    EXPECTED_CONTRACT_SHA256,
    EXPECTED_REGISTRY_SHA256,
    EXPECTED_CONTRIBUTION_SHA256,
    EXPECTED_WORKSHEET_SHA256,
    "CellGemma",
    "Arc State ST/SE",
    "Arc Stack",
    "Tahoe-x1",
    "LUNA",
    "C2S-Scale",
    "in_silico",
    "2027-01-01",
    "Not medical or dental advice",
  ]) {
    assert.ok(doc.includes(token), `docs/settlement-006.md missing ${token}`);
  }
});

test("settlement-006 emitter CLI parser accepts flags and rejects malformed arguments", () => {
  const parsed = parseCliArgs([
    "--scenario=examples/settlement-006/scenario.json",
    "--worksheet-out=examples/settlement-006/owner-s3-worksheet.json",
    "--check",
  ]);
  assert.equal(parsed.checkOnly, true);
  assert.ok(parsed.scenarioPath.endsWith("examples/settlement-006/scenario.json"));
  assert.ok(parsed.worksheetPath.endsWith("examples/settlement-006/owner-s3-worksheet.json"));
  assert.throws(() => parseCliArgs(["--unknown"]), /unknown argument/);
  assert.throws(() => parseCliArgs(["--scenario"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--worksheet-out"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--out", "--check"]), /requires a path argument/);
});
