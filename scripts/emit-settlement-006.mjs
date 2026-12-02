#!/usr/bin/env node
/**
 * Pure-ESM deterministic emitter for anagen's settlement-006 operations &
 * longevity contribution (schema: operations-contribution/4) and non-authorizing
 * Owner-S3 adjudication worksheet (schema: owner-s3-adjudication-worksheet/1).
 *
 * AI-assisted personal hobby and learning project. Research map of
 * hair-follicle and tooth mini-organ regeneration only; not medical or dental
 * advice and not a treatment stack. Strictly decoupled from
 * geroscience-compound-atlas.
 */

import { createHash } from "node:crypto";
import { existsSync, lstatSync, mkdirSync, readFileSync, realpathSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const DEFAULT_SCENARIO_PATH = join(REPO_ROOT, "examples", "settlement-006", "scenario.json");
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-006",
  "operations-contribution.json",
);
export const DEFAULT_WORKSHEET_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-006",
  "owner-s3-worksheet.json",
);
export const DEFAULT_REGISTRY_CHECK_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-006",
  "registry-check-2026-12-02.json",
);
export const DEFAULT_CONTRACT_PATH = join(REPO_ROOT, "scripts", "settlement_006_contract.py");

export const SCENARIO_SCHEMA = "settlement-operations-scenario/4";
export const CONTRIBUTION_SCHEMA = "operations-contribution/4";
export const WORKSHEET_SCHEMA = "owner-s3-adjudication-worksheet/1";
export const SCENARIO_ID = "settlement-006";
export const REPO_NAME = "anagen";
export const ZONE_ID = "medical-research";
export const GENERATED_BY =
  "node scripts/emit-settlement-006.mjs --scenario examples/settlement-006/scenario.json --out examples/settlement-006/operations-contribution.json --worksheet-out examples/settlement-006/owner-s3-worksheet.json";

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

function pinFile(repoRoot, relPath, note) {
  const fullPath = join(repoRoot, relPath);
  const raw = readFileSync(fullPath);
  const pin = {
    bytes: raw.length,
    path: relPath,
    sha256: sha256Bytes(raw),
  };
  if (note) pin.note = note;
  return pin;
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
    generated_by: GENERATED_BY,
    disclaimer:
      "AI-assisted personal hobby and learning operations, live registry-check, and owner-S3 adjudication contribution for anagen (settlement-006, zone medical-research, 14-repo active portfolio, primary tie-break policy prefer_non_humanoid_stationary_first). Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a supplement or treatment stack, with no fabricated trial phases, enrollments, durability, or regulatory approvals, and strictly decoupled from geroscience-compound-atlas hypothesis cards. Static GitHub Pages files (docs/index.html, docs/atlas.js, docs/data/vdphl01.json) and 'August 2026' framing remain untouched. All weekly task hours are synthetic and illustrative, capabilities remains empty ([]), and longevity links remain strictly literature_evidence_only (E3_in_vivo_model and E2_target_engagement; 0 E4) with owner_review_status set to pending and paired with non-authorizing examples/settlement-006/owner-s3-worksheet.json. BG-001..015 remain UNRESOLVED, sustainability remains not_assessed, physical_flight_ready remains false, and habitability_assessed remains false. No flight, clinical, dental, wet-lab protocol, therapeutic, habitation, life-support, agronomic, fabrication, or construction readiness is claimed.",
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
        source_ref: "docs/registry-check-2026-12-02.md",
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
          "Literature and clinical-registry map of hair-follicle and tooth mini-organ regeneration and epithelial-mesenchymal germ reconstitution (cataloging preclinical rodent cycling follicle and tooth germ studies alongside live 2026-12-02 ClinicalTrials.gov v2 registry checks for NCT05910450, NCT05914805, NCT06724614, and NCT06972264 recorded in examples/settlement-006/registry-check-2026-12-02.json and docs/registry-check-2026-12-02.md — all 4 HTTP 200, unchanged vs 2026-10-08, zero posted results — without inventing trial phases, enrollments, durability, or regulatory approvals; owner review remains pending via examples/settlement-006/owner-s3-worksheet.json). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/registry-check-2026-12-02.md",
      },
      {
        link_id: "anagen:follicular-niche-signaling-intercellular-communication",
        hallmarks: ["altered_intercellular_communication"],
        approach: "tissue_engineering",
        evidence_level: "literature_evidence_only",
        evidence_depth: "E2_target_engagement",
        owner_review_status: "pending",
        description:
          "Literature and structured trial-record map of epithelial-mesenchymal niche signaling and anti-androgen, Wnt, JAK-STAT, metabolic, and vasodilatory hair-follicle pathway trials cataloged in the untouched static atlas (anchored by schema-backed docs/data/vdphl01.json alongside the live 2026-12-02 ClinicalTrials.gov v2 check and exact 30-day countdown to the 2027-01-01 90-day staleness boundary; owner review remains pending via examples/settlement-006/owner-s3-worksheet.json). Strictly an evidence map; not medical or dental advice and not a treatment stack.",
        source_ref: "docs/data/vdphl01.json",
      },
    ],
    longevity_note:
      "Literature-evidence-only map under the López-Otín et al. (2023) hallmarks framework covering two hallmarks supported by anagen's untouched static hair-follicle and tooth regeneration atlas: stem_cell_exhaustion (cell_replacement, E3_in_vivo_model, owner_review_status=pending) and altered_intercellular_communication (tissue_engineering, E2_target_engagement, owner_review_status=pending; 0 E4). Both pending empirical links are covered by non-authorizing examples/settlement-006/owner-s3-worksheet.json pinning live 2026-12-02 ClinicalTrials.gov v2 snapshots (examples/settlement-006/registry-check-2026-12-02.json), docs/registry-check-2026-12-02.md, and offline catalog freshness audits, with docs/data/vdphl01.json 30 days from its 2027-01-01 90-day staleness boundary. Exploratory Research Desk virtual-cell tools documented in docs/settlement-006.md (CellGemma, Arc State ST/SE, Arc Stack, Tahoe-x1, LUNA, C2S-Scale) stay strictly in_silico and separate from clinical hair-regrowth evidence. Strictly decoupled from geroscience-compound-atlas.",
    gates: [
      "AI-assisted personal hobby and learning project (agent-run settlement-006 emission; owner S3 review pending via non-authorizing examples/settlement-006/owner-s3-worksheet.json with authorizing=false, human_adjudication_required=true, agent_self_sign_forbidden=true); all weekly task hours are synthetic illustrative assumptions for operations bookkeeping only.",
      "Research map of hair-follicle and tooth mini-organ regeneration only: NOT medical or dental advice and not a clinical protocol, clinic directory, or treatment stack; no trial phase, enrollment, durability, or regulatory approval is fabricated or upgraded.",
      "Static GitHub Pages reader (docs/index.html, docs/atlas.js, docs/data/vdphl01.json) and core 'August 2026' atlas framing remain untouched; live read-only 2026-12-02 ClinicalTrials.gov API v2 snapshot (examples/settlement-006/registry-check-2026-12-02.json and docs/registry-check-2026-12-02.md) confirms all 4 NCT IDs (NCT05910450, NCT05914805, NCT06724614, NCT06972264) returned HTTP 200 with zero changes vs 2026-10-08 and zero posted results, while docs/data/vdphl01.json stands exactly 30 days from its 2027-01-01 90-day staleness boundary (STALE starting 2027-01-02).",
      "Strictly decoupled from geroscience-compound-atlas hypothesis cards per repository guardrails; zero dependencies on geroscience-compound-atlas or any retired settlement-004 repository.",
      "anagen contributes capabilities=[] and relies on external software_agent or crew capacity (S0_software_only) and human crew authority (S3_crew_judgement_only) across the 7 crewed research sites; uncrewed satellite-platform and terrestrial farm field site earth-surface-rural-florida are excluded.",
      "BG-001..015 remain UNRESOLVED (human authority required; constructionBlocked=true, nonHabitable=true); sustainability remains not_assessed across all 9 settlement-006 sites; deep-space-ship enters comparative_transit_ledger bookkeeping only with physical_flight_ready=false and habitability_assessed=false.",
      "All longevity_links remain strictly literature_evidence_only (E3_in_vivo_model and E2_target_engagement; 0 E4) with owner_review_status='pending' and no clinical, dental, therapeutic, wet-lab protocol, habitation, life-support, or flight readiness claimed.",
    ],
    dependencies: [
      {
        on_repo: "habitat-resource-sandbox",
        reason:
          "Provides the canonical settlement-operations-scenario/4 9-site and 14-active-repo contract (examples/settlement-006/scenario.json, primary tie-break policy prefer_non_humanoid_stationary_first), vendored validator (scripts/settlement_006_contract.py), owner-s3-adjudication-worksheet/1 validation, and crew performer capacities required for S3_crew_judgement_only clinical-registry and reconstitution-frontier curation review across the 7 crewed research sites.",
      },
      {
        on_repo: "regen-workbench",
        reason:
          "Provides the medical-research zone S0_software_only evidence-desk software-agent capacity for automated schema, provenance, and freshness audits and the shared read-only Research Desk context (link-only; exploratory virtual-cell tools stay strictly in_silico and separate from clinical hair-regrowth evidence).",
      },
    ],
  };

  return canonicalizeContribution(contribution);
}

export function buildAnagenOwnerS3Worksheet({
  scenarioPath = DEFAULT_SCENARIO_PATH,
  repoRoot = REPO_ROOT,
  contribution = null,
  contributionBytes = null,
} = {}) {
  const scenarioRaw = readFileSync(scenarioPath);
  const scenario = JSON.parse(scenarioRaw.toString("utf8"));
  if (!scenario || typeof scenario !== "object" || Array.isArray(scenario)) {
    throw new Error(`invalid scenario root in ${scenarioPath}`);
  }
  if (scenario.schema !== SCENARIO_SCHEMA || scenario.scenario_id !== SCENARIO_ID) {
    throw new Error(`expected ${SCENARIO_SCHEMA} (${SCENARIO_ID}) at ${scenarioPath}`);
  }
  const scenarioSha256 = sha256Bytes(scenarioRaw);

  const builtContrib = contribution ?? buildAnagenContribution(scenarioPath);
  const contribRaw = contributionBytes ?? canonicalJsonBytes(builtContrib);
  const contribSha256 = sha256Bytes(contribRaw);

  const linkById = new Map(builtContrib.longevity_links.map((l) => [l.link_id, l]));
  const stemLink = linkById.get("anagen:mini-organ-regeneration-stem-cell-exhaustion");
  const nicheLink = linkById.get("anagen:follicular-niche-signaling-intercellular-communication");
  if (!stemLink || !nicheLink) {
    throw new Error("expected anagen's 2 pending longevity links in contribution");
  }

  const registryJsonPin = pinFile(
    repoRoot,
    "examples/settlement-006/registry-check-2026-12-02.json",
    "Live read-only ClinicalTrials.gov API v2 snapshot on 2026-12-02 (all 4 NCT IDs HTTP 200, unchanged vs 2026-10-08, exact 30-day countdown to 2027-01-01).",
  );
  const registryDoc20261202Pin = pinFile(
    repoRoot,
    "docs/registry-check-2026-12-02.md",
    "Human-readable 2026-12-02 ClinicalTrials.gov v2 registry-check report and 30-day staleness countdown.",
  );
  const registryDoc20261008Pin = pinFile(
    repoRoot,
    "docs/registry-check-2026-10-08.md",
    "Baseline 2026-10-08 ClinicalTrials.gov v2 registry check compared against the 2026-12-02 live snapshot.",
  );
  const freshnessAuditPin = pinFile(
    repoRoot,
    "examples/settlement-005/catalog-freshness-audit.json",
    "Offline provenance and review-age audit of docs/atlas.js (51 section-unique opened HTTPS URLs, 0 invalid, 0 geroscience coupling) and docs/data/vdphl01.json.",
  );
  const freshnessScriptPin = pinFile(
    repoRoot,
    "scripts/audit-catalog-freshness.mjs",
    "Offline catalog freshness and URL hygiene auditor using loadTrialRecords(targetDataDir).",
  );
  const stalenessScriptPin = pinFile(
    repoRoot,
    "scripts/source-staleness.mjs",
    "90-day trial-record review-age checker with parameterized loadTrialRecords(targetDataDir = dataDir).",
  );
  const vdphl01Pin = pinFile(
    repoRoot,
    "docs/data/vdphl01.json",
    "Untouched canonical VDPHL01 trial record (review.date 2026-10-03; 30 days until 2027-01-01 staleness boundary).",
  );
  const atlasJsPin = pinFile(
    repoRoot,
    "docs/atlas.js",
    "Untouched static GitHub Pages atlas (August 2026 framing; baldScope 20 + regenScope 31 opened HTTPS URLs).",
  );

  const worksheet = {
    schema_version: WORKSHEET_SCHEMA,
    scenario_id: SCENARIO_ID,
    scenario_sha256: scenarioSha256,
    repo: REPO_NAME,
    zone_id: ZONE_ID,
    authorizing: false,
    human_adjudication_required: true,
    agent_self_sign_forbidden: true,
    generated_by: GENERATED_BY,
    source_contribution_path: "examples/settlement-006/operations-contribution.json",
    source_contribution_sha256: contribSha256,
    source_contribution_bytes: contribRaw.length,
    disclaimer:
      "Non-authorizing owner-S3 adjudication worksheet for anagen (settlement-006). Prepared by an AI coding assistant to pin live 2026-12-02 ClinicalTrials.gov v2 snapshots, offline freshness audit receipts, and falsification criteria for human owner review. All human authority fields (proposed_owner_decision, reviewer_identity, review_date_utc, full_text_checked) remain blank/false. Agent self-signing is forbidden; zero E4_human_or_lifespan claims are made; static Pages files remain untouched; strictly decoupled from geroscience-compound-atlas; NOT medical or dental advice.",
    instructions: [
      "Review examples/settlement-006/registry-check-2026-12-02.json and docs/registry-check-2026-12-02.md alongside primary sponsor press releases and peer-reviewed publications before filling proposed_owner_decision, reviewer_identity, review_date_utc, or full_text_checked=true.",
      "Re-evaluate docs/data/vdphl01.json before its 2027-01-01 90-day staleness boundary (30 days remaining as of 2026-12-02; becomes STALE on 2027-01-02).",
      "Keep all exploratory virtual-cell Research Desk tools (CellGemma, Arc State ST/SE, Arc Stack, Tahoe-x1, LUNA, C2S-Scale) strictly separated from clinical hair-regrowth evidence, and preserve strict decoupling from geroscience-compound-atlas.",
    ],
    gates: [
      "authorizing=false, human_adjudication_required=true, agent_self_sign_forbidden=true (fail-closed anti-rubber-stamp header).",
      "Covers both pending empirical longevity_links in examples/settlement-006/operations-contribution.json (E3_in_vivo_model and E2_target_engagement; 0 E4_human_or_lifespan claims).",
      "Pins examples/settlement-006/registry-check-2026-12-02.json, docs/registry-check-2026-12-02.md, docs/registry-check-2026-10-08.md, examples/settlement-005/catalog-freshness-audit.json, scripts/audit-catalog-freshness.mjs, scripts/source-staleness.mjs, docs/data/vdphl01.json, and docs/atlas.js by exact repo-relative path, byte length, and SHA-256.",
      "Static GitHub Pages files (docs/index.html, docs/atlas.js, docs/data/vdphl01.json) and 'August 2026' framing remain untouched; zero coupling to geroscience-compound-atlas; BG-001..015 remain UNRESOLVED.",
    ],
    summary: {
      total_contribution_longevity_links: builtContrib.longevity_links.length,
      pending_empirical_links_in_worksheet: 2,
      e4_claimed_links: 0,
      vdphl01_days_until_staleness_boundary: 30,
      vdphl01_staleness_boundary_date: "2027-01-01",
      registry_studies_checked_2026_12_02: 4,
      registry_http_200_count: 4,
    },
    links: [
      {
        link_id: stemLink.link_id,
        repo: REPO_NAME,
        hallmarks: [...stemLink.hallmarks],
        approach: stemLink.approach,
        evidence_level: stemLink.evidence_level,
        current_evidence_tier: stemLink.evidence_depth,
        current_owner_review_status: "pending",
        proposed_owner_decision: null,
        reviewer_identity: null,
        review_date_utc: null,
        full_text_checked: false,
        description: stemLink.description,
        target_claim:
          "Preclinical rodent cycling hair-follicle and tooth-germ epithelial-mesenchymal reconstitution studies support an in-vivo mini-organ model tier (E3_in_vivo_model), while human clinical programs checked via ClinicalTrials.gov v2 on 2026-12-02 (NCT05910450, NCT05914805, NCT06724614, NCT06972264) still have zero posted registry results and no peer-reviewed replication linked in this repo.",
        source_refs: [
          "docs/registry-check-2026-12-02.md",
          "docs/registry-check-2026-10-08.md",
          "examples/settlement-006/registry-check-2026-12-02.json",
          "docs/atlas.js",
        ],
        receipt_pins: [
          registryJsonPin,
          registryDoc20261202Pin,
          registryDoc20261008Pin,
          freshnessAuditPin,
          atlasJsPin,
        ],
        citations: [
          "ClinicalTrials.gov API v2 read-only snapshot (2026-12-02): NCT05910450 (SCALP-1, COMPLETED, n=703 ACTUAL, hasResults=false), NCT05914805 (SCALP-2, COMPLETED, n=762 ACTUAL, hasResults=false), NCT06724614 (VDPHL01 Study 302, ACTIVE_NOT_RECRUITING, n=480 ESTIMATED, hasResults=false), NCT06972264 (VDPHL01 Study 304, ACTIVE_NOT_RECRUITING, n=480 ESTIMATED, hasResults=false).",
          "Static atlas opened-source regeneration scope (docs/atlas.js regenScope, 31 unique HTTPS URLs stamped 2026-11-12).",
        ],
        falsification_criteria: [
          "Human review of primary rodent follicle/tooth reconstitution papers cited in docs/atlas.js regenScope contradicts the E3_in_vivo_model characterization or reveals overclaimed human transfer.",
          "Human comparison of sponsor press releases against ClinicalTrials.gov entries (NCT05910450, NCT05914805, NCT06724614, NCT06972264) shows stored status, phase, or enrollment summaries misrepresent primary endpoints or posted results.",
        ],
        claim_limits: [
          "All atlas opened-source stamps (2026-11-12) and registry checks (2026-10-08 and 2026-12-02) are agent-run checks awaiting personal owner verification.",
          "Unlinked pipeline rows in docs/atlas.js (4 hair, 5 tooth) remain explicitly unverified.",
          "Preclinical rodent mini-organ reconstitution does not establish human clinical efficacy, durability, or regulatory approval; strictly not medical or dental advice and never E4_human_or_lifespan.",
        ],
        open_questions: [
          "Confirm whether E3_in_vivo_model remains accurate for the preclinical mini-organ reconstitution map after human full-text spot-check of regenScope citations and ClinicalTrials.gov updates.",
        ],
        adjudication_options: [
          "approve_with_claim_limits_keep_E3_preclinical_only",
          "downgrade_to_E2_or_E1_until_full_text_spot_check",
          "request_registry_recheck_after_next_update",
        ],
        priority_rank: 1,
      },
      {
        link_id: nicheLink.link_id,
        repo: REPO_NAME,
        hallmarks: [...nicheLink.hallmarks],
        approach: nicheLink.approach,
        evidence_level: nicheLink.evidence_level,
        current_evidence_tier: nicheLink.evidence_depth,
        current_owner_review_status: "pending",
        proposed_owner_decision: null,
        reviewer_identity: null,
        review_date_utc: null,
        full_text_checked: false,
        description: nicheLink.description,
        target_claim:
          "Structured trial-record and pathway map of follicular-niche signaling (anchored by docs/data/vdphl01.json sponsor-reported six-month topline Study 302 co-primary vs. secondary endpoints and baldScope opened-source cards) stays capped at E2_target_engagement pending independent peer-reviewed confirmation and before the 2027-01-01 90-day staleness boundary (30 days remaining as of 2026-12-02).",
        source_refs: [
          "docs/data/vdphl01.json",
          "examples/settlement-006/registry-check-2026-12-02.json",
          "examples/settlement-005/catalog-freshness-audit.json",
          "scripts/audit-catalog-freshness.mjs",
          "scripts/source-staleness.mjs",
        ],
        receipt_pins: [
          registryJsonPin,
          vdphl01Pin,
          freshnessAuditPin,
          freshnessScriptPin,
          stalenessScriptPin,
        ],
        citations: [
          "docs/data/vdphl01.json (reviewed 2026-10-03; Study 302 NCT06724614 sponsor-reported six-month topline n=519 vs registry 480 estimated, lastUpdatePostDate 2025-11-06; Study 304 NCT06972264 ACTIVE_NOT_RECRUITING, primaryCompletion 2026-12 estimated, lastUpdatePostDate 2026-02-12; hasResults=false on both).",
          "examples/settlement-005/catalog-freshness-audit.json (baldScope 20 + regenScope 31 = 51 section-unique opened HTTPS URLs, 48 distinct, 0 invalid, 0 geroscience coupling).",
        ],
        falsification_criteria: [
          "Human review of the three sponsor documents linked in docs/data/vdphl01.json or posted peer-reviewed Study 302/304 data contradicts the recorded co-primary hair-count (+30.3/+33.0 vs +7.3 hairs/cm2), co-primary AAIRS (48.4%/62.9% vs 13.4%), or secondary endpoint separation.",
          "docs/data/vdphl01.json passes its 2027-01-01 90-day review-age boundary without a human re-review, turning its staleness state to STALE on 2027-01-02.",
        ],
        claim_limits: [
          "docs/data/vdphl01.json records sponsor-reported six-month topline figures in men with zero linked peer-reviewed publication and zero ClinicalTrials.gov posted results as of 2026-12-02.",
          "Study 302 estimated completion (2026-09) has passed with no registry update since 2025-11-06, and Study 304 confirmatory readout remains unrecorded; no durability, independent replication, or regulatory approval is claimed.",
          "Strictly decoupled from geroscience-compound-atlas; not medical or dental advice and never E4_human_or_lifespan.",
        ],
        open_questions: [
          "Before 2027-01-01 (30 days from 2026-12-02), inspect sponsor releases and any newly posted ClinicalTrials.gov results for NCT06724614 and NCT06972264 to adjudicate whether docs/data/vdphl01.json should be refreshed in a dedicated human-approved update.",
        ],
        adjudication_options: [
          "approve_with_claim_limits_keep_E2_schedule_pre_2027_01_01_refresh",
          "downgrade_to_E1_until_peer_reviewed_report",
          "defer_until_study_304_results_posted",
        ],
        priority_rank: 2,
      },
    ],
  };

  return sortObjectKeys(worksheet);
}

export function emitAnagenSettlement006({
  scenarioPath = DEFAULT_SCENARIO_PATH,
  outPath = DEFAULT_OUT_PATH,
  worksheetPath = DEFAULT_WORKSHEET_PATH,
  repoRoot = REPO_ROOT,
} = {}) {
  const contribution = buildAnagenContribution(scenarioPath);
  const contribPayload = canonicalJsonBytes(contribution);
  assertSafeOutputPath(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, contribPayload);

  const worksheet = buildAnagenOwnerS3Worksheet({
    scenarioPath,
    repoRoot,
    contribution,
    contributionBytes: contribPayload,
  });
  const worksheetPayload = canonicalJsonBytes(worksheet);
  assertSafeOutputPath(worksheetPath);
  mkdirSync(dirname(worksheetPath), { recursive: true });
  writeFileSync(worksheetPath, worksheetPayload);

  return {
    contribution,
    contributionOutPath: outPath,
    contributionBytes: contribPayload.length,
    contributionSha256: sha256Bytes(contribPayload),
    worksheet,
    worksheetOutPath: worksheetPath,
    worksheetBytes: worksheetPayload.length,
    worksheetSha256: sha256Bytes(worksheetPayload),
  };
}

export function parseCliArgs(argv) {
  let scenarioPath = DEFAULT_SCENARIO_PATH;
  let outPath = DEFAULT_OUT_PATH;
  let worksheetPath = DEFAULT_WORKSHEET_PATH;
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
    } else if (arg === "--worksheet-out") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--worksheet-out requires a path argument");
      }
      worksheetPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--worksheet-out=")) {
      worksheetPath = resolve(arg.slice("--worksheet-out=".length));
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  return { scenarioPath, outPath, worksheetPath, checkOnly };
}

function main(argv = process.argv.slice(2)) {
  const { scenarioPath, outPath, worksheetPath, checkOnly } = parseCliArgs(argv);
  if (checkOnly) {
    const contribution = buildAnagenContribution(scenarioPath);
    const rebuiltContrib = canonicalJsonBytes(contribution);
    const committedContrib = readFileSync(outPath);
    if (!rebuiltContrib.equals(committedContrib)) {
      console.error(
        `DRIFT: ${outPath} differs from re-emitted bytes (committed=${sha256Bytes(committedContrib)}, rebuilt=${sha256Bytes(rebuiltContrib)})`,
      );
      process.exitCode = 2;
      return;
    }
    const worksheet = buildAnagenOwnerS3Worksheet({
      scenarioPath,
      contribution,
      contributionBytes: rebuiltContrib,
    });
    const rebuiltWorksheet = canonicalJsonBytes(worksheet);
    const committedWorksheet = readFileSync(worksheetPath);
    if (!rebuiltWorksheet.equals(committedWorksheet)) {
      console.error(
        `DRIFT: ${worksheetPath} differs from re-emitted bytes (committed=${sha256Bytes(committedWorksheet)}, rebuilt=${sha256Bytes(rebuiltWorksheet)})`,
      );
      process.exitCode = 2;
      return;
    }
    console.log(
      `OK: contribution=${sha256Bytes(committedContrib)} (${committedContrib.length} bytes), worksheet=${sha256Bytes(committedWorksheet)} (${committedWorksheet.length} bytes)`,
    );
    return;
  }

  const result = emitAnagenSettlement006({ scenarioPath, outPath, worksheetPath });
  console.log(
    `Wrote ${result.contributionOutPath} (${result.contributionBytes} bytes, sha256=${result.contributionSha256})`,
  );
  console.log(
    `Wrote ${result.worksheetOutPath} (${result.worksheetBytes} bytes, sha256=${result.worksheetSha256})`,
  );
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
