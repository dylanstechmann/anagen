#!/usr/bin/env node
/**
 * Pure-ESM deterministic emitter for anagen's settlement-005 operations &
 * longevity contribution (schema: operations-contribution/3).
 *
 * AI-assisted personal hobby and learning project. Research map of
 * hair-follicle and tooth mini-organ regeneration only; not medical or dental
 * advice and not a treatment stack.
 */

import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const DEFAULT_SCENARIO_PATH = join(REPO_ROOT, "examples", "settlement-005", "scenario.json");
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-005",
  "operations-contribution.json",
);
export const DEFAULT_CONTRACT_PATH = join(REPO_ROOT, "scripts", "settlement_005_contract.py");
export const DEFAULT_AUDIT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-005",
  "catalog-freshness-audit.json",
);

export const SCENARIO_SCHEMA = "settlement-operations-scenario/3";
export const CONTRIBUTION_SCHEMA = "operations-contribution/3";
export const SCENARIO_ID = "settlement-005";
export const REPO_NAME = "anagen";
export const ZONE_ID = "medical-research";

export const CREWED_RESEARCH_SITES = Object.freeze([
  "deep-space-ship",
  "earth-subsurface",
  "earth-underwater",
  "mars-subsurface",
  "moon-subsurface",
  "orbital-station",
  "sky-island",
]);

function compareCodePoints(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortObjectKeys(value) {
  if (Array.isArray(value)) {
    return value.map(sortObjectKeys);
  }
  if (value !== null && typeof value === "object") {
    const sorted = {};
    for (const key of Object.keys(value).sort(compareCodePoints)) {
      sorted[key] = sortObjectKeys(value[key]);
    }
    return sorted;
  }
  return value;
}

export function canonicalJson(value) {
  return `${JSON.stringify(sortObjectKeys(value), null, 2)}\n`;
}

export function canonicalJsonBytes(value) {
  return Buffer.from(canonicalJson(value), "utf8");
}

export function sha256Bytes(data) {
  return createHash("sha256").update(data).digest("hex");
}

export function sha256File(filePath) {
  return sha256Bytes(readFileSync(filePath));
}

function sortRecords(records, sortKey, listFields) {
  const out = (records ?? []).map((item) => {
    const copy = { ...item };
    for (const field of listFields) {
      if (Array.isArray(copy[field])) {
        copy[field] = [...copy[field]].sort(compareCodePoints);
      }
    }
    return copy;
  });
  out.sort((a, b) => compareCodePoints(String(a[sortKey] ?? ""), String(b[sortKey] ?? "")));
  return out;
}

export function canonicalizeContribution(obj) {
  const dependencies = (obj.dependencies ?? [])
    .map((dep) => ({ ...dep }))
    .sort((a, b) => {
      const repoCmp = compareCodePoints(String(a.on_repo ?? ""), String(b.on_repo ?? ""));
      return repoCmp !== 0
        ? repoCmp
        : compareCodePoints(String(a.reason ?? ""), String(b.reason ?? ""));
    });
  return {
    ...obj,
    tasks: sortRecords(obj.tasks, "task_id", [
      "site_ids",
      "required_skills",
      "longevity_hallmarks",
    ]),
    capabilities: sortRecords(obj.capabilities, "capability_id", ["skills", "site_ids"]),
    longevity_links: sortRecords(obj.longevity_links, "link_id", ["hallmarks"]),
    gates: [...(obj.gates ?? [])],
    dependencies,
  };
}

function assertSafeOutputPath(targetPath) {
  let current = resolve(targetPath);
  while (true) {
    if (existsSync(current) && lstatSync(current).isSymbolicLink()) {
      throw new Error(`refusing to write through symlink path: ${targetPath}`);
    }
    const parent = dirname(current);
    if (parent === current) break;
    current = parent;
  }
}

export function buildAnagenContribution(scenarioPath = DEFAULT_SCENARIO_PATH) {
  const scenarioRaw = readFileSync(scenarioPath);
  const scenario = JSON.parse(scenarioRaw.toString("utf8"));
  if (!scenario || typeof scenario !== "object" || Array.isArray(scenario)) {
    throw new Error(`invalid scenario root in ${scenarioPath}`);
  }
  if (scenario.schema !== SCENARIO_SCHEMA || scenario.scenario_id !== SCENARIO_ID) {
    throw new Error(
      `expected ${SCENARIO_SCHEMA} (${SCENARIO_ID}) at ${scenarioPath}, got ${scenario.schema} (${scenario.scenario_id})`,
    );
  }
  const scenarioSha256 = sha256Bytes(scenarioRaw);

  const contribution = {
    schema: CONTRIBUTION_SCHEMA,
    scenario_id: scenario.scenario_id,
    scenario_sha256: scenarioSha256,
    repo: REPO_NAME,
    zone_id: ZONE_ID,
    generated_by:
      "node scripts/emit-settlement-005.mjs --scenario examples/settlement-005/scenario.json --out examples/settlement-005/operations-contribution.json",
    disclaimer:
      "AI-assisted personal hobby and learning operations and longevity contribution for anagen (settlement-005, zone medical-research, 14-repo active portfolio). Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a supplement or treatment stack, with no fabricated trial phases, enrollments, durability, or regulatory approvals, and strictly decoupled from geroscience-compound-atlas hypothesis cards. All weekly task hours are synthetic and illustrative, capabilities remains empty ([]), and longevity links remain strictly literature_evidence_only with structured evidence_depth grades (E3_in_vivo_model and E2_target_engagement) and owner_review_status set to pending because static atlas records carry agent-opened stamps, unlinked rows, and an approaching 2027-01-01 review-age staleness boundary on docs/data/vdphl01.json. BG-001..015 remain UNRESOLVED, sustainability remains not_assessed, physical_flight_ready remains false, and habitability_assessed remains false. No flight, clinical, dental, wet-lab protocol, therapeutic, habitation, life-support, agronomic, fabrication, or construction readiness is claimed.",
    tasks: [
      {
        task_id: "anagen:automated-trial-schema-and-atlas-provenance-check",
        title: "Automated trial-record schema, review-age, and static atlas provenance check",
        zone_id: ZONE_ID,
        site_ids: [...CREWED_RESEARCH_SITES],
        required_skills: ["data_review_evidence"],
        safety_class: "S0_software_only",
        hours_per_week: "1",
        status: "evidence_only",
        source_ref: "scripts/audit-catalog-freshness.mjs",
        longevity_hallmarks: ["stem_cell_exhaustion", "altered_intercellular_communication"],
      },
      {
        task_id: "anagen:human-registry-and-reconstitution-curation-review",
        title:
          "Human clinical-trial registry and mini-organ reconstitution-frontier curation review",
        zone_id: ZONE_ID,
        site_ids: [...CREWED_RESEARCH_SITES],
        required_skills: ["data_review_evidence"],
        safety_class: "S3_crew_judgement_only",
        hours_per_week: "1",
        status: "evidence_only",
        source_ref: "docs/registry-check-2026-10-08.md",
        longevity_hallmarks: ["stem_cell_exhaustion", "altered_intercellular_communication"],
      },
    ],
    capabilities: [],
    longevity_links: [
      {
        link_id: "anagen:mini-organ-regeneration-stem-cell-exhaustion",
        hallmarks: ["stem_cell_exhaustion"],
        approach: "cell_replacement",
        evidence_level: "literature_evidence_only",
        evidence_depth: "E3_in_vivo_model",
        owner_review_status: "pending",
        description:
          "Literature and clinical-registry map of hair-follicle and tooth mini-organ regeneration and epithelial-mesenchymal germ reconstitution (cataloging preclinical rodent cycling follicle and tooth germ studies alongside ClinicalTrials.gov registry-checked human rescue programs without inventing trial phases, enrollments, durability, or regulatory approvals; owner review remains pending because static atlas records carry agent-opened stamps and unlinked pipeline rows). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/registry-check-2026-10-08.md",
      },
      {
        link_id: "anagen:follicular-niche-signaling-intercellular-communication",
        hallmarks: ["altered_intercellular_communication"],
        approach: "tissue_engineering",
        evidence_level: "literature_evidence_only",
        evidence_depth: "E2_target_engagement",
        owner_review_status: "pending",
        description:
          "Literature and structured trial-record map of epithelial-mesenchymal niche signaling and anti-androgen, Wnt, JAK-STAT, metabolic, and vasodilatory hair-follicle pathway trials cataloged in the static atlas (anchored by the schema-backed VDPHL01 sponsor-reported topline record alongside registry-checked clascoterone and pathway references, preserving primary vs. secondary endpoints, unverified status boundaries, and the 2027-01-01 review-age staleness boundary; owner review remains pending). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/data/vdphl01.json",
      },
    ],
    longevity_note:
      "Literature-evidence-only map under the López-Otín et al. (2023) hallmarks framework covering two hallmarks supported by anagen's static hair-follicle and tooth regeneration atlas: stem_cell_exhaustion (cell_replacement, E3_in_vivo_model, owner_review_status=pending) and altered_intercellular_communication (tissue_engineering, E2_target_engagement, owner_review_status=pending). Both links stay pending owner review because docs/registry-check-2026-10-08.md and the 2026-11-12 opened-source atlas stamps are agent-run checks awaiting personal review, unlinked pipeline rows remain explicitly unverified, and docs/data/vdphl01.json reaches its 90-day staleness boundary on 2027-01-01. All entries remain strictly descriptive research maps—not medical or dental advice, not a treatment stack, and strictly decoupled from geroscience-compound-atlas hypothesis cards. Other aging hallmarks are intentionally omitted where anagen has no dedicated structured evidence files.",
    gates: [
      "AI-assisted personal hobby and learning project (agent-run settlement-005 emission; owner review pending); all weekly task hours are synthetic illustrative assumptions for operations bookkeeping only.",
      "Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a clinical protocol, clinic directory, or treatment stack; no trial phase, enrollment, durability, or regulatory approval is fabricated or upgraded.",
      "Static GitHub Pages reader (docs/index.html, docs/atlas.js, docs/data/*) and core 'as of August 2026' atlas framing remain untouched; offline provenance and freshness audit (scripts/audit-catalog-freshness.mjs -> examples/settlement-005/catalog-freshness-audit.json) checks all 51 section-unique opened HTTPS URLs across baldScope (20) and regenScope (31) (48 distinct URLs across both sections) with zero network calls and flags docs/data/vdphl01.json as FRESH (60 days old as of 2026-12-02) approaching its 90-day 2027-01-01 staleness boundary (STALE starting 2027-01-02).",
      "Strictly decoupled from geroscience-compound-atlas hypothesis cards per repository guardrails; zero dependencies on geroscience-compound-atlas or any retired settlement-004 repository.",
      "anagen contributes capabilities=[] and relies on external software_agent or crew capacity (S0_software_only) and human crew authority (S3_crew_judgement_only) across the 7 crewed research sites; uncrewed satellite-platform and terrestrial farm field site earth-surface-rural-florida are excluded.",
      "BG-001..015 remain UNRESOLVED (human authority required; constructionBlocked=true, nonHabitable=true); sustainability remains not_assessed across all 9 settlement-005 sites; deep-space-ship enters comparative_transit_ledger bookkeeping only with physical_flight_ready=false and habitability_assessed=false.",
      "All longevity_links remain strictly literature_evidence_only (E3_in_vivo_model and E2_target_engagement) with owner_review_status='pending' and no clinical, dental, therapeutic, wet-lab protocol, habitation, life-support, or flight readiness claimed.",
    ],
    dependencies: [
      {
        on_repo: "habitat-resource-sandbox",
        reason:
          "Provides the canonical settlement-operations-scenario/3 9-site and 14-active-repo contract (examples/settlement-005/scenario.json), vendored validator (scripts/settlement_005_contract.py), and crew performer capacities required for S3_crew_judgement_only clinical-registry and reconstitution-frontier curation review across the 7 crewed research sites.",
      },
      {
        on_repo: "regen-workbench",
        reason:
          "Provides the medical-research zone S0_software_only evidence-desk software-agent capacity for automated schema, provenance, and freshness audits and the shared read-only literature desk context cited in the 2026-11-12 static atlas regeneration review stamps (link-only; no clinical claims imported).",
      },
    ],
  };

  return canonicalizeContribution(contribution);
}

export function emitAnagenContribution({
  scenarioPath = DEFAULT_SCENARIO_PATH,
  outPath = DEFAULT_OUT_PATH,
} = {}) {
  const contribution = buildAnagenContribution(scenarioPath);
  const payload = canonicalJsonBytes(contribution);
  assertSafeOutputPath(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, payload);
  return {
    outPath,
    bytes: payload.length,
    sha256: sha256Bytes(payload),
    contribution,
  };
}

export function parseCliArgs(argv) {
  let scenarioPath = DEFAULT_SCENARIO_PATH;
  let outPath = DEFAULT_OUT_PATH;
  let checkOnly = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      checkOnly = true;
    } else if (arg === "--scenario") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--scenario requires a path argument");
      }
      scenarioPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--scenario=")) {
      scenarioPath = resolve(arg.slice("--scenario=".length));
    } else if (arg === "--out") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--out requires a path argument");
      }
      outPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--out=")) {
      outPath = resolve(arg.slice("--out=".length));
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  return { scenarioPath, outPath, checkOnly };
}

function main(argv = process.argv.slice(2)) {
  const { scenarioPath, outPath, checkOnly } = parseCliArgs(argv);
  if (checkOnly) {
    const rebuilt = canonicalJsonBytes(buildAnagenContribution(scenarioPath));
    const committed = readFileSync(outPath);
    if (!rebuilt.equals(committed)) {
      console.error(
        `DRIFT: ${outPath} differs from re-emitted bytes (committed=${sha256Bytes(committed)}, rebuilt=${sha256Bytes(rebuilt)})`,
      );
      process.exitCode = 2;
      return;
    }
    console.log(`OK: ${outPath} (${committed.length} bytes, sha256=${sha256Bytes(committed)})`);
    return;
  }

  const result = emitAnagenContribution({ scenarioPath, outPath });
  console.log(`Wrote ${result.outPath} (${result.bytes} bytes, sha256=${result.sha256})`);
}

function isMainModule() {
  if (!process.argv[1]) return false;
  try {
    return import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href;
  } catch {
    return import.meta.url === pathToFileURL(resolve(process.argv[1])).href;
  }
}

if (isMainModule()) {
  try {
    main();
  } catch (error) {
    console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
  }
}
