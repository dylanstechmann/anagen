#!/usr/bin/env node
/**
 * Pure-ESM offline catalog provenance & freshness audit for anagen (settlement-005).
 *
 * Zero network calls. Audits opened-source HTTPS URL syntax, duplicate/placeholder
 * hygiene, and geroscience-compound-atlas decoupling across docs/atlas.js
 * (baldScope + regenScope + static pipeline rows) and evaluates docs/data/vdphl01.json
 * review-age freshness against a deterministic reference date using source-staleness.mjs.
 *
 * AI-assisted personal hobby and learning project. Research map of hair-follicle
 * and tooth mini-organ regeneration only; not medical or dental advice and not a
 * treatment stack. Offline URL syntax checks do not verify live reachability or
 * certify clinical claims, and no trial phases, enrollments, or statuses are
 * fabricated or upgraded.
 */

import { createHash } from "node:crypto";
import {
  existsSync,
  lstatSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  realpathSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { buildStalenessReport, loadTrialRecords } from "./source-staleness.mjs";

export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
export const DEFAULT_AS_OF_DATE = "2026-12-02";
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-005",
  "catalog-freshness-audit.json",
);
export const AUDIT_SCHEMA = "anagen-catalog-freshness-audit/1";
export const MAX_AGE_DAYS = 90;
export const UPCOMING_STALENESS_WARNING_DAYS = 30;

const MS_PER_DAY = 86_400_000;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const NCT_ID_RE = /^NCT\d{8}$/;

const PLACEHOLDER_HOSTS = new Set([
  "example.com",
  "example.org",
  "example.net",
  "localhost",
  "127.0.0.1",
  "0.0.0.0",
  "placeholder.com",
  "placeholder.org",
  "todo.invalid",
]);

const PLACEHOLDER_HOST_SUFFIXES = [".invalid", ".test", ".local", ".localhost", ".example"];

const PLACEHOLDER_TOKEN_RE =
  /(?:\b(?:todo|tbd|fixme|placeholder|changeme|xxx)\b|\{\{|\}\}|\$\{|<\s*url\s*>|\.\.\.)/i;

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

export function parseStrictIsoDate(dateStr) {
  if (typeof dateStr !== "string" || !ISO_DATE_RE.test(dateStr)) {
    throw new Error(`invalid ISO date (expected YYYY-MM-DD): ${String(dateStr)}`);
  }
  const ms = Date.parse(`${dateStr}T00:00:00Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== dateStr) {
    throw new Error(`impossible calendar date: ${dateStr}`);
  }
  return new Date(ms);
}

export function addDaysIso(dateStr, days) {
  const base = parseStrictIsoDate(dateStr);
  return new Date(base.getTime() + days * MS_PER_DAY).toISOString().slice(0, 10);
}

export function daysBetweenIso(earlierDateStr, laterDateStr) {
  const earlier = parseStrictIsoDate(earlierDateStr);
  const later = parseStrictIsoDate(laterDateStr);
  return Math.floor((later.getTime() - earlier.getTime()) / MS_PER_DAY);
}

export function validateAuditUrl(rawUrl, label = null) {
  const reasons = [];
  let host = null;

  if (typeof rawUrl !== "string" || !rawUrl.trim()) {
    return { valid: false, url: String(rawUrl ?? ""), host: null, reasons: ["empty_or_non_string_url"] };
  }
  if (rawUrl !== rawUrl.trim() || /\s/.test(rawUrl)) {
    reasons.push("url_contains_whitespace");
  }
  if (rawUrl.includes(["", "workspace", ""].join("/"))) {
    reasons.push("host_workspace_path_leak");
  }
  if (PLACEHOLDER_TOKEN_RE.test(rawUrl)) {
    reasons.push("broken_or_placeholder_token");
  }
  if (/geroscience-compound-atlas/i.test(rawUrl)) {
    reasons.push("forbidden_geroscience_compound_atlas_coupling");
  }

  let parsed = null;
  try {
    parsed = new URL(rawUrl);
  } catch {
    reasons.push("invalid_url_syntax");
  }

  if (parsed) {
    host = parsed.hostname.toLowerCase();
    if (parsed.protocol !== "https:") {
      reasons.push("non_https_protocol");
    }
    if (!host || !host.includes(".") || host.startsWith(".") || host.endsWith(".")) {
      reasons.push("invalid_or_unqualified_hostname");
    }
    if (
      PLACEHOLDER_HOSTS.has(host) ||
      PLACEHOLDER_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
    ) {
      reasons.push("placeholder_or_local_hostname");
    }
    if (parsed.username || parsed.password) {
      reasons.push("embedded_url_credentials");
    }
  }

  if (label !== null) {
    if (typeof label !== "string" || !label.trim()) {
      reasons.push("empty_anchor_label");
    } else if (PLACEHOLDER_TOKEN_RE.test(label)) {
      reasons.push("placeholder_anchor_label");
    }
  }

  return {
    valid: reasons.length === 0,
    url: rawUrl,
    host,
    reasons: [...new Set(reasons)].sort(compareCodePoints),
  };
}

export function extractConstArrayBlock(sourceText, constName) {
  const marker = `const ${constName} = [`;
  const start = sourceText.indexOf(marker);
  if (start === -1) {
    throw new Error(`could not find ${marker} in docs/atlas.js`);
  }
  const end = sourceText.indexOf("];", start);
  if (end === -1) {
    throw new Error(`could not find closing ]; for ${constName} in docs/atlas.js`);
  }
  return sourceText.slice(start, end + 2);
}

export function parseScopeCards(scopeBlock, scopeName) {
  const cardMatches = [
    ...scopeBlock.matchAll(
      /title:\s*"([^"]+)"[\s\S]*?review:\s*\n?\s*'(<p class="faint">[\s\S]*?<\/p>)'/g,
    ),
  ];
  const reviewCount = (scopeBlock.match(/\breview:/g) ?? []).length;
  if (cardMatches.length === 0 || cardMatches.length !== reviewCount) {
    throw new Error(
      `${scopeName}: parsed ${cardMatches.length} cards, expected ${reviewCount} review fields`,
    );
  }

  return cardMatches.map((match, index) => {
    const title = match[1];
    const reviewHtml = match[2];
    const dateMatch = reviewHtml.match(/Reviewed on (\d{4}-\d{2}-\d{2})/);
    const anchors = [...reviewHtml.matchAll(/<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map(
      (anchorMatch) => ({
        url: anchorMatch[1],
        label: anchorMatch[2],
      }),
    );
    return {
      card_index: index,
      title,
      review_date: dateMatch ? dateMatch[1] : null,
      anchors,
    };
  });
}

export function auditScopeSection(scopeBlock, scopeName, asOfDate) {
  const cards = parseScopeCards(scopeBlock, scopeName);
  const allOccurrences = [];
  const urlCounts = new Map();
  const withinCardDuplicates = [];
  const invalidUrls = [];
  const placeholderUrls = [];
  const geroscienceHits = [];
  const reviewDates = new Set();
  const missingReviewDateCards = [];

  for (const card of cards) {
    if (!card.review_date) {
      missingReviewDateCards.push(card.title);
    } else {
      parseStrictIsoDate(card.review_date);
      reviewDates.add(card.review_date);
    }
    if (card.anchors.length === 0) {
      invalidUrls.push({
        card_title: card.title,
        reasons: ["card_missing_opened_source_links"],
        url: "",
      });
    }

    const seenInCard = new Set();
    for (const anchor of card.anchors) {
      allOccurrences.push(anchor.url);
      urlCounts.set(anchor.url, (urlCounts.get(anchor.url) ?? 0) + 1);

      if (seenInCard.has(anchor.url)) {
        withinCardDuplicates.push({
          card_title: card.title,
          url: anchor.url,
        });
      }
      seenInCard.add(anchor.url);

      const check = validateAuditUrl(anchor.url, anchor.label);
      if (!check.valid) {
        invalidUrls.push({
          card_title: card.title,
          reasons: check.reasons,
          url: anchor.url,
        });
        if (
          check.reasons.includes("broken_or_placeholder_token") ||
          check.reasons.includes("placeholder_or_local_hostname") ||
          check.reasons.includes("placeholder_anchor_label")
        ) {
          placeholderUrls.push(anchor.url);
        }
        if (check.reasons.includes("forbidden_geroscience_compound_atlas_coupling")) {
          geroscienceHits.push(anchor.url);
        }
      }
    }
  }

  const uniqueUrls = [...urlCounts.keys()].sort(compareCodePoints);
  const crossCardReusedUrls = [...urlCounts.entries()]
    .filter(([, count]) => count > 1)
    .sort((a, b) => compareCodePoints(a[0], b[0]))
    .map(([url, occurrence_count]) => ({ occurrence_count, url }));

  const sortedReviewDates = [...reviewDates].sort(compareCodePoints);
  const oldestReviewDate = sortedReviewDates[0] ?? null;
  const daysOld = oldestReviewDate ? daysBetweenIso(oldestReviewDate, asOfDate) : null;
  const stalenessBoundaryDate = oldestReviewDate ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS) : null;
  const firstStaleDate = oldestReviewDate ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS + 1) : null;
  const daysUntilStalenessBoundary =
    daysOld !== null ? MAX_AGE_DAYS - daysOld : null;
  const reviewState =
    missingReviewDateCards.length > 0 || daysOld === null || daysOld < 0
      ? "UNVERIFIED"
      : daysOld > MAX_AGE_DAYS
        ? "STALE"
        : "FRESH";

  return {
    card_count: cards.length,
    cross_card_reused_url_count: crossCardReusedUrls.length,
    cross_card_reused_urls: crossCardReusedUrls,
    days_old: daysOld,
    days_until_staleness_boundary: daysUntilStalenessBoundary,
    first_stale_date: firstStaleDate,
    geroscience_coupling_hits: [...new Set(geroscienceHits)].sort(compareCodePoints),
    invalid_url_count: invalidUrls.length,
    invalid_urls: invalidUrls,
    missing_review_date_cards: missingReviewDateCards,
    placeholder_url_count: new Set(placeholderUrls).size,
    review_dates: sortedReviewDates,
    review_state: reviewState,
    scope_name: scopeName,
    staleness_boundary_date: stalenessBoundaryDate,
    total_citation_occurrences: allOccurrences.length,
    unique_url_count: uniqueUrls.length,
    unique_urls: uniqueUrls,
    valid_unique_url_count: uniqueUrls.filter((u) => validateAuditUrl(u).valid).length,
    within_card_duplicate_count: withinCardDuplicates.length,
    within_card_duplicates: withinCardDuplicates,
  };
}

function auditPipelineTransparency(atlasJs) {
  const hairBlock = extractConstArrayBlock(atlasJs, "pipeline");
  const toothBlock = extractConstArrayBlock(atlasJs, "toothPipe");

  const hairRows = hairBlock
    .split("\n")
    .filter((line) => /^\s+\[/.test(line));
  const toothRows = toothBlock
    .split("\n")
    .filter((line) => /^\s+\[/.test(line));

  const hairAnchors = [...hairBlock.matchAll(/<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map(
    (m) => ({ url: m[1], label: m[2] }),
  );
  const toothAnchors = [...toothBlock.matchAll(/<a\s+href="([^"]+)"[^>]*>([^<]*)<\/a>/g)].map(
    (m) => ({ url: m[1], label: m[2] }),
  );

  const allAnchors = [...hairAnchors, ...toothAnchors];
  const uniqueUrls = [...new Set(allAnchors.map((a) => a.url))].sort(compareCodePoints);
  const invalidUrls = allAnchors
    .map((a) => validateAuditUrl(a.url, a.label))
    .filter((check) => !check.valid)
    .map((check) => ({ reasons: check.reasons, url: check.url }));

  const hairStaticLinkedRows = hairRows.filter((line) => line.includes("<a href=")).length;
  const hairJsonBackedRows = hairRows.filter((line) => line.includes("vdphl01Review(")).length;
  const hairUnlinkedRows = hairRows.length - hairStaticLinkedRows - hairJsonBackedRows;
  const toothStaticLinkedRows = toothRows.filter((line) => line.includes("<a href=")).length;
  const toothUnlinkedRows = toothRows.length - toothStaticLinkedRows;

  return {
    hair_pipeline_rows: hairRows.length,
    hair_pipeline_static_linked_rows: hairStaticLinkedRows,
    hair_pipeline_unlinked_rows: hairUnlinkedRows,
    hair_pipeline_vdphl01_json_backed_rows: hairJsonBackedRows,
    invalid_url_count: invalidUrls.length,
    invalid_urls: invalidUrls,
    note: "Unlinked pipeline rows render in docs/atlas.js as 'Unverified · no linked source is attached to this record.' No row or trial status is modified or fabricated by this offline audit.",
    static_pipeline_unique_url_count: uniqueUrls.length,
    static_pipeline_unique_urls: uniqueUrls,
    tooth_pipeline_rows: toothRows.length,
    tooth_pipeline_static_linked_rows: toothStaticLinkedRows,
    tooth_pipeline_unlinked_rows: toothUnlinkedRows,
  };
}

export function auditTrialRecords(records, asOfDate) {
  const asOfUtcDate = parseStrictIsoDate(asOfDate);
  const stalenessReport = buildStalenessReport(records, asOfUtcDate);
  const byId = new Map(records.map((record) => [record.id, record]));

  const auditedRecords = stalenessReport.results.map((item) => {
    const record = byId.get(item.id);
    const sourceUrls = Array.isArray(record?.review?.sources)
      ? record.review.sources.map((s) => ({ kind: "review_source", label: s.label, url: s.url }))
      : [];
    const registryEntries = Array.isArray(record?.registryIds) ? record.registryIds : [];
    const registryUrls = registryEntries.map((r) => ({
      id: r.id,
      kind: "registry_id",
      label: `Study ${r.study} (${r.id})`,
      url: r.url,
    }));

    const allUrls = [...sourceUrls, ...registryUrls];
    const seen = new Set();
    const duplicateUrls = [];
    const invalidUrls = [];
    for (const entry of allUrls) {
      if (seen.has(entry.url)) {
        duplicateUrls.push(entry.url);
      }
      seen.add(entry.url);
      const check = validateAuditUrl(entry.url, entry.label);
      if (!check.valid) {
        invalidUrls.push({ kind: entry.kind, reasons: check.reasons, url: entry.url });
      }
    }
    const invalidRegistryIds = registryEntries
      .filter((r) => typeof r?.id !== "string" || !NCT_ID_RE.test(r.id))
      .map((r) => String(r?.id ?? ""));

    const hasValidReviewDate =
      typeof item.reviewDate === "string" && ISO_DATE_RE.test(item.reviewDate);
    const stalenessBoundaryDate = hasValidReviewDate
      ? addDaysIso(item.reviewDate, MAX_AGE_DAYS)
      : null;
    const firstStaleDate = hasValidReviewDate
      ? addDaysIso(item.reviewDate, MAX_AGE_DAYS + 1)
      : null;
    const daysUntilStalenessBoundary =
      item.daysOld !== null ? MAX_AGE_DAYS - item.daysOld : null;
    const upcomingStalenessWarning =
      item.state === "FRESH" &&
      daysUntilStalenessBoundary !== null &&
      daysUntilStalenessBoundary <= UPCOMING_STALENESS_WARNING_DAYS;

    const warningNote =
      item.state === "FRESH" && upcomingStalenessWarning
        ? `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate} (FRESH against ${MAX_AGE_DAYS}-day maxAgeDays) and reaches its ${MAX_AGE_DAYS}-day staleness boundary on ${stalenessBoundaryDate} (becomes STALE on ${firstStaleDate}); no trial phase, enrollment, or status is fabricated or upgraded offline.`
        : item.state === "STALE"
          ? `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate}, exceeding ${MAX_AGE_DAYS}-day maxAgeDays (boundary was ${stalenessBoundaryDate}; STALE since ${firstStaleDate}).`
          : item.state === "UNVERIFIED"
            ? `Record failed offline review-metadata validation (${item.reasons.join(", ")}).`
            : `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate} (FRESH against ${MAX_AGE_DAYS}-day maxAgeDays; staleness boundary ${stalenessBoundaryDate}).`;

    return {
      days_old: item.daysOld,
      days_until_staleness_boundary: daysUntilStalenessBoundary,
      duplicate_url_count: duplicateUrls.length,
      duplicate_urls: duplicateUrls.sort(compareCodePoints),
      first_stale_date: firstStaleDate,
      id: item.id,
      invalid_registry_ids: invalidRegistryIds,
      invalid_url_count: invalidUrls.length,
      invalid_urls: invalidUrls,
      max_age_days: MAX_AGE_DAYS,
      owner_review_status: "pending",
      reasons: [...item.reasons].sort(compareCodePoints),
      recorded_status: record?.status ?? null,
      registry_check_ref: "docs/registry-check-2026-10-08.md",
      registry_id_count: registryUrls.length,
      review_date: item.reviewDate,
      source_count: item.sourceCount,
      source_file: `docs/data/${item.id}.json`,
      source_status: record?.sourceStatus ?? null,
      staleness_boundary_date: stalenessBoundaryDate,
      state: item.state,
      unique_url_count: seen.size,
      unique_urls: [...seen].sort(compareCodePoints),
      upcoming_staleness_warning: upcomingStalenessWarning,
      warning_note: warningNote,
      warning_threshold_days: UPCOMING_STALENESS_WARNING_DAYS,
    };
  });

  return {
    as_of_date: asOfDate,
    fresh_count: auditedRecords.filter((r) => r.state === "FRESH").length,
    max_age_days: MAX_AGE_DAYS,
    record_count: auditedRecords.length,
    records: auditedRecords,
    stale_count: auditedRecords.filter((r) => r.state === "STALE").length,
    unverified_count: auditedRecords.filter((r) => r.state === "UNVERIFIED").length,
    upcoming_staleness_warning_count: auditedRecords.filter((r) => r.upcoming_staleness_warning)
      .length,
  };
}

function fileProvenance(repoRoot, relPath) {
  const fullPath = join(repoRoot, relPath);
  const raw = readFileSync(fullPath);
  return {
    bytes: raw.length,
    path: relPath,
    sha256: sha256Bytes(raw),
  };
}

export function buildCatalogFreshnessAudit({
  repoRoot = REPO_ROOT,
  asOfDate = DEFAULT_AS_OF_DATE,
  trialRecords = null,
} = {}) {
  parseStrictIsoDate(asOfDate);

  const atlasPath = join(repoRoot, "docs", "atlas.js");
  const atlasJs = readFileSync(atlasPath, "utf8");

  const baldBlock = extractConstArrayBlock(atlasJs, "baldScope");
  const regenBlock = extractConstArrayBlock(atlasJs, "regenScope");

  const baldAudit = auditScopeSection(baldBlock, "baldScope", asOfDate);
  const regenAudit = auditScopeSection(regenBlock, "regenScope", asOfDate);
  const pipelineSummary = auditPipelineTransparency(atlasJs);

  const baldSet = new Set(baldAudit.unique_urls);
  const regenSet = new Set(regenAudit.unique_urls);
  const sharedAcrossSections = [...baldSet]
    .filter((u) => regenSet.has(u))
    .sort(compareCodePoints);
  const distinctOpenedUrls = [...new Set([...baldAudit.unique_urls, ...regenAudit.unique_urls])].sort(
    compareCodePoints,
  );

  const trialDataDir = join(repoRoot, "docs", "data");
  const records = trialRecords !== null ? trialRecords : loadTrialRecords(trialDataDir);
  const trialFreshness = auditTrialRecords(records, asOfDate);
  const trialInputRelPaths = readdirSync(trialDataDir)
    .filter((name) => name.endsWith(".json") && name !== "trial-record.schema.json")
    .sort(compareCodePoints)
    .map((name) => `docs/data/${name}`);

  const totalInvalidUrls =
    baldAudit.invalid_url_count +
    regenAudit.invalid_url_count +
    pipelineSummary.invalid_url_count +
    trialFreshness.records.reduce((acc, r) => acc + r.invalid_url_count, 0);
  const totalPlaceholderUrls = baldAudit.placeholder_url_count + regenAudit.placeholder_url_count;
  const totalWithinCardDuplicates =
    baldAudit.within_card_duplicate_count +
    regenAudit.within_card_duplicate_count +
    trialFreshness.records.reduce((acc, r) => acc + r.duplicate_url_count, 0);
  const geroscienceCouplingHits =
    baldAudit.geroscience_coupling_hits.length +
    regenAudit.geroscience_coupling_hits.length +
    (atlasJs.includes("geroscience-compound-atlas") ? 1 : 0);

  let status = "PASS";
  if (
    totalInvalidUrls > 0 ||
    totalPlaceholderUrls > 0 ||
    totalWithinCardDuplicates > 0 ||
    geroscienceCouplingHits > 0 ||
    trialFreshness.unverified_count > 0 ||
    baldAudit.review_state === "UNVERIFIED" ||
    regenAudit.review_state === "UNVERIFIED"
  ) {
    status = "FAIL";
  } else if (
    trialFreshness.stale_count > 0 ||
    baldAudit.review_state === "STALE" ||
    regenAudit.review_state === "STALE"
  ) {
    status = "STALE";
  }

  return sortObjectKeys({
    as_of_date: asOfDate,
    atlas_opened_scopes: {
      baldScope: baldAudit,
      regenScope: regenAudit,
    },
    atlas_pipeline_summary: pipelineSummary,
    disclaimer:
      "AI-assisted personal hobby and learning offline catalog provenance and freshness audit for anagen (settlement-005). Zero network requests were executed. Validating HTTPS URL syntax, duplicate/placeholder hygiene, and review-date arithmetic does not verify live URL reachability, does not certify clinical claims, does not invent or upgrade trial phases, enrollments, durability, or regulatory approvals, and is NOT medical or dental advice. Decoupled from geroscience-compound-atlas.",
    generated_by: `node scripts/audit-catalog-freshness.mjs --as-of ${asOfDate} --out examples/settlement-005/catalog-freshness-audit.json`,
    inputs: [
      fileProvenance(repoRoot, "docs/atlas.js"),
      fileProvenance(repoRoot, "docs/data/trial-record.schema.json"),
      ...trialInputRelPaths.map((relPath) => fileProvenance(repoRoot, relPath)),
      fileProvenance(repoRoot, "docs/registry-check-2026-10-08.md"),
    ],
    network_calls_made: 0,
    opened_url_summary: {
      bald_scope_citation_occurrences: baldAudit.total_citation_occurrences,
      bald_scope_unique_urls: baldAudit.unique_url_count,
      distinct_url_count: distinctOpenedUrls.length,
      geroscience_coupling_hits: geroscienceCouplingHits,
      invalid_url_count: totalInvalidUrls,
      placeholder_url_count: totalPlaceholderUrls,
      regen_scope_citation_occurrences: regenAudit.total_citation_occurrences,
      regen_scope_unique_urls: regenAudit.unique_url_count,
      section_unique_url_sum: baldAudit.unique_url_count + regenAudit.unique_url_count,
      shared_across_sections_count: sharedAcrossSections.length,
      shared_across_sections_urls: sharedAcrossSections,
      total_citation_occurrences:
        baldAudit.total_citation_occurrences + regenAudit.total_citation_occurrences,
      within_card_duplicate_count: totalWithinCardDuplicates,
    },
    repo: "anagen",
    scenario_id: "settlement-005",
    schema: AUDIT_SCHEMA,
    status,
    trial_records_freshness: trialFreshness,
  });
}

export function emitCatalogFreshnessAudit({
  repoRoot = REPO_ROOT,
  asOfDate = DEFAULT_AS_OF_DATE,
  outPath = DEFAULT_OUT_PATH,
} = {}) {
  const audit = buildCatalogFreshnessAudit({ repoRoot, asOfDate });
  const payload = canonicalJsonBytes(audit);
  assertSafeOutputPath(outPath);
  mkdirSync(dirname(outPath), { recursive: true });
  writeFileSync(outPath, payload);
  return {
    audit,
    bytes: payload.length,
    outPath,
    sha256: sha256Bytes(payload),
  };
}

export function parseCliArgs(argv) {
  let asOfDate = DEFAULT_AS_OF_DATE;
  let outPath = DEFAULT_OUT_PATH;
  let checkOnly = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "--check") {
      checkOnly = true;
    } else if (arg === "--as-of") {
      const next = argv[i + 1];
      if (!next || next.startsWith("--")) {
        throw new Error("--as-of requires a YYYY-MM-DD date argument");
      }
      asOfDate = next;
      i += 1;
    } else if (arg.startsWith("--as-of=")) {
      asOfDate = arg.slice("--as-of=".length);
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

  parseStrictIsoDate(asOfDate);
  return { asOfDate, checkOnly, outPath };
}

function main(argv = process.argv.slice(2)) {
  const { asOfDate, checkOnly, outPath } = parseCliArgs(argv);
  if (checkOnly) {
    const audit = buildCatalogFreshnessAudit({ asOfDate });
    const rebuilt = canonicalJsonBytes(audit);
    const committed = readFileSync(outPath);
    if (!rebuilt.equals(committed)) {
      console.error(
        `DRIFT: ${outPath} differs from re-emitted bytes (committed=${sha256Bytes(committed)}, rebuilt=${sha256Bytes(rebuilt)})`,
      );
      process.exitCode = 2;
      return;
    }
    if (audit.status !== "PASS") {
      console.error(`AUDIT ${audit.status}: ${outPath}`);
      process.exitCode = 2;
      return;
    }
    console.log(
      `OK: ${outPath} (status=${audit.status}, opened_urls=${audit.opened_url_summary.section_unique_url_sum}, bytes=${committed.length}, sha256=${sha256Bytes(committed)})`,
    );
    return;
  }

  const result = emitCatalogFreshnessAudit({ asOfDate, outPath });
  console.log(
    `Wrote ${result.outPath} (status=${result.audit.status}, opened_urls=${result.audit.opened_url_summary.section_unique_url_sum}, bytes=${result.bytes}, sha256=${result.sha256})`,
  );
  if (result.audit.status !== "PASS") {
    process.exitCode = 2;
  }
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
