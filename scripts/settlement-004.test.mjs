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
} from "./emit-settlement-004.mjs";

const root = process.cwd();

const EXPECTED_SCENARIO_BYTES = 12094;
const EXPECTED_SCENARIO_SHA256 =
  "a6294aebab8d506ac3039c3cfb3256060952581cf8ce54d9908264246b12846b";

const EXPECTED_CONTRACT_BYTES = 47100;
const EXPECTED_CONTRACT_SHA256 =
  "79caca0e4e5c874382bf08ba822a8ce6b73cd934e2cd99ef1244705afa416a47";

const EXPECTED_CONTRIBUTION_BYTES = 7811;
const EXPECTED_CONTRIBUTION_SHA256 =
  "feedf2f83e5928c289a38483073a642e2f0f7fae42bf0f50755a47dcf6128908";

test("vendored settlement-004 scenario.json matches exact byte length and SHA-256 pin", () => {
  const raw = readFileSync(DEFAULT_SCENARIO_PATH);
  assert.equal(raw.length, EXPECTED_SCENARIO_BYTES);
  assert.equal(sha256Bytes(raw), EXPECTED_SCENARIO_SHA256);
});

test("vendored settlement_004_contract.py matches exact byte length and SHA-256 pin", () => {
  const raw = readFileSync(DEFAULT_CONTRACT_PATH);
  assert.equal(raw.length, EXPECTED_CONTRACT_BYTES);
  assert.equal(sha256Bytes(raw), EXPECTED_CONTRACT_SHA256);
});

test("re-emitted operations-contribution.json matches committed bytes and SHA-256 pin", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const rebuilt = canonicalJsonBytes(buildAnagenContribution(DEFAULT_SCENARIO_PATH));

  assert.equal(committed.length, EXPECTED_CONTRIBUTION_BYTES);
  assert.equal(sha256Bytes(committed), EXPECTED_CONTRIBUTION_SHA256);
  assert.ok(rebuilt.equals(committed), "re-emitted bytes drifted from committed artifact");
  assert.equal(sha256File(DEFAULT_OUT_PATH), EXPECTED_CONTRIBUTION_SHA256);

  const checkOut = execFileSync(
    process.execPath,
    [
      join(root, "scripts", "emit-settlement-004.mjs"),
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

test("emitted JSON has byte-exact parity with Python canonical_json_bytes", () => {
  const committed = readFileSync(DEFAULT_OUT_PATH);
  const pyBytes = execFileSync(
    "python3",
    [
      "-B",
      "-c",
      [
        "import pathlib, sys",
        "sys.path.insert(0, 'scripts')",
        "import settlement_004_contract as c",
        "obj, _ = c.load_strict_json(pathlib.Path('examples/settlement-004/operations-contribution.json'))",
        "sys.stdout.buffer.write(c.canonical_json_bytes(c.canonicalize_contribution(obj)))",
      ].join("; "),
    ],
    { cwd: root },
  );
  assert.ok(committed.equals(pyBytes), "ESM canonical JSON must match Python canonical_json_bytes");
});

test("vendored settlement_004_contract.py validates operations-contribution.json with repo-root check", () => {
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
    /^OK: .+ \(repo=anagen, zone=medical-research, tasks=2, capabilities=0, longevity_links=2\)$/,
  );
});

test("contribution preserves anagen scope, hallmarks, evidence_depth, and decoupling guardrails", () => {
  const obj = JSON.parse(readFileSync(DEFAULT_OUT_PATH, "utf8"));
  assert.equal(obj.schema, "operations-contribution/2");
  assert.equal(obj.scenario_id, "settlement-004");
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
    assert.deepEqual(task.longevity_hallmarks, [
      "altered_intercellular_communication",
      "stem_cell_exhaustion",
    ]);
  }
  assert.deepEqual(
    obj.tasks.map((task) => [task.safety_class, task.source_ref]),
    [
      ["S0_software_only", "docs/data/trial-record.schema.json"],
      ["S3_crew_judgement_only", "docs/registry-check-2026-10-08.md"],
    ],
  );

  assert.equal(obj.longevity_links.length, 2);
  for (const link of obj.longevity_links) {
    assert.ok(link.link_id.startsWith("anagen:"));
    assert.equal(link.evidence_level, "literature_evidence_only");
    assert.match(link.description, /not medical or dental advice/i);
  }
  const byHallmark = new Map(obj.longevity_links.map((link) => [link.hallmarks[0], link]));
  assert.deepEqual(
    {
      approach: byHallmark.get("stem_cell_exhaustion")?.approach,
      evidence_depth: byHallmark.get("stem_cell_exhaustion")?.evidence_depth,
      source_ref: byHallmark.get("stem_cell_exhaustion")?.source_ref,
    },
    {
      approach: "cell_replacement",
      evidence_depth: "E3_in_vivo_model",
      source_ref: "docs/registry-check-2026-10-08.md",
    },
  );
  assert.deepEqual(
    {
      approach: byHallmark.get("altered_intercellular_communication")?.approach,
      evidence_depth: byHallmark.get("altered_intercellular_communication")?.evidence_depth,
      source_ref: byHallmark.get("altered_intercellular_communication")?.source_ref,
    },
    {
      approach: "tissue_engineering",
      evidence_depth: "E2_target_engagement",
      source_ref: "docs/data/vdphl01.json",
    },
  );

  assert.ok(
    !obj.dependencies.some((dep) => dep.on_repo === "geroscience-compound-atlas"),
    "anagen must stay decoupled from geroscience-compound-atlas",
  );

  const doc = readFileSync(join(root, "docs", "settlement-004.md"), "utf8");
  assert.ok(doc.includes(EXPECTED_SCENARIO_SHA256));
  assert.ok(doc.includes(EXPECTED_CONTRACT_SHA256));
  assert.ok(doc.includes(EXPECTED_CONTRIBUTION_SHA256));
  assert.match(doc, /Not medical or dental advice/);
});

test("emitter CLI parser accepts flags and rejects malformed arguments", () => {
  const parsed = parseCliArgs(["--scenario=examples/settlement-004/scenario.json", "--check"]);
  assert.equal(parsed.checkOnly, true);
  assert.ok(parsed.scenarioPath.endsWith("examples/settlement-004/scenario.json"));
  assert.throws(() => parseCliArgs(["--unknown"]), /unknown argument/);
  assert.throws(() => parseCliArgs(["--scenario"]), /requires a path argument/);
  assert.throws(() => parseCliArgs(["--out", "--check"]), /requires a path argument/);
});
