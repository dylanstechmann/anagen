#!/usr/bin/env node
/**
 * Pure-ESM offline owner review refresh checklist & candidate trial-record validator for anagen.
 *
 * Strictly read-only against docs/index.html, docs/atlas.js, docs/data/*.json,
 * and docs/programs/*.json with ZERO network calls and ZERO dynamic evaluation.
 *
 * AI-assisted personal hobby and learning project. Research map of hair-follicle
 * and tooth mini-organ regeneration only; not medical or dental advice and not a
 * treatment stack. Human owner approval and primary-source verification are required
 * before modifying any clinical or trial row.
 */

import {
  existsSync,
  lstatSync,
  mkdirSync,
  readFileSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";

import {
  MAX_AGE_DAYS,
  REPO_ROOT,
  UPCOMING_STALENESS_WARNING_DAYS,
  addDaysIso,
  assertSafeOutputPath,
  canonicalJson,
  canonicalJsonBytes,
  compareCodePoints,
  daysBetweenIso,
  extractConstArrayBlock,
  fileProvenance,
  loadDataRecordsById,
  parseConstArrayBlock,
  parseScopeCards,
  parseStrictIsoDate,
  sha256Bytes,
  sortObjectKeys,
  todayUtcIso,
  validateAuditUrl,
  validateProgramRecordSchema,
  validateTrialRecordSchema,
} from "./audit-catalog-freshness.mjs";
import { buildStalenessReport, isMainModule, parseDate } from "./source-staleness.mjs";

export { REPO_ROOT };
/** @deprecated Archived settlement-007 v1 snapshot date; CLI defaults to `todayUtcIso()`. */
export const DEFAULT_AS_OF_DATE = "2026-12-02";
/** @deprecated Archived settlement-007 v1 snapshot path; CLI `--emit`/`--check` require an explicit path. */
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-007",
  "owner-review-refresh-checklist.json",
);
export const DEFAULT_SCHEMA_PATH = join(REPO_ROOT, "docs", "data", "trial-record.schema.json");
export const CHECKLIST_SCHEMA = "anagen-owner-review-refresh-checklist/2";
export const SCENARIO_ID = "settlement-007-operations-v5";
export const MAX_CANDIDATE_BYTES = 1024 * 1024;

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NCT_ID_RE = /^NCT\d{8}$/;
const FORBIDDEN_ATLAS_REPO = ["geroscience", "compound", "atlas"].join("-");
const FORBIDDEN_HOST_PREFIX = ["", "workspace", ""].join("/");
const FORBIDDEN_HOST_EXACT = ["", "workspace"].join("/");

function scanRecursiveStrings(value, pathLabel, onString) {
  if (typeof value === "string") {
    onString(value, pathLabel);
    return;
  }
  if (Array.isArray(value)) {
    for (let i = 0; i < value.length; i += 1) {
      scanRecursiveStrings(value[i], `${pathLabel}[${i}]`, onString);
    }
    return;
  }
  if (value !== null && typeof value === "object") {
    for (const [key, item] of Object.entries(value)) {
      onString(key, `${pathLabel}.<key:${key}>`);
      scanRecursiveStrings(item, `${pathLabel}.${key}`, onString);
    }
  }
}

function extractInlineReviewDate(reviewValue, label) {
  if (reviewValue === null || reviewValue === undefined) {
    return null;
  }
  if (typeof reviewValue === "object" && !Array.isArray(reviewValue)) {
    if (typeof reviewValue.date !== "string" || !reviewValue.date.trim()) {
      return null;
    }
    const dateStr = reviewValue.date.trim();
    try {
      parseStrictIsoDate(dateStr);
      return dateStr;
    } catch {
      return null;
    }
  }
  throw new Error(`${label}: unsupported review field type`);
}

function collectRegistryIds(obj) {
  const ids = [];
  if (Array.isArray(obj?.registryIds)) {
    for (const r of obj.registryIds) {
      if (typeof r?.id === "string" && NCT_ID_RE.test(r.id)) ids.push(r.id);
    }
  }
  if (Array.isArray(obj?.review?.registryIds)) {
    for (const r of obj.review.registryIds) {
      if (typeof r?.id === "string" && NCT_ID_RE.test(r.id)) ids.push(r.id);
    }
  }
  return [...new Set(ids)].sort(compareCodePoints);
}

function parseAtlasSection(
  atlasJs,
  constName,
  dataRecordsById,
  {
    requireId = false,
    preferCompareName = false,
    invalidNonFutureRecordIds = new Set(),
    unresolvedDataKeys = [],
  } = {},
) {
  const block = extractConstArrayBlock(atlasJs, constName);
  const rows = parseConstArrayBlock(block, constName);
  if (rows.length === 0) {
    throw new Error(`${constName}: parsed 0 entries`);
  }

  return rows.map((row, index) => {
    if (!row || typeof row !== "object" || Array.isArray(row)) {
      throw new Error(`${constName}[${index}]: expected object entry`);
    }
    const dataKey = typeof row.dataKey === "string" && row.dataKey.trim() ? row.dataKey.trim() : null;
    const dataInfo = dataKey ? dataRecordsById.get(dataKey) ?? null : null;

    if (dataKey && !dataInfo) {
      unresolvedDataKeys.push({
        data_key: dataKey,
        index,
        section: constName,
        title: typeof row.name === "string" ? row.name : "",
      });
    }

    if (dataInfo) {
      const isInvalidBacking = invalidNonFutureRecordIds.has(dataInfo.record.id);
      const reviewDate = isInvalidBacking
        ? null
        : extractInlineReviewDate(
            dataInfo.record.review,
            `${constName}[${index}] (${dataInfo.relPath})`,
          );
      const title =
        preferCompareName && typeof dataInfo.record.compareName === "string"
          ? dataInfo.record.compareName
          : typeof dataInfo.record.name === "string"
            ? dataInfo.record.name
            : String(row.name ?? "");
      return {
        dynamic_source: dataInfo.relPath,
        id: typeof row.id === "string" ? row.id : dataInfo.record.id ?? null,
        index,
        registry_ids: isInvalidBacking ? [] : collectRegistryIds(dataInfo.record),
        review_date: reviewDate,
        section: constName,
        title,
      };
    }

    const id = typeof row.id === "string" && row.id.trim() ? row.id.trim() : null;
    const title = typeof row.name === "string" && row.name.trim() ? row.name.trim() : null;
    if (!title || (requireId && !id)) {
      throw new Error(`${constName}[${index}]: missing ${requireId ? "id or name" : "name"}`);
    }
    const reviewDate = dataKey ? null : extractInlineReviewDate(row.review, `${constName}[${index}]`);
    return {
      dynamic_source: null,
      id,
      index,
      registry_ids: dataKey ? [] : collectRegistryIds(row),
      review_date: reviewDate,
      section: constName,
      title,
    };
  });
}

function summarizeSectionDates(entries, sectionName, asOfDate) {
  const countsByDate = {};
  let unverifiedCount = 0;

  for (const entry of entries) {
    if (entry.review_date === null || entry.review_date === undefined) {
      unverifiedCount += 1;
      continue;
    }
    countsByDate[entry.review_date] = (countsByDate[entry.review_date] ?? 0) + 1;
  }

  const sortedDates = Object.keys(countsByDate).sort(compareCodePoints);
  const oldestReviewDate = sortedDates[0] ?? null;
  const daysOld = oldestReviewDate !== null ? daysBetweenIso(oldestReviewDate, asOfDate) : null;
  const stalenessBoundaryDate =
    oldestReviewDate !== null ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS) : null;
  const firstStaleDate =
    oldestReviewDate !== null ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS + 1) : null;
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
    unverified_count: unverifiedCount,
    verified_count: entries.length - unverifiedCount,
  };
}

function makeDeadlineWindow(reviewDate, asOfDate) {
  const daysOld = daysBetweenIso(reviewDate, asOfDate);
  const boundary = addDaysIso(reviewDate, MAX_AGE_DAYS);
  const firstStale = addDaysIso(reviewDate, MAX_AGE_DAYS + 1);
  const daysRemaining = MAX_AGE_DAYS - daysOld;
  const state = daysOld < 0 ? "UNVERIFIED" : daysOld > MAX_AGE_DAYS ? "STALE" : "FRESH";
  const urgency =
    state === "UNVERIFIED"
      ? "invalid_future_review_date"
      : state === "STALE"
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
}

function formatDeadlineNote({
  reviewDate,
  asOfDate,
  windowInfo,
  atlasEntries,
  dataRecords,
}) {
  const totalCount = atlasEntries.length + dataRecords.length;
  const parts = [];
  if (atlasEntries.length > 0) {
    parts.push(`${atlasEntries.length} atlas entry/entries`);
  }
  if (dataRecords.length > 0) {
    parts.push(
      `${dataRecords.length} data record(s) (${dataRecords.map((r) => r.source_file).join(", ")})`,
    );
  }
  const scopeDesc = parts.length > 0 ? parts.join(" and ") : `${totalCount} item(s)`;

  if (windowInfo.state === "UNVERIFIED") {
    return (
      `${scopeDesc} carry future review date ${reviewDate} relative to as-of date ${asOfDate} ` +
      `(UNVERIFIED; verify system clock or pass --as-of >= ${reviewDate}).`
    );
  }
  if (windowInfo.days_until_staleness_boundary >= 0) {
    return (
      `${scopeDesc} reviewed on ${reviewDate} reach the ${MAX_AGE_DAYS}-day staleness boundary ` +
      `on ${windowInfo.staleness_boundary_date} (${windowInfo.days_until_staleness_boundary} days ` +
      `remaining as of ${asOfDate}; STALE on ${windowInfo.first_stale_date}).`
    );
  }
  return (
    `${scopeDesc} reviewed on ${reviewDate} passed the ${MAX_AGE_DAYS}-day staleness boundary ` +
    `on ${windowInfo.staleness_boundary_date} (${Math.abs(windowInfo.days_until_staleness_boundary)} ` +
    `days overdue as of ${asOfDate}; STALE since ${windowInfo.first_stale_date}).`
  );
}

/** Build the deterministic owner review refresh checklist strictly read-only. */
export function buildOwnerReviewRefreshChecklist({
  repoRoot = REPO_ROOT,
  asOfDate = todayUtcIso(),
} = {}) {
  const asOfUtc = parseStrictIsoDate(asOfDate);

  const schemaRel = "docs/data/trial-record.schema.json";
  const programSchemaRel = "docs/programs/program-record.schema.json";
  const atlasRel = "docs/atlas.js";
  const registryRel = "examples/settlement-006/registry-check-2026-12-02.json";

  const schema = JSON.parse(readFileSync(join(repoRoot, schemaRel), "utf8"));
  const programSchema = existsSync(join(repoRoot, programSchemaRel))
    ? JSON.parse(readFileSync(join(repoRoot, programSchemaRel), "utf8"))
    : null;
  const atlasJs = readFileSync(join(repoRoot, atlasRel), "utf8");
  const dataRecordsById = loadDataRecordsById(repoRoot);
  const trialEntries = [...dataRecordsById.values()]
    .filter((entry) => entry.kind === "trial")
    .sort((a, b) => compareCodePoints(a.relPath, b.relPath));
  const programEntries = [...dataRecordsById.values()]
    .filter((entry) => entry.kind === "program")
    .sort((a, b) => compareCodePoints(a.relPath, b.relPath));
  const registrySnapshot = existsSync(join(repoRoot, registryRel))
    ? JSON.parse(readFileSync(join(repoRoot, registryRel), "utf8"))
    : { studies: [] };

  // Validate trial and program records FIRST so invalid non-future records cannot
  // inflate verified counts or emit FRESH deadlines on linked docs/atlas.js rows.
  const trialRecordSummaries = {};
  const validatedTrialRecords = trialEntries.map(({ record, relPath }) => {
    const preflight = validateCandidateTrialRecord(record, { asOfDate, schema });
    const hasValidDate = preflight.days_old !== null;
    const reviewDate = typeof record.review?.date === "string" ? record.review.date : null;
    const win = hasValidDate && reviewDate ? makeDeadlineWindow(reviewDate, asOfDate) : null;
    trialRecordSummaries[record.id] = {
      days_old: preflight.days_old,
      days_until_staleness_boundary: preflight.days_until_staleness_boundary,
      errors: preflight.errors,
      first_stale_date: preflight.first_stale_date,
      preflight_status: preflight.status,
      review_date: reviewDate,
      source_file: relPath,
      staleness_boundary_date: preflight.staleness_boundary_date,
      state: preflight.state,
    };
    return {
      days_old: preflight.days_old,
      has_valid_date: hasValidDate,
      id: record.id,
      is_verified: hasValidDate && preflight.state !== "UNVERIFIED",
      name: record.name,
      preflight_status: preflight.status,
      record,
      registry_ids: (record.registryIds ?? [])
        .map((r) => r.id)
        .filter((id) => typeof id === "string" && NCT_ID_RE.test(id))
        .sort(compareCodePoints),
      review_date: reviewDate,
      source_file: relPath,
      staleness_boundary_date: preflight.staleness_boundary_date,
      state: preflight.state,
      window: win,
    };
  });

  // Validate every preclinical/non-registry program record via buildStalenessReport + schema + URL checks.
  const programRecordSummaries = {};
  const programRecords = programEntries.map(({ record: entry, relPath }) => {
    const staleness = buildStalenessReport([], asOfUtc, { programRecords: [entry] }).results[0];
    const errors = [];
    if (programSchema) {
      errors.push(...validateProgramRecordSchema(entry, programSchema));
    }
    scanRecursiveStrings(entry, "program", (str, loc) => {
      if (str.includes(FORBIDDEN_HOST_PREFIX) || str.trim() === FORBIDDEN_HOST_EXACT) {
        errors.push(`${loc}: must not contain host workspace path`);
      }
      if (str.toLowerCase().includes(FORBIDDEN_ATLAS_REPO)) {
        errors.push(`${loc}: forbidden external compound-atlas coupling detected`);
      }
    });
    const seenUrls = new Set();
    if (Array.isArray(entry.review?.sources)) {
      entry.review.sources.forEach((src, idx) => {
        const urlCheck = validateAuditUrl(src?.url, src?.label ?? "");
        if (!urlCheck.valid) {
          errors.push(
            `review.sources[${idx}].url: invalid HTTPS URL (${urlCheck.reasons.join(", ")})`,
          );
        } else if (seenUrls.has(src.url)) {
          errors.push(`review.sources[${idx}].url: duplicate URL ${src.url}`);
        } else {
          seenUrls.add(src.url);
        }
      });
    }
    if (staleness.state === "UNVERIFIED") {
      errors.push(
        `staleness: UNVERIFIED (${staleness.reasons.join(", ") || "invalid review metadata"})`,
      );
    }

    const dedupErrors = [...new Set(errors)].sort(compareCodePoints);
    const hasValidDate = staleness.daysOld !== null;
    const rawDate = typeof entry.review?.date === "string" ? entry.review.date : null;
    const effectiveState = dedupErrors.length > 0 ? "UNVERIFIED" : staleness.state;
    const boundaryDate = hasValidDate && rawDate ? addDaysIso(rawDate, MAX_AGE_DAYS) : null;
    const firstStaleDate = hasValidDate && rawDate ? addDaysIso(rawDate, MAX_AGE_DAYS + 1) : null;
    const daysRemaining = hasValidDate ? MAX_AGE_DAYS - staleness.daysOld : null;
    const preflightStatus =
      dedupErrors.length > 0
        ? "INVALID"
        : effectiveState === "STALE"
          ? "STALE"
          : "PROGRAM_RECORD";

    programRecordSummaries[entry.id] = {
      days_old: staleness.daysOld,
      days_until_staleness_boundary: daysRemaining,
      errors: dedupErrors,
      first_stale_date: firstStaleDate,
      preflight_status: preflightStatus,
      review_date: rawDate,
      source_file: relPath,
      staleness_boundary_date: boundaryDate,
      state: effectiveState,
    };

    return {
      days_old: staleness.daysOld,
      has_valid_date: hasValidDate,
      id: entry.id,
      is_verified: hasValidDate && effectiveState !== "UNVERIFIED",
      name: entry.name ?? entry.id,
      preflight_status: preflightStatus,
      registry_ids: collectRegistryIds(entry),
      review_date: rawDate,
      source_file: relPath,
      staleness_boundary_date: boundaryDate,
      state: effectiveState,
      window: hasValidDate && rawDate ? makeDeadlineWindow(rawDate, asOfDate) : null,
    };
  });

  // Records failing non-future validation (e.g. schema/URL/hygiene errors) are excluded from
  // verified counts and FRESH deadline buckets; future-dated records stay in deadline buckets
  // so `invalid_future_review_date` warnings remain visible.
  const invalidNonFutureRecordIds = new Set(
    [...validatedTrialRecords, ...programRecords]
      .filter((r) => r.state === "UNVERIFIED" && (r.days_old === null || r.days_old >= 0))
      .map((r) => r.id),
  );

  const unresolvedDataKeys = [];
  const pipelineEntries = parseAtlasSection(atlasJs, "pipeline", dataRecordsById, {
    invalidNonFutureRecordIds,
    unresolvedDataKeys,
  });
  const hairCompareEntries = parseAtlasSection(atlasJs, "hairCompareTrials", dataRecordsById, {
    requireId: true,
    preferCompareName: true,
    invalidNonFutureRecordIds,
    unresolvedDataKeys,
  });
  const toothPipeEntries = parseAtlasSection(atlasJs, "toothPipe", dataRecordsById, {
    invalidNonFutureRecordIds,
    unresolvedDataKeys,
  });
  const toothCompareEntries = parseAtlasSection(atlasJs, "toothCompareTrials", dataRecordsById, {
    requireId: true,
    preferCompareName: true,
    invalidNonFutureRecordIds,
    unresolvedDataKeys,
  });

  const baldScopeEntries = parseScopeCards(
    extractConstArrayBlock(atlasJs, "baldScope"),
    "baldScope",
  ).map((card) => ({
    dynamic_source: null,
    id: null,
    index: card.card_index,
    registry_ids: [],
    review_date: card.review_date,
    section: "baldScope",
    title: card.title,
  }));
  const regenScopeEntries = parseScopeCards(
    extractConstArrayBlock(atlasJs, "regenScope"),
    "regenScope",
  ).map((card) => ({
    dynamic_source: null,
    id: null,
    index: card.card_index,
    registry_ids: [],
    review_date: card.review_date,
    section: "regenScope",
    title: card.title,
  }));

  const allAtlasEntries = [
    ...pipelineEntries,
    ...hairCompareEntries,
    ...baldScopeEntries,
    ...regenScopeEntries,
    ...toothPipeEntries,
    ...toothCompareEntries,
  ];

  const verifiedAtlasEntries = allAtlasEntries.filter((entry) => entry.review_date !== null);
  const unverifiedAtlasEntries = allAtlasEntries
    .filter((entry) => entry.review_date === null)
    .sort((a, b) => {
      const secCmp = compareCodePoints(a.section, b.section);
      return secCmp !== 0 ? secCmp : a.index - b.index;
    });

  // Group all entries with valid calendar review dates dynamically by review_date.
  const groupsByDate = new Map();
  const ensureGroup = (reviewDate) => {
    if (!groupsByDate.has(reviewDate)) {
      groupsByDate.set(reviewDate, { atlasEntries: [], dataRecords: [] });
    }
    return groupsByDate.get(reviewDate);
  };

  for (const entry of verifiedAtlasEntries) {
    ensureGroup(entry.review_date).atlasEntries.push(entry);
  }
  for (const rec of [...validatedTrialRecords, ...programRecords]) {
    if (rec.has_valid_date && rec.review_date && !invalidNonFutureRecordIds.has(rec.id)) {
      ensureGroup(rec.review_date).dataRecords.push(rec);
    }
  }

  const sortedReviewDates = [...groupsByDate.keys()].sort(compareCodePoints);
  const deadlinesByReviewDate = {};
  const upcomingDeadlines = sortedReviewDates.map((reviewDate) => {
    const group = groupsByDate.get(reviewDate);
    const atlasEntriesSorted = [...group.atlasEntries].sort((a, b) => {
      const secCmp = compareCodePoints(a.section, b.section);
      return secCmp !== 0 ? secCmp : a.index - b.index;
    });
    const dataRecordsSorted = [...group.dataRecords].sort((a, b) =>
      compareCodePoints(a.id, b.id),
    );
    const sections = {};
    for (const entry of atlasEntriesSorted) {
      sections[entry.section] = (sections[entry.section] ?? 0) + 1;
    }
    const registryIds = [
      ...new Set([
        ...atlasEntriesSorted.flatMap((e) => e.registry_ids),
        ...dataRecordsSorted.flatMap((r) => r.registry_ids),
      ]),
    ].sort(compareCodePoints);
    const affectedFiles = [
      ...new Set([
        ...(atlasEntriesSorted.length > 0 ? [atlasRel] : []),
        ...dataRecordsSorted.map((r) => r.source_file),
      ]),
    ].sort(compareCodePoints);
    const windowInfo = makeDeadlineWindow(reviewDate, asOfDate);

    const deadlineObj = sortObjectKeys({
      affected_files: affectedFiles,
      data_records: dataRecordsSorted.map((r) => ({
        id: r.id,
        name: r.name,
        preflight_status: r.preflight_status,
        registry_ids: r.registry_ids,
        review_date: r.review_date,
        source_file: r.source_file,
      })),
      deadline_id: `review-date-${reviewDate}`,
      entries: atlasEntriesSorted.map((e) => ({
        dynamic_source: e.dynamic_source,
        review_date: e.review_date,
        section: e.section,
        title: e.title,
      })),
      entry_count: atlasEntriesSorted.length + dataRecordsSorted.length,
      note: formatDeadlineNote({
        reviewDate,
        asOfDate,
        windowInfo,
        atlasEntries: atlasEntriesSorted,
        dataRecords: dataRecordsSorted,
      }),
      registry_ids: registryIds,
      sections: sortObjectKeys(sections),
      ...windowInfo,
    });
    deadlinesByReviewDate[reviewDate] = deadlineObj;
    return deadlineObj;
  });

  const studyByNct = new Map((registrySnapshot.studies ?? []).map((s) => [s.nct_id, s]));
  const registryPreEditChecks = [];
  for (const valRec of validatedTrialRecords) {
    const record = valRec.record;
    if (!record) continue;
    const reviewDate = valRec.review_date;
    const boundaryDate = valRec.staleness_boundary_date;
    const sourceFile = valRec.source_file;
    const deadlineId = valRec.has_valid_date && reviewDate ? `review-date-${reviewDate}` : null;
    const atlasSections = allAtlasEntries
      .filter((entry) => entry.dynamic_source === sourceFile)
      .map((entry) => `${atlasRel}#${entry.section}`);

    for (const reg of record.registryIds ?? []) {
      const snap = studyByNct.get(reg.id) ?? null;
      registryPreEditChecks.push({
        completion_date: snap?.completionDateStruct?.date ?? null,
        deadline_id: deadlineId,
        enrollment_count: snap?.enrollmentInfo?.count ?? null,
        enrollment_type: snap?.enrollmentInfo?.type ?? null,
        has_results: snap ? Boolean(snap.hasResults) : null,
        last_checked_utc: snap?.fetched_at_utc ?? null,
        last_update_post_date: snap?.lastUpdatePostDateStruct?.date ?? null,
        nct_id: reg.id,
        overall_status: snap?.overallStatus ?? record.status ?? null,
        owner_pre_edit_checks: [
          `Re-verify ${reg.id} (${reg.study}) in ClinicalTrials.gov v2 and primary sponsor disclosures before refreshing ${sourceFile} (review_date=${reviewDate ?? "none"}, staleness_boundary=${boundaryDate ?? "n/a"}).`,
          "Keep sponsor-reported endpoints distinct from registry status and peer-reviewed evidence; never upgrade status or approval without primary verification.",
          `Run \`node scripts/review-refresh-checklist.mjs --validate-candidate ${sourceFile} --as-of ${asOfDate}\` before replacing ${sourceFile}.`,
        ],
        phases: snap?.phases ? [...snap.phases] : [],
        primary_completion_date: snap?.primaryCompletionDateStruct?.date ?? null,
        program: snap?.program ?? record.name,
        snapshot_response_sha256: snap?.response_sha256 ?? null,
        study_label: snap?.study_label ?? reg.study,
        study_url: snap?.study_url ?? reg.url,
        target_file: sourceFile,
        target_sections: [sourceFile, ...new Set(atlasSections)],
      });
    }
  }
  registryPreEditChecks.sort((a, b) => compareCodePoints(a.nct_id, b.nct_id));

  const imminentDeadlines = upcomingDeadlines.filter(
    (d) =>
      d.urgency === "imminent_within_30_days" ||
      d.urgency === "stale_overdue" ||
      d.urgency === "invalid_future_review_date",
  );
  const earliestDeadline = upcomingDeadlines[0] ?? null;
  const latestDeadline = upcomingDeadlines[upcomingDeadlines.length - 1] ?? null;

  const pinnedInputs = [
    fileProvenance(repoRoot, atlasRel),
    fileProvenance(repoRoot, schemaRel),
    ...(existsSync(join(repoRoot, programSchemaRel))
      ? [fileProvenance(repoRoot, programSchemaRel)]
      : []),
    ...trialEntries.map((entry) => fileProvenance(repoRoot, entry.relPath)),
    ...programEntries.map((entry) => fileProvenance(repoRoot, entry.relPath)),
    ...(existsSync(join(repoRoot, registryRel)) ? [fileProvenance(repoRoot, registryRel)] : []),
  ];

  const candidatePreflightCommands = [
    ...trialEntries.map(
      (entry) =>
        `node scripts/review-refresh-checklist.mjs --validate-candidate ${entry.relPath} --as-of ${asOfDate}`,
    ),
    `SOURCE_STALENESS_AS_OF=${asOfDate} node scripts/source-staleness.mjs`,
  ];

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
    candidate_preflight_commands: candidatePreflightCommands,
    deadlines_by_review_date: sortObjectKeys(deadlinesByReviewDate),
    disclaimer:
      "AI-assisted personal hobby and learning pre-2027 owner review refresh checklist for anagen " +
      "(v2). Strictly read-only against docs/ with zero network calls. " +
      "Research map of hair-follicle and tooth mini-organ regeneration only; NOT medical or " +
      "dental advice and not a treatment stack. Human owner verification is required before any " +
      "docs/ edit. Standalone repository scope with zero external compound-atlas coupling.",
    generated_by: `node scripts/review-refresh-checklist.mjs --as-of ${asOfDate}`,
    human_owner_approval_required: true,
    max_age_days: MAX_AGE_DAYS,
    network_calls_made: 0,
    pinned_inputs: pinnedInputs,
    registry_pre_edit_checks: registryPreEditChecks,
    repo: "anagen",
    schema: CHECKLIST_SCHEMA,
    static_pages_untouched: true,
    summary: {
      deadline_group_count: upcomingDeadlines.length,
      earliest_days_remaining: earliestDeadline?.days_until_staleness_boundary ?? null,
      earliest_review_date: earliestDeadline?.review_date ?? null,
      earliest_staleness_boundary_date: earliestDeadline?.staleness_boundary_date ?? null,
      imminent_deadlines_within_30_days: imminentDeadlines.length,
      latest_review_date: latestDeadline?.review_date ?? null,
      latest_staleness_boundary_date: latestDeadline?.staleness_boundary_date ?? null,
      overdue_deadline_groups: upcomingDeadlines.filter((d) => d.state === "STALE").length,
      program_record_count: programEntries.length,
      program_records_summary: sortObjectKeys(programRecordSummaries),
      registry_studies_tracked: registryPreEditChecks.length,
      static_pages_untouched: true,
      trial_record_count: trialEntries.length,
      trial_records_summary: sortObjectKeys(trialRecordSummaries),
      unresolved_data_key_count: unresolvedDataKeys.length,
      unresolved_data_keys: unresolvedDataKeys,
      unverified_entry_count: unverifiedAtlasEntries.length,
      verified_entry_count:
        verifiedAtlasEntries.length +
        validatedTrialRecords.filter((r) => r.is_verified).length +
        programRecords.filter((r) => r.is_verified).length,
    },
    unverified_entries: unverifiedAtlasEntries.map((e) => ({
      id: e.id,
      index: e.index,
      section: e.section,
      title: e.title,
    })),
    upcoming_deadlines: upcomingDeadlines,
    warning_threshold_days: UPCOMING_STALENESS_WARNING_DAYS,
  });
}

/** Strictly validate a candidate trial-record object offline without modifying docs/. */
export function validateCandidateTrialRecord(
  candidate,
  {
    asOfDate = todayUtcIso(),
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

  scanRecursiveStrings(candidate, "candidate", (str, loc) => {
    if (str.includes(FORBIDDEN_HOST_PREFIX) || str.trim() === FORBIDDEN_HOST_EXACT) {
      errors.push(`${loc}: must not contain host workspace path`);
    }
    if (str.toLowerCase().includes(FORBIDDEN_ATLAS_REPO)) {
      errors.push(`${loc}: forbidden external compound-atlas coupling detected`);
    }
  });

  errors.push(...validateTrialRecordSchema(candidate, schema));

  const seenRegistryUrls = new Set();
  if (Array.isArray(candidate.registryIds)) {
    candidate.registryIds.forEach((entry, idx) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry)) return;
      const urlCheck = validateAuditUrl(entry.url, `Study ${entry.study}`);
      if (!urlCheck.valid) {
        errors.push(
          `schema.registryIds[${idx}].url: invalid HTTPS URL (${urlCheck.reasons.join(", ")})`,
        );
      } else if (seenRegistryUrls.has(entry.url)) {
        errors.push(`schema.registryIds[${idx}].url: duplicate URL ${entry.url}`);
      } else {
        seenRegistryUrls.add(entry.url);
      }
    });
  }

  let reviewTimeMs = NaN;
  const seenSourceUrls = new Set();
  if (candidate.review && typeof candidate.review === "object" && !Array.isArray(candidate.review)) {
    const rDate = candidate.review.date;
    if (typeof rDate === "string" && ISO_DATE_RE.test(rDate)) {
      try {
        const parsed = parseStrictIsoDate(rDate);
        reviewTimeMs = parsed.getTime();
        if (reviewTimeMs > asOfUtc.getTime()) {
          errors.push(`review.date (${rDate}) must be <= asOfDate (${asOfDate})`);
        }
      } catch {
        // Impossible calendar date already reported by validateTrialRecordSchema.
      }
    }

    const sources = candidate.review.sources;
    if (Array.isArray(sources)) {
      sources.forEach((src, idx) => {
        if (!src || typeof src !== "object" || Array.isArray(src)) return;
        const urlCheck = validateAuditUrl(src.url, src.label);
        if (!urlCheck.valid) {
          errors.push(
            `schema.review.sources[${idx}].url: invalid HTTPS URL (${urlCheck.reasons.join(", ")})`,
          );
        } else if (seenSourceUrls.has(src.url)) {
          errors.push(`schema.review.sources[${idx}].url: duplicate URL ${src.url}`);
        } else {
          seenSourceUrls.add(src.url);
        }
        const srcDateMs = parseDate(src.sourceDate, true);
        if (Number.isFinite(srcDateMs)) {
          if (srcDateMs > asOfUtc.getTime()) {
            errors.push(
              `schema.review.sources[${idx}].sourceDate (${src.sourceDate}) exceeds asOfDate (${asOfDate})`,
            );
          }
          if (Number.isFinite(reviewTimeMs) && srcDateMs > reviewTimeMs) {
            errors.push(
              `schema.review.sources[${idx}].sourceDate (${src.sourceDate}) exceeds review.date (${candidate.review.date})`,
            );
          }
        }
      });
    }
  }

  if (Array.isArray(candidate.milestones)) {
    candidate.milestones.forEach((ms, idx) => {
      if (!ms || typeof ms !== "object" || Array.isArray(ms)) return;
      if (typeof ms.sourceDate === "string" && ISO_DATE_RE.test(ms.sourceDate)) {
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
          // Impossible calendar date already reported by validateTrialRecordSchema.
        }
      }
    });
  }

  const nonStalenessErrorCount = errors.length;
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
  const effectiveState = nonStalenessErrorCount > 0 ? "UNVERIFIED" : staleness.state;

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
    state: effectiveState,
    status: errors.length === 0 ? "VALID" : "INVALID",
  });
}

/** Load and validate a candidate trial-record JSON file from disk (read-only). */
export function validateCandidateTrialRecordFile(
  filePath,
  { asOfDate = todayUtcIso(), schemaPath = DEFAULT_SCHEMA_PATH } = {},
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
  asOfDate = todayUtcIso(),
  outPath,
} = {}) {
  if (!outPath) {
    throw new Error("emitOwnerReviewRefreshChecklist requires an explicit outPath");
  }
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

const USAGE_TEXT = `Usage: node scripts/review-refresh-checklist.mjs [options]

Modes (default: live JSON report to stdout):
  --emit --out <path>              Write canonical JSON checklist to <path>
  --check --out <path>             Verify <path> matches freshly built checklist bytes
  --validate-candidate <path>      Validate a candidate trial-record JSON offline

Options:
  --as-of <YYYY-MM-DD>             Reference UTC date (defaults to today's UTC date)
  --schema <path>                  Override trial-record schema path (--validate-candidate only)
  -h, --help                       Show this help text
`;

export function parseCliArgs(argv) {
  let mode = "report";
  let modeExplicit = false;
  let outExplicit = false;
  let help = false;
  let asOfDate = todayUtcIso();
  let outPath = null;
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
    if (arg === "-h" || arg === "--help") {
      help = true;
    } else if (arg === "--emit") {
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
      outExplicit = true;
      i += 1;
    } else if (arg.startsWith("--out=")) {
      if (seen.has("--out")) throw new Error("duplicate flag: --out");
      seen.add("--out");
      const val = arg.slice("--out=".length);
      if (!val) throw new Error("--out requires a path argument");
      outPath = resolve(val);
      outExplicit = true;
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
      const val = arg.slice("--schema=".length);
      if (!val) throw new Error("--schema requires a path argument");
      schemaPath = resolve(val);
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  if (help) {
    return { asOfDate, candidatePath, help: true, mode, outExplicit, outPath, schemaPath };
  }
  if (!modeExplicit && outExplicit) {
    mode = "emit";
  }
  parseStrictIsoDate(asOfDate);
  if ((mode === "emit" || mode === "check") && !outExplicit) {
    throw new Error(`--${mode} requires an explicit --out <path>`);
  }
  return { asOfDate, candidatePath, help: false, mode, outExplicit, outPath, schemaPath };
}

function main(argv = process.argv.slice(2)) {
  const { asOfDate, candidatePath, help, mode, outPath, schemaPath } = parseCliArgs(argv);
  if (help) {
    process.stdout.write(USAGE_TEXT);
    return;
  }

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
      `OK: ${outPath} (imminent_deadlines=${checklist.summary.imminent_deadlines_within_30_days}, earliest=${checklist.summary.earliest_staleness_boundary_date}, bytes=${committed.length}, sha256=${sha256Bytes(committed)})`,
    );
    return;
  }

  if (mode === "report") {
    const checklist = buildOwnerReviewRefreshChecklist({ asOfDate });
    process.stdout.write(canonicalJson(checklist));
    return;
  }

  const result = emitOwnerReviewRefreshChecklist({ asOfDate, outPath });
  console.log(
    `Wrote ${result.outPath} (${result.bytes} bytes, sha256=${result.sha256}, earliest=${result.checklist.summary.earliest_staleness_boundary_date})`,
  );
}

if (isMainModule(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
  }
}
