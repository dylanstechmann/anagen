#!/usr/bin/env node
/**
 * Pure-ESM offline pre-2027 owner review refresh checklist emitter and
 * candidate trial-record preflight validator for anagen (settlement-007).
 *
 * Strictly read-only against docs/ (never edits docs/index.html, docs/atlas.js,
 * docs/data/vdphl01.json, or docs/data/trial-record.schema.json) and makes zero
 * network calls. Tracks both imminent 90-day staleness deadlines as of 2026-12-02:
 *   1. 2026-12-27 (25 days remaining) — docs/atlas.js entries reviewed 2026-09-28
 *   2. 2027-01-01 (30 days remaining) — docs/data/vdphl01.json reviewed 2026-10-03
 * alongside the 2027-02-10 (70 days remaining) boundary for opened-source
 * baldScope/regenScope cards already refreshed to 2026-11-12, plus exact owner
 * pre-edit checks across NCT05910450, NCT05914805, NCT06724614, and NCT06972264.
 *
 * AI-assisted personal hobby and learning project. Research map of hair-follicle
 * and tooth mini-organ regeneration only; NOT medical or dental advice and not a
 * treatment stack. Strictly standalone and decoupled from unrelated external
 * compound-atlas repositories.
 */

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  realpathSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import {
  MAX_AGE_DAYS,
  UPCOMING_STALENESS_WARNING_DAYS,
  addDaysIso,
  canonicalJson,
  canonicalJsonBytes,
  daysBetweenIso,
  extractConstArrayBlock,
  parseScopeCards,
  parseStrictIsoDate,
  sha256Bytes,
  sortObjectKeys,
  validateAuditUrl,
} from "./audit-catalog-freshness.mjs";
import { buildStalenessReport } from "./source-staleness.mjs";

export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const DEFAULT_AS_OF_DATE = "2026-12-02";
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "owner-review-refresh-checklist.json",
);
export const DEFAULT_SCHEMA_PATH = join(REPO_ROOT, "docs", "data", "trial-record.schema.json");
export const CHECKLIST_SCHEMA = "anagen-owner-review-refresh-checklist/1";
export const SCENARIO_ID = "settlement-007";
export const MAX_CANDIDATE_BYTES = 1024 * 1024;

const FORBIDDEN_HOST_PREFIX = ["", "workspace", ""].join("/");
const FORBIDDEN_HOST_EXACT = ["", "workspace"].join("/");
const FORBIDDEN_ATLAS_REPO = ["geroscience", "compound", "atlas"].join("-");
const NCT_ID_RE = /^NCT[0-9]{8}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const ISO_YEAR_MONTH_RE = /^\d{4}-\d{2}$/;

function compareCodePoints(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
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

function pinFile(repoRoot, relPath) {
  const fullPath = join(repoRoot, relPath);
  const raw = readFileSync(fullPath);
  return {
    bytes: raw.length,
    path: relPath,
    sha256: sha256Bytes(raw),
  };
}

function parseStrictMonthOrDate(value) {
  if (typeof value !== "string") return null;
  if (ISO_DATE_RE.test(value)) {
    try {
      return parseStrictIsoDate(value);
    } catch {
      return null;
    }
  }
  if (ISO_YEAR_MONTH_RE.test(value)) {
    try {
      return parseStrictIsoDate(`${value}-01`);
    } catch {
      return null;
    }
  }
  return null;
}

function scanRecursiveStrings(value, pathLabel, onString) {
  if (typeof value === "string") {
    onString(value, pathLabel);
  } else if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanRecursiveStrings(value[i], `${pathLabel}[${i}]`, onString);
    }
  } else if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      onString(key, `${pathLabel}.<key:${key}>`);
      scanRecursiveStrings(item, `${pathLabel}.${key}`, onString);
    }
  }
}

function parsePipelineSection(atlasJs, constName, vdphl01Record) {
  const block = extractConstArrayBlock(atlasJs, constName);
  const lines = block.split("\n").filter((line) => /^\s+\[/.test(line));
  return lines.map((line, index) => {
    if (line.includes("vdphl01Review(")) {
      return {
        dynamic_source: "docs/data/vdphl01.json",
        index,
        review_date: vdphl01Record.review.date,
        section: constName,
        title: vdphl01Record.name,
      };
    }
    const titleMatch = line.match(/^\s+\["([^"]+)"/);
    const dateMatch = line.match(/Reviewed(?:\s+on)?\s+(\d{4}-\d{2}-\d{2})/);
    if (!titleMatch || !dateMatch) {
      throw new Error(`${constName}[${index}]: could not parse title or review date`);
    }
    parseStrictIsoDate(dateMatch[1]);
    return {
      dynamic_source: null,
      index,
      review_date: dateMatch[1],
      section: constName,
      title: titleMatch[1],
    };
  });
}

function parseCompareSection(atlasJs, constName, vdphl01Record) {
  const block = extractConstArrayBlock(atlasJs, constName);
  const entries = [];
  const objRegex = /\{[\s\S]*?\n  \}/g;
  let index = 0;
  for (const match of block.matchAll(objRegex)) {
    const body = match[0];
    if (body.includes("vdphl01Review(")) {
      entries.push({
        dynamic_source: "docs/data/vdphl01.json",
        id: vdphl01Record.id,
        index,
        review_date: vdphl01Record.review.date,
        section: constName,
        title: vdphl01Record.name,
      });
    } else {
      const idMatch = body.match(/id:\s*"([^"]+)"/);
      const nameMatch = body.match(/name:\s*"([^"]+)"/);
      const dateMatch = body.match(/review:\s*"Reviewed(?:\s+on)?\s+(\d{4}-\d{2}-\d{2})/);
      if (!idMatch || !nameMatch || !dateMatch) {
        throw new Error(`${constName}[${index}]: could not parse id, name, or review date`);
      }
      parseStrictIsoDate(dateMatch[1]);
      entries.push({
        dynamic_source: null,
        id: idMatch[1],
        index,
        review_date: dateMatch[1],
        section: constName,
        title: nameMatch[1],
      });
    }
    index += 1;
  }
  if (entries.length === 0) {
    throw new Error(`${constName}: parsed 0 compare entries`);
  }
  return entries;
}

function summarizeSectionDates(entries, sectionName, asOfDate) {
  const countsByDate = {};
  for (const entry of entries) {
    countsByDate[entry.review_date] = (countsByDate[entry.review_date] ?? 0) + 1;
  }
  const sortedDates = Object.keys(countsByDate).sort(compareCodePoints);
  const oldestReviewDate = sortedDates[0] ?? null;
  const daysOld = oldestReviewDate ? daysBetweenIso(oldestReviewDate, asOfDate) : null;
  const stalenessBoundaryDate = oldestReviewDate
    ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS)
    : null;
  const firstStaleDate = oldestReviewDate
    ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS + 1)
    : null;
  const daysUntilBoundary = daysOld !== null ? MAX_AGE_DAYS - daysOld : null;

  return {
    counts_by_review_date: sortObjectKeys(countsByDate),
    days_old_oldest: daysOld,
    days_until_staleness_boundary_oldest: daysUntilBoundary,
    entry_count: entries.length,
    first_stale_date_oldest: firstStaleDate,
    oldest_review_date: oldestReviewDate,
    review_dates: sortedDates,
    section: sectionName,
    staleness_boundary_date_oldest: stalenessBoundaryDate,
  };
}

/** Build the deterministic pre-2027 owner review refresh checklist strictly read-only. */
export function buildOwnerReviewRefreshChecklist({
  repoRoot = REPO_ROOT,
  asOfDate = DEFAULT_AS_OF_DATE,
} = {}) {
  parseStrictIsoDate(asOfDate);

  const vdphl01Rel = "docs/data/vdphl01.json";
  const schemaRel = "docs/data/trial-record.schema.json";
  const atlasRel = "docs/atlas.js";
  const registryRel = "examples/settlement-006/registry-check-2026-12-02.json";

  const vdphl01 = JSON.parse(readFileSync(join(repoRoot, vdphl01Rel), "utf8"));
  const schema = JSON.parse(readFileSync(join(repoRoot, schemaRel), "utf8"));
  const atlasJs = readFileSync(join(repoRoot, atlasRel), "utf8");
  const registrySnapshot = JSON.parse(readFileSync(join(repoRoot, registryRel), "utf8"));

  const pipelineEntries = parsePipelineSection(atlasJs, "pipeline", vdphl01);
  const hairCompareEntries = parseCompareSection(atlasJs, "hairCompareTrials", vdphl01);
  const toothPipeEntries = parsePipelineSection(atlasJs, "toothPipe", vdphl01);
  const toothCompareEntries = parseCompareSection(atlasJs, "toothCompareTrials", vdphl01);

  const baldScopeEntries = parseScopeCards(
    extractConstArrayBlock(atlasJs, "baldScope"),
    "baldScope",
  ).map((card) => ({
    dynamic_source: null,
    index: card.card_index,
    review_date: card.review_date,
    section: "baldScope",
    title: card.title,
  }));
  const regenScopeEntries = parseScopeCards(
    extractConstArrayBlock(atlasJs, "regenScope"),
    "regenScope",
  ).map((card) => ({
    dynamic_source: null,
    index: card.card_index,
    review_date: card.review_date,
    section: "regenScope",
    title: card.title,
  }));

  const allStaticAtlasEntries = [
    ...pipelineEntries,
    ...hairCompareEntries,
    ...baldScopeEntries,
    ...regenScopeEntries,
    ...toothPipeEntries,
    ...toothCompareEntries,
  ].filter((entry) => entry.dynamic_source === null);

  const static20260928Entries = allStaticAtlasEntries
    .filter((entry) => entry.review_date === "2026-09-28")
    .sort((a, b) => {
      const secCmp = compareCodePoints(a.section, b.section);
      return secCmp !== 0 ? secCmp : a.index - b.index;
    });
  const static20261112Entries = allStaticAtlasEntries
    .filter((entry) => entry.review_date === "2026-11-12")
    .sort((a, b) => {
      const secCmp = compareCodePoints(a.section, b.section);
      return secCmp !== 0 ? secCmp : a.index - b.index;
    });

  const countBySection = (list) => {
    const out = {};
    for (const item of list) {
      out[item.section] = (out[item.section] ?? 0) + 1;
    }
    return sortObjectKeys(out);
  };

  const makeWindow = (reviewDate) => {
    const daysOld = daysBetweenIso(reviewDate, asOfDate);
    const boundary = addDaysIso(reviewDate, MAX_AGE_DAYS);
    const firstStale = addDaysIso(reviewDate, MAX_AGE_DAYS + 1);
    const daysRemaining = MAX_AGE_DAYS - daysOld;
    const state = daysOld < 0 ? "UNVERIFIED" : daysOld > MAX_AGE_DAYS ? "STALE" : "FRESH";
    const urgency =
      state === "STALE"
        ? "stale_overdue"
        : daysRemaining <= UPCOMING_STALENESS_WARNING_DAYS
          ? "imminent_within_30_days"
          : "monitor_later";
    return {
      days_old: daysOld,
      days_until_staleness_boundary: daysRemaining,
      first_stale_date: firstStale,
      review_date: reviewDate,
      staleness_boundary_date: boundary,
      state,
      urgency,
    };
  };

  const atlasSept28Window = makeWindow("2026-09-28");
  const vdphl01Window = makeWindow(vdphl01.review.date);
  const atlasNov12Window = makeWindow("2026-11-12");

  // Validate untouched docs/data/vdphl01.json against our own candidate preflight rules.
  const currentVdphl01Preflight = validateCandidateTrialRecord(vdphl01, {
    asOfDate,
    schema,
  });

  const studyByNct = new Map((registrySnapshot.studies ?? []).map((s) => [s.nct_id, s]));
  const expectedNctSpecs = [
    {
      nct_id: "NCT05910450",
      target_file: atlasRel,
      target_sections: ["pipeline", "hairCompareTrials"],
      deadline_id: "atlas-2026-09-28-static-cards",
      owner_pre_edit_checks: [
        "Confirm whether ClinicalTrials.gov v2 posted SCALP-1 study results (hasResults was false on 2026-12-02; lastUpdatePostDate 2026-06-08; COMPLETED, n=703 ACTUAL).",
        "Inspect Cosmo Pharmaceuticals primary regulatory filing announcements before updating Clascoterone 5% review dates in docs/atlas.js (pipeline & hairCompareTrials reviewed 2026-09-28; 90-day boundary 2026-12-27).",
        "Preserve non-approval framing unless an official FDA/EMA approval letter is directly verified by the human owner.",
      ],
    },
    {
      nct_id: "NCT05914805",
      target_file: atlasRel,
      target_sections: ["pipeline", "hairCompareTrials"],
      deadline_id: "atlas-2026-09-28-static-cards",
      owner_pre_edit_checks: [
        "Confirm whether ClinicalTrials.gov v2 posted SCALP-2 study results (hasResults was false on 2026-12-02; lastUpdatePostDate 2025-12-22; COMPLETED, n=762 ACTUAL).",
        "Cross-check pooled SCALP-1 + SCALP-2 (n=1,465 men) wording and 12-month safety extension links before refreshing the 2026-09-28 review stamps in docs/atlas.js ahead of 2026-12-27.",
        "Keep sponsor press releases distinct from peer-reviewed publication status.",
      ],
    },
    {
      nct_id: "NCT06724614",
      target_file: vdphl01Rel,
      target_sections: ["docs/data/vdphl01.json", "pipeline (dynamic)", "hairCompareTrials (dynamic)"],
      deadline_id: "vdphl01-2026-10-03-trial-record",
      owner_pre_edit_checks: [
        "Re-query ClinicalTrials.gov v2 for Study 302 (estimated completion 2026-09 passed with lastUpdatePostDate still 2025-11-06; ACTIVE_NOT_RECRUITING, n=480 ESTIMATED vs sponsor topline n=519; hasResults=false on 2026-12-02).",
        "Keep co-primary objective hair-count (+30.3/+33.0 vs +7.3 hairs/cm2) and co-primary AAIRS (48.4%/62.9% vs 13.4%) strictly separated from secondary patient-reported any-improvement (79.3%/86.0% vs 35.6%).",
        "Run `node scripts/review-refresh-checklist.mjs --validate-candidate <CANDIDATE_JSON> --as-of <YYYY-MM-DD>` before replacing docs/data/vdphl01.json ahead of the 2027-01-01 90-day staleness boundary.",
      ],
    },
    {
      nct_id: "NCT06972264",
      target_file: vdphl01Rel,
      target_sections: ["docs/data/vdphl01.json", "pipeline (dynamic)", "hairCompareTrials (dynamic)"],
      deadline_id: "vdphl01-2026-10-03-trial-record",
      owner_pre_edit_checks: [
        "Re-query ClinicalTrials.gov v2 for confirmatory Phase 3 Study 304 (estimated primaryCompletion 2026-12, estimated completion 2027-07, lastUpdatePostDate 2026-02-12, ACTIVE_NOT_RECRUITING, n=480 ESTIMATED, hasResults=false on 2026-12-02).",
        "If Veradermics posts a Study 304 topline release or peer-reviewed paper before 2027-01-01, add the primary HTTPS URL and exact sourceDate <= review.date <= asOf in a candidate JSON and validate offline first.",
        "Do not upgrade Study 304 from status='planned' or claim durability/approval without verified primary evidence.",
      ],
    },
  ];

  const registryPreEditChecks = expectedNctSpecs.map((spec) => {
    const snap = studyByNct.get(spec.nct_id);
    if (!snap) {
      throw new Error(`missing ${spec.nct_id} in ${registryRel}`);
    }
    return {
      completion_date: snap.completionDateStruct?.date ?? null,
      deadline_id: spec.deadline_id,
      enrollment_count: snap.enrollmentInfo?.count ?? null,
      enrollment_type: snap.enrollmentInfo?.type ?? null,
      has_results: Boolean(snap.hasResults),
      last_checked_utc: snap.fetched_at_utc,
      last_update_post_date: snap.lastUpdatePostDateStruct?.date ?? null,
      nct_id: spec.nct_id,
      overall_status: snap.overallStatus,
      owner_pre_edit_checks: spec.owner_pre_edit_checks,
      phases: [...(snap.phases ?? [])],
      primary_completion_date: snap.primaryCompletionDateStruct?.date ?? null,
      program: snap.program,
      snapshot_response_sha256: snap.response_sha256,
      study_label: snap.study_label,
      study_url: snap.study_url,
      target_file: spec.target_file,
      target_sections: spec.target_sections,
    };
  });

  const upcomingDeadlines = [
    {
      affected_file: atlasRel,
      deadline_id: "atlas-2026-09-28-static-cards",
      entries: static20260928Entries.map((e) => ({
        review_date: e.review_date,
        section: e.section,
        title: e.title,
      })),
      entry_count: static20260928Entries.length,
      note:
        "21 static entries in docs/atlas.js (5 hair pipeline rows, 6 hairCompareTrials cards, " +
        "5 toothPipe rows, 5 toothCompareTrials cards — including Clascoterone 5% referencing " +
        "NCT05910450 and NCT05914805) carry 2026-09-28 review stamps and reach their 90-day " +
        "staleness boundary on 2026-12-27 (25 days remaining as of 2026-12-02; STALE on " +
        "2026-12-28). Note that opened-source baldScope (7 cards) and regenScope (10 cards) in " +
        "docs/atlas.js were already refreshed to 2026-11-12 (boundary 2027-02-10, 70 days remaining).",
      registry_ids: ["NCT05910450", "NCT05914805"],
      sections: countBySection(static20260928Entries),
      ...atlasSept28Window,
    },
    {
      affected_file: vdphl01Rel,
      also_rendered_in: ["docs/atlas.js#pipeline", "docs/atlas.js#hairCompareTrials"],
      current_preflight_status: currentVdphl01Preflight.status,
      deadline_id: "vdphl01-2026-10-03-trial-record",
      entry_count: 1,
      note:
        "Canonical trial record docs/data/vdphl01.json (reviewed 2026-10-03) reaches its 90-day " +
        "staleness boundary on 2027-01-01 (30 days remaining as of 2026-12-02; STALE starting " +
        "2027-01-02 via scripts/source-staleness.mjs). Owner must inspect NCT06724614, " +
        "NCT06972264, and primary sponsor releases and validate any candidate JSON with " +
        "--validate-candidate before modifying docs/data/vdphl01.json.",
      record_id: vdphl01.id,
      registry_ids: vdphl01.registryIds.map((r) => r.id).sort(compareCodePoints),
      ...vdphl01Window,
    },
    {
      affected_file: atlasRel,
      deadline_id: "atlas-2026-11-12-opened-scope-cards",
      entries: static20261112Entries.map((e) => ({
        review_date: e.review_date,
        section: e.section,
        title: e.title,
      })),
      entry_count: static20261112Entries.length,
      note:
        "18 opened-source entries in docs/atlas.js (7 baldScope cards, 10 regenScope cards, and " +
        "1 hair pipeline row for Follicle germ reconstitution) carry 2026-11-12 stamps and stay " +
        "FRESH until 2027-02-10 (70 days remaining as of 2026-12-02; STALE on 2027-02-11).",
      registry_ids: ["NCT01286649", "NCT03491267", "NCT07819435"],
      sections: countBySection(static20261112Entries),
      ...atlasNov12Window,
    },
  ];

  const imminentDeadlines = upcomingDeadlines.filter(
    (d) => d.urgency === "imminent_within_30_days" || d.urgency === "stale_overdue",
  );

  return sortObjectKeys({
    as_of_date: asOfDate,
    atlas_section_audit: {
      baldScope: summarizeSectionDates(baldScopeEntries, "baldScope", asOfDate),
      hairCompareTrials: summarizeSectionDates(hairCompareEntries, "hairCompareTrials", asOfDate),
      pipeline: summarizeSectionDates(pipelineEntries, "pipeline", asOfDate),
      regenScope: summarizeSectionDates(regenScopeEntries, "regenScope", asOfDate),
      toothCompareTrials: summarizeSectionDates(
        toothCompareEntries,
        "toothCompareTrials",
        asOfDate,
      ),
      toothPipe: summarizeSectionDates(toothPipeEntries, "toothPipe", asOfDate),
    },
    authorizing: false,
    candidate_preflight_commands: [
      `node scripts/review-refresh-checklist.mjs --validate-candidate docs/data/vdphl01.json --as-of ${asOfDate}`,
      "node scripts/review-refresh-checklist.mjs --validate-candidate /path/to/candidate-vdphl01.json --as-of 2026-12-20",
      "SOURCE_STALENESS_AS_OF=2027-01-01 node scripts/source-staleness.mjs",
    ],
    disclaimer:
      "AI-assisted personal hobby and learning pre-2027 owner review refresh checklist for anagen " +
      "(settlement-007). Strictly read-only against docs/index.html, docs/atlas.js, " +
      "docs/data/vdphl01.json, and docs/data/trial-record.schema.json with zero network calls. " +
      "Research map of hair-follicle and tooth mini-organ regeneration only; NOT medical or " +
      "dental advice and not a treatment stack. Human owner verification is required before any " +
      "docs/ edit. Standalone repository scope with zero external compound-atlas coupling.",
    generated_by: `node scripts/review-refresh-checklist.mjs --emit --as-of ${asOfDate} --out examples/settlement-007/owner-review-refresh-checklist.json`,
    human_owner_approval_required: true,
    max_age_days: MAX_AGE_DAYS,
    network_calls_made: 0,
    pinned_inputs: [
      pinFile(repoRoot, atlasRel),
      pinFile(repoRoot, schemaRel),
      pinFile(repoRoot, vdphl01Rel),
      pinFile(repoRoot, registryRel),
    ],
    registry_pre_edit_checks: registryPreEditChecks,
    repo: "anagen",
    scenario_id: SCENARIO_ID,
    schema: CHECKLIST_SCHEMA,
    static_pages_untouched: true,
    summary: {
      atlas_2026_09_28_days_remaining: atlasSept28Window.days_until_staleness_boundary,
      atlas_2026_09_28_entry_count: static20260928Entries.length,
      atlas_2026_09_28_staleness_boundary_date: atlasSept28Window.staleness_boundary_date,
      atlas_2026_11_12_days_remaining: atlasNov12Window.days_until_staleness_boundary,
      atlas_2026_11_12_entry_count: static20261112Entries.length,
      atlas_2026_11_12_staleness_boundary_date: atlasNov12Window.staleness_boundary_date,
      earliest_days_remaining: atlasSept28Window.days_until_staleness_boundary,
      earliest_staleness_boundary_date: atlasSept28Window.staleness_boundary_date,
      imminent_deadlines_within_30_days: imminentDeadlines.length,
      registry_studies_tracked: registryPreEditChecks.length,
      static_pages_untouched: true,
      vdphl01_days_remaining: vdphl01Window.days_until_staleness_boundary,
      vdphl01_staleness_boundary_date: vdphl01Window.staleness_boundary_date,
    },
    upcoming_deadlines: upcomingDeadlines,
    warning_threshold_days: UPCOMING_STALENESS_WARNING_DAYS,
  });
}

/** Strictly validate a candidate trial-record object offline without modifying docs/. */
export function validateCandidateTrialRecord(
  candidate,
  {
    asOfDate = DEFAULT_AS_OF_DATE,
    schema = JSON.parse(readFileSync(DEFAULT_SCHEMA_PATH, "utf8")),
  } = {},
) {
  const asOfUtc = parseStrictIsoDate(asOfDate);
  const errors = [];

  if (!candidate || typeof candidate !== "object" || Array.isArray(candidate)) {
    return sortObjectKeys({
      as_of_date: asOfDate,
      docs_untouched: true,
      errors: ["candidate root must be a JSON object"],
      state: "UNVERIFIED",
      status: "INVALID",
    });
  }

  // 1. Recursive host-path and forbidden-external-atlas-coupling checks.
  scanRecursiveStrings(candidate, "candidate", (str, loc) => {
    if (str.includes(FORBIDDEN_HOST_PREFIX) || str.trim() === FORBIDDEN_HOST_EXACT) {
      errors.push(`${loc}: must not contain host workspace path`);
    }
    if (str.toLowerCase().includes(FORBIDDEN_ATLAS_REPO)) {
      errors.push(`${loc}: forbidden external compound-atlas coupling detected`);
    }
  });

  // 2. Schema required fields & structural checks from docs/data/trial-record.schema.json.
  const requiredTop = Array.isArray(schema.required) ? schema.required : [];
  for (const field of requiredTop) {
    if (!Object.hasOwn(candidate, field)) {
      errors.push(`schema: missing required field '${field}'`);
    }
  }
  const allowedStatuses = new Set(schema.properties?.status?.enum ?? []);
  for (const strField of ["id", "name", "phase", "sourceStatus"]) {
    if (typeof candidate[strField] !== "string" || candidate[strField].trim().length === 0) {
      errors.push(`schema.${strField}: must be a non-empty string`);
    }
  }
  if (typeof candidate.status !== "string" || !allowedStatuses.has(candidate.status)) {
    errors.push(
      `schema.status: must be one of [${[...allowedStatuses].join(", ")}], got ${JSON.stringify(candidate.status)}`,
    );
  }

  // registryIds
  const seenUrls = new Set();
  if (!Array.isArray(candidate.registryIds)) {
    errors.push("schema.registryIds: must be an array");
  } else {
    candidate.registryIds.forEach((entry, idx) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
        errors.push(`schema.registryIds[${idx}]: must be an object`);
        return;
      }
      if (typeof entry.study !== "string" || !entry.study.trim()) {
        errors.push(`schema.registryIds[${idx}].study: must be a non-empty string`);
      }
      if (typeof entry.id !== "string" || !NCT_ID_RE.test(entry.id)) {
        errors.push(`schema.registryIds[${idx}].id: must match ^NCT[0-9]{8}$`);
      }
      const urlCheck = validateAuditUrl(entry.url, `Study ${entry.study}`);
      if (!urlCheck.valid) {
        errors.push(
          `schema.registryIds[${idx}].url: invalid HTTPS URL (${urlCheck.reasons.join(", ")})`,
        );
      } else if (seenUrls.has(entry.url)) {
        errors.push(`schema.registryIds[${idx}].url: duplicate URL ${entry.url}`);
      } else {
        seenUrls.add(entry.url);
      }
    });
  }

  // outcomes
  if (
    !candidate.outcomes ||
    typeof candidate.outcomes !== "object" ||
    Array.isArray(candidate.outcomes) ||
    Object.keys(candidate.outcomes).length < 1
  ) {
    errors.push("schema.outcomes: must be a non-empty object");
  }

  // review
  let reviewTimeMs = NaN;
  if (!candidate.review || typeof candidate.review !== "object" || Array.isArray(candidate.review)) {
    errors.push("schema.review: must be an object");
  } else {
    const rDate = candidate.review.date;
    if (typeof rDate !== "string" || !ISO_DATE_RE.test(rDate)) {
      errors.push("schema.review.date: must be strict YYYY-MM-DD");
    } else {
      try {
        const parsed = parseStrictIsoDate(rDate);
        reviewTimeMs = parsed.getTime();
        if (reviewTimeMs > asOfUtc.getTime()) {
          errors.push(`review.date (${rDate}) must be <= asOfDate (${asOfDate})`);
        }
      } catch {
        errors.push(`schema.review.date: impossible calendar date ${rDate}`);
      }
    }

    const sources = candidate.review.sources;
    if (!Array.isArray(sources) || sources.length < 1) {
      errors.push("schema.review.sources: must be a non-empty array");
    } else {
      sources.forEach((src, idx) => {
        if (!src || typeof src !== "object" || Array.isArray(src)) {
          errors.push(`schema.review.sources[${idx}]: must be an object`);
          return;
        }
        if (typeof src.label !== "string" || !src.label.trim()) {
          errors.push(`schema.review.sources[${idx}].label: must be a non-empty string`);
        }
        const urlCheck = validateAuditUrl(src.url, src.label);
        if (!urlCheck.valid) {
          errors.push(
            `schema.review.sources[${idx}].url: invalid HTTPS URL (${urlCheck.reasons.join(", ")})`,
          );
        } else if (seenUrls.has(src.url)) {
          errors.push(`schema.review.sources[${idx}].url: duplicate URL ${src.url}`);
        } else {
          seenUrls.add(src.url);
        }
        const srcDateObj = parseStrictMonthOrDate(src.sourceDate);
        if (!srcDateObj) {
          errors.push(
            `schema.review.sources[${idx}].sourceDate: must be valid YYYY-MM-DD or YYYY-MM`,
          );
        } else {
          if (srcDateObj.getTime() > asOfUtc.getTime()) {
            errors.push(
              `schema.review.sources[${idx}].sourceDate (${src.sourceDate}) exceeds asOfDate (${asOfDate})`,
            );
          }
          if (Number.isFinite(reviewTimeMs) && srcDateObj.getTime() > reviewTimeMs) {
            errors.push(
              `schema.review.sources[${idx}].sourceDate (${src.sourceDate}) exceeds review.date (${candidate.review.date})`,
            );
          }
        }
      });
    }
  }

  // milestones
  if (!Array.isArray(candidate.milestones) || candidate.milestones.length < 1) {
    errors.push("schema.milestones: must be a non-empty array");
  } else {
    candidate.milestones.forEach((ms, idx) => {
      if (!ms || typeof ms !== "object" || Array.isArray(ms)) {
        errors.push(`schema.milestones[${idx}]: must be an object`);
        return;
      }
      if (typeof ms.study !== "string") errors.push(`schema.milestones[${idx}].study: must be string`);
      if (typeof ms.phase !== "string") errors.push(`schema.milestones[${idx}].phase: must be string`);
      if (typeof ms.outcome !== "string" || !ms.outcome.trim()) {
        errors.push(`schema.milestones[${idx}].outcome: must be non-empty string`);
      }
      if (typeof ms.status !== "string" || !allowedStatuses.has(ms.status)) {
        errors.push(`schema.milestones[${idx}].status: unsupported status ${JSON.stringify(ms.status)}`);
      }
      if (typeof ms.sourceDate !== "string" || !ISO_DATE_RE.test(ms.sourceDate)) {
        errors.push(`schema.milestones[${idx}].sourceDate: must be strict YYYY-MM-DD`);
      } else {
        try {
          const msDate = parseStrictIsoDate(ms.sourceDate);
          if (msDate.getTime() > asOfUtc.getTime()) {
            errors.push(
              `schema.milestones[${idx}].sourceDate (${ms.sourceDate}) exceeds asOfDate (${asOfDate})`,
            );
          }
          if (Number.isFinite(reviewTimeMs) && msDate.getTime() > reviewTimeMs) {
            errors.push(
              `schema.milestones[${idx}].sourceDate (${ms.sourceDate}) exceeds review.date (${candidate.review.date})`,
            );
          }
        } catch {
          errors.push(`schema.milestones[${idx}].sourceDate: impossible calendar date ${ms.sourceDate}`);
        }
      }
    });
  }

  // 3. Cross-check against scripts/source-staleness.mjs FRESH requirement.
  const staleness = buildStalenessReport([candidate], asOfUtc).results[0];
  if (staleness.state !== "FRESH") {
    errors.push(
      `staleness: expected FRESH as of ${asOfDate}, got ${staleness.state}${staleness.reasons.length ? ` (${staleness.reasons.join(", ")})` : ""}`,
    );
  }

  const hasValidReviewDate = Number.isFinite(reviewTimeMs);
  const stalenessBoundaryDate = hasValidReviewDate
    ? addDaysIso(candidate.review.date, MAX_AGE_DAYS)
    : null;
  const firstStaleDate = hasValidReviewDate
    ? addDaysIso(candidate.review.date, MAX_AGE_DAYS + 1)
    : null;
  const daysUntilBoundary =
    staleness.daysOld !== null ? MAX_AGE_DAYS - staleness.daysOld : null;

  return sortObjectKeys({
    as_of_date: asOfDate,
    days_old: staleness.daysOld,
    days_until_staleness_boundary: daysUntilBoundary,
    docs_untouched: true,
    errors: [...new Set(errors)].sort(compareCodePoints),
    first_stale_date: firstStaleDate,
    record_id: typeof candidate.id === "string" ? candidate.id : null,
    review_date: typeof candidate.review?.date === "string" ? candidate.review.date : null,
    staleness_boundary_date: stalenessBoundaryDate,
    state: staleness.state,
    status: errors.length === 0 ? "VALID" : "INVALID",
  });
}

/** Load and validate a candidate trial-record JSON file from disk (read-only). */
export function validateCandidateTrialRecordFile(
  filePath,
  { asOfDate = DEFAULT_AS_OF_DATE, schemaPath = DEFAULT_SCHEMA_PATH } = {},
) {
  const absPath = resolve(filePath);
  if (!existsSync(absPath)) {
    throw new Error(`candidate file does not exist: ${filePath}`);
  }
  if (lstatSync(absPath).isSymbolicLink()) {
    throw new Error(`refusing to read symlink candidate file: ${filePath}`);
  }
  const st = statSync(absPath);
  if (!st.isFile() || st.size > MAX_CANDIDATE_BYTES) {
    throw new Error(`candidate must be a regular file <= ${MAX_CANDIDATE_BYTES} bytes`);
  }
  const raw = readFileSync(absPath);
  const text = new TextDecoder("utf-8", { fatal: true }).decode(raw);
  const candidate = JSON.parse(text);
  const schema = JSON.parse(readFileSync(schemaPath, "utf8"));
  const report = validateCandidateTrialRecord(candidate, { asOfDate, schema });
  return sortObjectKeys({
    ...report,
    candidate_bytes: raw.length,
    candidate_sha256: sha256Bytes(raw),
  });
}

export function emitOwnerReviewRefreshChecklist({
  repoRoot = REPO_ROOT,
  asOfDate = DEFAULT_AS_OF_DATE,
  outPath = DEFAULT_OUT_PATH,
} = {}) {
  const checklist = buildOwnerReviewRefreshChecklist({ repoRoot, asOfDate });
  const payload = canonicalJsonBytes(checklist);
  assertSafeOutputPath(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, payload);
  return {
    bytes: payload.length,
    checklist,
    outPath,
    sha256: sha256Bytes(payload),
  };
}

export function parseCliArgs(argv) {
  let mode = "emit";
  let modeExplicit = false;
  let asOfDate = DEFAULT_AS_OF_DATE;
  let outPath = DEFAULT_OUT_PATH;
  let candidatePath = null;
  let schemaPath = DEFAULT_SCHEMA_PATH;
  const seen = new Set();

  const setMode = (nextMode) => {
    if (modeExplicit && mode !== nextMode) {
      throw new Error(`mutually exclusive modes: --${mode} and --${nextMode}`);
    }
    mode = nextMode;
    modeExplicit = true;
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--emit") {
      if (seen.has("--emit")) throw new Error("duplicate flag: --emit");
      seen.add("--emit");
      setMode("emit");
    } else if (arg === "--check") {
      if (seen.has("--check")) throw new Error("duplicate flag: --check");
      seen.add("--check");
      setMode("check");
    } else if (arg === "--validate-candidate") {
      if (seen.has("--validate-candidate")) throw new Error("duplicate flag: --validate-candidate");
      seen.add("--validate-candidate");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--validate-candidate requires a path argument");
      }
      candidatePath = resolve(next);
      setMode("validate-candidate");
      i += 1;
    } else if (arg.startsWith("--validate-candidate=")) {
      if (seen.has("--validate-candidate")) throw new Error("duplicate flag: --validate-candidate");
      seen.add("--validate-candidate");
      const val = arg.slice("--validate-candidate=".length);
      if (!val) throw new Error("--validate-candidate requires a path argument");
      candidatePath = resolve(val);
      setMode("validate-candidate");
    } else if (arg === "--as-of") {
      if (seen.has("--as-of")) throw new Error("duplicate flag: --as-of");
      seen.add("--as-of");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--as-of requires a YYYY-MM-DD date argument");
      }
      asOfDate = next;
      i += 1;
    } else if (arg.startsWith("--as-of=")) {
      if (seen.has("--as-of")) throw new Error("duplicate flag: --as-of");
      seen.add("--as-of");
      asOfDate = arg.slice("--as-of=".length);
    } else if (arg === "--out") {
      if (seen.has("--out")) throw new Error("duplicate flag: --out");
      seen.add("--out");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--out requires a path argument");
      }
      outPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--out=")) {
      if (seen.has("--out")) throw new Error("duplicate flag: --out");
      seen.add("--out");
      outPath = resolve(arg.slice("--out=".length));
    } else if (arg === "--schema") {
      if (seen.has("--schema")) throw new Error("duplicate flag: --schema");
      seen.add("--schema");
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--schema requires a path argument");
      }
      schemaPath = resolve(next);
      i += 1;
    } else if (arg.startsWith("--schema=")) {
      if (seen.has("--schema")) throw new Error("duplicate flag: --schema");
      seen.add("--schema");
      schemaPath = resolve(arg.slice("--schema=".length));
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  parseStrictIsoDate(asOfDate);
  return { asOfDate, candidatePath, mode, outPath, schemaPath };
}

function main(argv = process.argv.slice(2)) {
  const { asOfDate, candidatePath, mode, outPath, schemaPath } = parseCliArgs(argv);

  if (mode === "validate-candidate") {
    const report = validateCandidateTrialRecordFile(candidatePath, { asOfDate, schemaPath });
    process.stdout.write(canonicalJson(report));
    if (report.status !== "VALID") {
      process.exitCode = 2;
    }
    return;
  }

  if (mode === "check") {
    const checklist = buildOwnerReviewRefreshChecklist({ asOfDate });
    const rebuilt = canonicalJsonBytes(checklist);
    const committed = readFileSync(outPath);
    if (!rebuilt.equals(committed)) {
      console.error(
        `DRIFT: ${outPath} differs from re-emitted bytes (committed=${sha256Bytes(committed)}, rebuilt=${sha256Bytes(rebuilt)})`,
      );
      process.exitCode = 2;
      return;
    }
    console.log(
      `OK: ${outPath} (imminent_deadlines=${checklist.summary.imminent_deadlines_within_30_days}, earliest=${checklist.summary.earliest_staleness_boundary_date}, vdphl01=${checklist.summary.vdphl01_staleness_boundary_date}, bytes=${committed.length}, sha256=${sha256Bytes(committed)})`,
    );
    return;
  }

  const result = emitOwnerReviewRefreshChecklist({ asOfDate, outPath });
  console.log(
    `Wrote ${result.outPath} (${result.bytes} bytes, sha256=${result.sha256}, earliest=${result.checklist.summary.earliest_staleness_boundary_date}, vdphl01=${result.checklist.summary.vdphl01_staleness_boundary_date})`,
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
