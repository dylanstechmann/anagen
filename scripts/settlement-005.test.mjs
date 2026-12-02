import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import {
  CREWED_RESEARCH_SITES,
  DEFAULT_CONTRACT_PATH,
  DEFAULT_OUT_PATH,
  DEFAULT_SCENARIO_PATH,
  buildAnagenContribution,
  canonicalJsonBytes,
  parseCliArgs,
  sha256Bytes,
  sha256File,
} from "./emit-settlement-005.mjs";

const root = process.cwd();

const EXPECTED_SCENARIO_BYTES = 15581;
const EXPECTED_SCENARIO_SHA256 =
  "0be359efe13d7fd471f9e825d8a384507638dda0080895e984ff94ad61611217";

const EXPECTED_CONTRACT_BYTES = 66976;
const EXPECTED_CONTRACT_SHA256 =
  "e7835fac2ac0c7d4af753f0c92c229546ca0ee2c5e6a015a1b4ac8db3dfd5607";

const EXPECTED_AUDIT_SHA256 =
  "da80d83237f5d88d8fc304c78635e4ed7334cd2466aea612afd6114f6e8e60b5";

const EXPECTED_CONTRIBUTION_BYTES = 9127;
const EXPECTED_CONTRIBUTION_SHA256 =
  "fa5313c7d9495e648badc8d0a0f02fd381b66c7ebe42f666c0983cac2e1c3b5b";

test("vendored settlement-005 scenario.json matches exact byte length and SHA-256 pin", () => {
  const raw = readFileSync(DEFAULT_SCENARIO_PATH);
  assert.equal(raw.length, EXPECTED_SCENARIO_BYTES);
  assert.equal(sha256Bytes(raw), EXPECTED_SCENARIO_SHA256);
});

test("vendored settlement_005_contract.py matches exact byte length and SHA-256 pin", () => {
  const raw = readFileSync(DEFAULT_CONTRACT_PATH);
  assert.equal(raw.length, EXPECTED_CONTRACT_BYTES);
  assert.equal(sha256Bytes(raw), EXPECTED_CONTRACT_SHA256);
});

test("re-emitted settlement-005 operations-contribution.json matches committed bytes and SHA-256 pin", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const rebuilt = canonicalJsonBytes(buildAnagenContribution(DEFAULT_SCENARIO_PATH));

  assert.equal(committed.length, EXPECTED_CONTRIBUTION_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_CONTRIBUTION_SHA256);
  assert.ok(rebuilt.equals(committed), "re-emitted bytes drifted from committed artifact");
  assert.equal(sha256File(DEFAULT_OUT_PATH), EXPECTED_CONTRIBUTION_SHA256);
  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(
    !committed.toString("utf8").includes(hostPathNeedle),
    "committed contribution must not contain host workspace paths",
  );

  const checkOut = execFileSync(
    process.execPath,
    [
      join(root, "scripts", "emit-settlement-005.mjs"),
      "--check",
      "--scenario",
      DEFAULT_SCENARIO_PATH,
      "--out",
      DEFAULT_OUT_PATH,
    ],
    { cwd: root, encoding: "utf8" },
  );
  assert.match(checkOut, /^OK:/);
  assert.ok(checkOut.includes(EXPECTED_CONTRIBUTION_SHA256));
});

test("emitted settlement-005 JSON has byte-exact parity with Python canonical_json_bytes", () => {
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
        "obj, _ = c.load_strict_json(pathlib.Path('examples/settlement-005/operations-contribution.json'))",
        "sys.stdout.buffer.write(c.canonical_json_bytes(c.canonicalize_contribution(obj)))",
      ].join("; "),
    ],
    { cwd: root },
  );
  assert.ok(committed.equals(pyBytes), "ESM canonical JSON must match Python canonical_json_bytes");
});

test("vendored settlement_005_contract.py validates operations-contribution.json with repo-root check", () => {
  const stdout = execFileSync(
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
    stdout.trim(),
    /^OK: .+ \(repo=anagen, zone=medical-research, tasks=2, capabilities=0, longevity_links=2, dependencies=2\)$/,
  );
});

test("settlement-005 contribution preserves anagen scope, hallmarks, owner_review_status, and strict decoupling", () => {
  const scenario = JSON.parse(readFileSync(DEFAULT_SCENARIO_PATH, "utf8"));
  const retiredRepos = new Set(scenario.retired_repos.map((r) => r.repo));
  const obj = JSON.parse(readFileSync(DEFAULT_OUT_PATH, "utf8"));

  assert.equal(obj.schema, "operations-contribution/3");
  assert.equal(obj.scenario_id, "settlement-005");
  assert.equal(obj.scenario_sha256, EXPECTED_SCENARIO_SHA256);
  assert.equal(obj.repo, "anagen");
  assert.equal(obj.zone_id, "medical-research");
  assert.deepEqual(obj.capabilities, []);

  assert.equal(obj.tasks.length, 2);
  for (const task of obj.tasks) {
    assert.ok(task.task_id.startsWith("anagen:"));
    assert.equal(task.zone_id, "medical-research");
    assert.deepEqual(task.site_ids, [...CREWED_RESEARCH_SITES]);
    assert.deepEqual(task.required_skills, ["data_review_evidence"]);
    assert.equal(task.hours_per_week, "1");
    assert.equal(task.status, "evidence_only");
    assert.deepEqual(task.longevity_hallmarks, [
      "altered_intercellular_communication",
      "stem_cell_exhaustion",
    ]);
  }
  assert.deepEqual(
    obj.tasks.map((task) => [task.safety_class, task.source_ref]),
    [
      ["S0_software_only", "scripts/audit-catalog-freshness.mjs"],
      ["S3_crew_judgement_only", "docs/registry-check-2026-10-08.md"],
    ],
  );

  assert.equal(obj.longevity_links.length, 2);
  for (const link of obj.longevity_links) {
    assert.ok(link.link_id.startsWith("anagen:"));
    assert.equal(link.evidence_level, "literature_evidence_only");
    assert.equal(link.owner_review_status, "pending");
    assert.match(link.description, /not medical or dental advice/i);
  }
  const byHallmark = new Map(obj.longevity_links.map((link) => [link.hallmarks[0], link]));
  assert.deepEqual(
    {
      approach: byHallmark.get("stem_cell_exhaustion")?.approach,
      evidence_depth: byHallmark.get("stem_cell_exhaustion")?.evidence_depth,
      owner_review_status: byHallmark.get("stem_cell_exhaustion")?.owner_review_status,
      source_ref: byHallmark.get("stem_cell_exhaustion")?.source_ref,
    },
    {
      approach: "cell_replacement",
      evidence_depth: "E3_in_vivo_model",
      owner_review_status: "pending",
      source_ref: "docs/registry-check-2026-10-08.md",
    },
  );
  assert.deepEqual(
    {
      approach: byHallmark.get("altered_intercellular_communication")?.approach,
      evidence_depth: byHallmark.get("altered_intercellular_communication")?.evidence_depth,
      owner_review_status: byHallmark.get("altered_intercellular_communication")?.owner_review_status,
      source_ref: byHallmark.get("altered_intercellular_communication")?.source_ref,
    },
    {
      approach: "tissue_engineering",
      evidence_depth: "E2_target_engagement",
      owner_review_status: "pending",
      source_ref: "docs/data/vdphl01.json",
    },
  );

  const depRepos = obj.dependencies.map((dep) => dep.on_repo);
  assert.deepEqual(depRepos, ["habitat-resource-sandbox", "regen-workbench"]);
  assert.ok(
    !depRepos.includes("geroscience-compound-atlas"),
    "anagen must stay strictly decoupled from geroscience-compound-atlas",
  );
  for (const dep of depRepos) {
    assert.ok(!retiredRepos.has(dep), `dependency ${dep} must not reference a retired repo`);
  }

  const doc = readFileSync(join(root, "docs", "settlement-005.md"), "utf8");
  assert.ok(doc.includes(EXPECTED_SCENARIO_SHA256));
  assert.ok(doc.includes(EXPECTED_CONTRACT_SHA256));
  assert.ok(doc.includes(EXPECTED_AUDIT_SHA256));
  assert.ok(doc.includes(EXPECTED_CONTRIBUTION_SHA256));
  assert.match(doc, /Not medical or dental advice/);
  const hostPathNeedle = ["", "workspace", ""].join("/");
  assert.ok(
    !doc.includes(hostPathNeedle),
    "docs/settlement-005.md must not contain host workspace paths",
  );
});

test("settlement-005 emitter CLI parser accepts flags and rejects malformed arguments", () => {
  const parsed = parseCliArgs(["--scenario=examples/settlement-005/scenario.json", "--check"]);
  assert.equal(parsed.checkOnly, true);
  assert.ok(parsed.scenarioPath.endsWith("examples/settlement-005/scenario.json"));
  assert.throws(() => parseCliArgs(["--unknown"]), /unknown argument/);
  assert.throws(() => parseCliArgs(["--scenario"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--out", "--check"]), /requires a path argument/);
});
