#!/usr/bin/env node
/**
 * Pure-ESM offline catalog provenance & freshness audit for anagen.
 *
 * Zero network calls and zero dynamic code evaluation. Parses docs/atlas.js
 * static data arrays via TypeScript's AST parser, audits opened-source HTTPS URL
 * syntax, duplicate/placeholder hygiene, and geroscience-compound-atlas decoupling
 * across docs/atlas.js (baldScope, regenScope, and pipeline rows), and evaluates
 * all structured trial records in docs/data/*.json (excluding trial-record.schema.json)
 * plus preclinical program records in docs/programs/*.json (excluding
 * program-record.schema.json) using source-staleness.mjs.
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
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import ts from "typescript";

import {
  MAX_AGE_DAYS,
  buildStalenessReport,
  isMainModule,
  parseDate,
} from "./source-staleness.mjs";

export { MAX_AGE_DAYS };
export const REPO_ROOT = resolve(fileURLToPath(new URL("..", import.meta.url)));
/** @deprecated Archived settlement-005 v1 snapshot date; CLI defaults to `todayUtcIso()`. */
export const DEFAULT_AS_OF_DATE = "2026-12-02";
/** @deprecated Archived settlement-005 v1 snapshot path; CLI `--out`/`--check` require an explicit path. */
export const DEFAULT_OUT_PATH = join(
  REPO_ROOT,
  "examples",
  "settlement-005",
  "catalog-freshness-audit.json",
);
export const AUDIT_SCHEMA = "anagen-catalog-freshness-audit/2";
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

export function todayUtcIso() {
  return new Date().toISOString().slice(0, 10);
}

export function compareCodePoints(a, b) {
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

/**
 * Reject writing through either live or dangling symlinks at any ancestor segment.
 */
export function assertSafeOutputPath(targetPath) {
  let current = resolve(targetPath);
  while (true) {
    try {
      if (lstatSync(current).isSymbolicLink()) {
        throw new Error(`refusing to write through symlink path: ${targetPath}`);
      }
    } catch (err) {
      if (!err || typeof err !== "object" || !("code" in err) || err.code !== "ENOENT") {
        throw err;
      }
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
  if (typeof rawUrl !== "string" || rawUrl.trim().length === 0) {
    return {
      valid: false,
      url: typeof rawUrl === "string" ? rawUrl : "",
      host: null,
      reasons: ["empty_or_non_string_url"],
    };
  }
  const trimmed = rawUrl.trim();
  if (trimmed !== rawUrl || /\s/.test(trimmed)) {
    reasons.push("url_contains_whitespace");
  }
  if (trimmed.toLowerCase().includes("geroscience-compound-atlas")) {
    reasons.push("forbidden_geroscience_compound_atlas_coupling");
  }
  if (trimmed.includes("/workspace/")) {
    reasons.push("host_workspace_path_leak");
  }
  if (PLACEHOLDER_TOKEN_RE.test(trimmed)) {
    reasons.push("broken_or_placeholder_token");
  }
  if (label !== null) {
    if (typeof label !== "string" || label.trim().length === 0) {
      reasons.push("empty_anchor_label");
    } else if (PLACEHOLDER_TOKEN_RE.test(label)) {
      reasons.push("placeholder_anchor_label");
    }
  }

  let parsed = null;
  try {
    parsed = new URL(trimmed);
  } catch {
    reasons.push("invalid_url_syntax");
  }

  let host = null;
  if (parsed) {
    if (parsed.protocol !== "https:") {
      reasons.push("non_https_protocol");
    }
    if (parsed.username || parsed.password) {
      reasons.push("embedded_url_credentials");
    }
    host = parsed.hostname.toLowerCase();
    if (!host || !host.includes(".") || host.startsWith(".") || host.endsWith(".")) {
      reasons.push("invalid_or_unqualified_hostname");
    }
    if (
      PLACEHOLDER_HOSTS.has(host) ||
      PLACEHOLDER_HOST_SUFFIXES.some((suffix) => host.endsWith(suffix))
    ) {
      reasons.push("placeholder_or_local_hostname");
    }
  }

  const dedup = [...new Set(reasons)].sort(compareCodePoints);
  return { valid: dedup.length === 0, url: rawUrl, host, reasons: dedup };
}

export function extractConstArrayBlock(sourceText, constName) {
  const sf = ts.createSourceFile(
    "atlas.js",
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    ts.ScriptKind.JS,
  );
  for (const stmt of sf.statements) {
    if (!ts.isVariableStatement(stmt)) continue;
    if (!(stmt.declarationList.flags & ts.NodeFlags.Const)) continue;
    for (const decl of stmt.declarationList.declarations) {
      if (
        ts.isIdentifier(decl.name) &&
        decl.name.text === constName &&
        decl.initializer &&
        ts.isArrayLiteralExpression(decl.initializer)
      ) {
        return sourceText.slice(stmt.getStart(sf), stmt.getEnd());
      }
    }
  }
  throw new Error(`could not find 'const ${constName} = [' in docs/atlas.js`);
}

function evalStaticAstNode(node) {
  if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
    return node.text;
  }
  if (ts.isNumericLiteral(node)) {
    return Number(node.text);
  }
  if (node.kind === ts.SyntaxKind.TrueKeyword) return true;
  if (node.kind === ts.SyntaxKind.FalseKeyword) return false;
  if (node.kind === ts.SyntaxKind.NullKeyword) return null;
  if (
    ts.isPrefixUnaryExpression(node) &&
    (node.operator === ts.SyntaxKind.MinusToken || node.operator === ts.SyntaxKind.PlusToken) &&
    ts.isNumericLiteral(node.operand)
  ) {
    const n = Number(node.operand.text);
    return node.operator === ts.SyntaxKind.MinusToken ? -n : n;
  }
  if (ts.isParenthesizedExpression(node)) {
    return evalStaticAstNode(node.expression);
  }
  if (ts.isArrayLiteralExpression(node)) {
    const out = [];
    for (const el of node.elements) {
      if (ts.isSpreadElement(el) || ts.isOmittedExpression(el)) {
        throw new Error("disallowed spread or omitted element in static atlas array");
      }
      out.push(evalStaticAstNode(el));
    }
    return out;
  }
  if (ts.isObjectLiteralExpression(node)) {
    const out = {};
    for (const prop of node.properties) {
      if (!ts.isPropertyAssignment(prop)) {
        throw new Error(
          `disallowed object property syntax (${ts.SyntaxKind[prop.kind]}) in static atlas literal`,
        );
      }
      let key;
      if (ts.isIdentifier(prop.name)) {
        key = prop.name.text;
      } else if (ts.isStringLiteral(prop.name) || ts.isNumericLiteral(prop.name)) {
        key = prop.name.text;
      } else {
        throw new Error("disallowed computed property key in static atlas literal");
      }
      if (key === "__proto__" || key === "constructor" || key === "prototype") {
        throw new Error(`disallowed property key '${key}' in static atlas literal`);
      }
      out[key] = evalStaticAstNode(prop.initializer);
    }
    return out;
  }
  throw new Error(
    `disallowed non-literal syntax (${ts.SyntaxKind[node.kind]}) in static atlas data`,
  );
}

/**
 * Parse a `const <name> = [...]` declaration statically via TypeScript's AST
 * parser with zero code execution (no `vm`, no `eval`).
 */
export function parseConstArrayBlock(block, constName = null) {
  const sf = ts.createSourceFile("atlas-slice.js", block, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  if (sf.parseDiagnostics && sf.parseDiagnostics.length > 0) {
    throw new Error(`syntax error parsing ${constName ?? "const block"}`);
  }
  if (sf.statements.length !== 1 || !ts.isVariableStatement(sf.statements[0])) {
    throw new Error(`${constName ?? "const block"}: expected single const declaration`);
  }
  const declList = sf.statements[0].declarationList;
  if (!(declList.flags & ts.NodeFlags.Const) || declList.declarations.length !== 1) {
    throw new Error(`${constName ?? "const block"}: expected single const declarator`);
  }
  const decl = declList.declarations[0];
  if (!ts.isIdentifier(decl.name) || !decl.initializer) {
    throw new Error(`${constName ?? "const block"}: expected identifier const initializer`);
  }
  if (constName && decl.name.text !== constName) {
    throw new Error(`expected const ${constName}, got const ${decl.name.text}`);
  }
  const value = evalStaticAstNode(decl.initializer);
  if (!Array.isArray(value)) {
    throw new Error(`${decl.name.text}: expected array literal`);
  }
  return value;
}

function extractReviewInfo(reviewValue) {
  if (!reviewValue || typeof reviewValue !== "object" || Array.isArray(reviewValue)) {
    return { review_date: null, anchors: [] };
  }
  const reviewDate =
    typeof reviewValue.date === "string" && reviewValue.date.trim()
      ? reviewValue.date.trim()
      : null;
  const sources = Array.isArray(reviewValue.sources) ? reviewValue.sources : [];
  const registryIds = Array.isArray(reviewValue.registryIds) ? reviewValue.registryIds : [];
  const anchors = [
    ...sources.map((s) => ({
      kind: "review_source",
      url: typeof s?.url === "string" ? s.url : "",
      label: typeof s?.label === "string" ? s.label : "",
    })),
    ...registryIds.map((r) => ({
      kind: "registry_id",
      url: typeof r?.url === "string" ? r.url : "",
      label: `Study ${r?.study ?? ""} (${r?.id ?? ""})`,
    })),
  ];
  return { review_date: reviewDate, anchors };
}

export function parseScopeCards(scopeBlock, scopeName) {
  const cards = parseConstArrayBlock(scopeBlock, scopeName);
  if (cards.length === 0) {
    throw new Error(`${scopeName}: parsed 0 cards`);
  }

  return cards.map((card, index) => {
    if (!card || typeof card !== "object") {
      throw new Error(`${scopeName}[${index}]: card must be an object`);
    }
    const { review_date, anchors } = extractReviewInfo(card.review);
    return {
      card_index: index,
      title: typeof card.title === "string" ? card.title : String(card.title ?? ""),
      review_date,
      anchors: anchors.filter((a) => a.kind === "review_source"),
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
  const newestReviewDate = sortedReviewDates[sortedReviewDates.length - 1] ?? null;
  const daysOld = oldestReviewDate ? daysBetweenIso(oldestReviewDate, asOfDate) : null;
  const newestDaysOld = newestReviewDate ? daysBetweenIso(newestReviewDate, asOfDate) : null;
  const stalenessBoundaryDate = oldestReviewDate ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS) : null;
  const firstStaleDate = oldestReviewDate ? addDaysIso(oldestReviewDate, MAX_AGE_DAYS + 1) : null;
  const daysUntilStalenessBoundary = daysOld !== null ? MAX_AGE_DAYS - daysOld : null;
  const reviewState =
    missingReviewDateCards.length > 0 ||
    daysOld === null ||
    daysOld < 0 ||
    (newestDaysOld !== null && newestDaysOld < 0)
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

/**
 * Shared canonical loader returning both `docs/data/*.json` (trials) and
 * `docs/programs/*.json` (preclinical/non-registry programs) keyed by `id`.
 */
export function loadDataRecordsById(repoRoot = REPO_ROOT) {
  const byId = new Map();
  const addEntry = (kind, relPath, parsed) => {
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error(`${relPath}: expected JSON object record`);
    }
    if (typeof parsed.id !== "string" || !parsed.id.trim()) {
      throw new Error(`${relPath}: missing non-empty string 'id'`);
    }
    if (byId.has(parsed.id)) {
      const existing = byId.get(parsed.id);
      throw new Error(
        `duplicate record id '${parsed.id}' in ${relPath} (already loaded from ${existing.relPath})`,
      );
    }
    byId.set(parsed.id, { kind, relPath, record: parsed });
  };

  const dataDir = join(repoRoot, "docs", "data");
  if (existsSync(dataDir)) {
    for (const name of readdirSync(dataDir).sort(compareCodePoints)) {
      if (!name.endsWith(".json") || name === "trial-record.schema.json") continue;
      const parsed = JSON.parse(readFileSync(join(dataDir, name), "utf8"));
      addEntry("trial", `docs/data/${name}`, parsed);
    }
  }
  const programsDir = join(repoRoot, "docs", "programs");
  if (existsSync(programsDir)) {
    for (const name of readdirSync(programsDir).sort(compareCodePoints)) {
      if (!name.endsWith(".json") || name === "program-record.schema.json") continue;
      const parsed = JSON.parse(readFileSync(join(programsDir, name), "utf8"));
      addEntry("program", `docs/programs/${name}`, parsed);
    }
  }
  return byId;
}

/**
 * Validate a preclinical/non-registry program record against `program-record.schema.json`.
 */
export function validateProgramRecordSchema(record, schema) {
  const errors = [];
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return ["schema: program record must be a JSON object"];
  }
  const allowedTop = new Set(Object.keys(schema?.properties ?? {}));
  if (schema?.additionalProperties === false && allowedTop.size > 0) {
    for (const key of Object.keys(record)) {
      if (!allowedTop.has(key)) {
        errors.push(`schema: unexpected property '${key}'`);
      }
    }
  }
  for (const field of schema?.required ?? []) {
    if (!Object.hasOwn(record, field)) {
      errors.push(`schema: missing required field '${field}'`);
    }
  }
  const stringFields = [
    "id",
    "name",
    "compareName",
    "org",
    "sponsor",
    "phase",
    "statusLabel",
    "year",
    "mechanism",
    "signal",
    "why",
  ];
  for (const field of stringFields) {
    if (record[field] !== undefined) {
      if (typeof record[field] !== "string" || record[field].trim().length === 0) {
        errors.push(`schema.${field}: must be a non-empty string`);
      }
    }
  }
  const allowedHorizons = new Set(
    schema?.properties?.horizon?.enum ?? ["rescue", "replace", "multiply", "invent", "reconstitute"],
  );
  if (typeof record.horizon !== "string" || !allowedHorizons.has(record.horizon)) {
    errors.push(`schema.horizon: must be one of [${[...allowedHorizons].join(", ")}]`);
  }
  if (record.comparison !== undefined) {
    if (!record.comparison || typeof record.comparison !== "object" || Array.isArray(record.comparison)) {
      errors.push("schema.comparison: must be an object");
    } else {
      const allowedCmp = new Set(Object.keys(schema?.properties?.comparison?.properties ?? {}));
      for (const [k, v] of Object.entries(record.comparison)) {
        if (allowedCmp.size > 0 && !allowedCmp.has(k)) {
          errors.push(`schema.comparison: unexpected property '${k}'`);
        } else if (typeof v !== "string" || v.trim().length === 0) {
          errors.push(`schema.comparison.${k}: must be a non-empty string`);
        }
      }
    }
  }
  if (!record.review || typeof record.review !== "object" || Array.isArray(record.review)) {
    errors.push("schema.review: must be an object");
  } else {
    const allowedReview = new Set(Object.keys(schema?.properties?.review?.properties ?? {}));
    for (const k of Object.keys(record.review)) {
      if (allowedReview.size > 0 && !allowedReview.has(k)) {
        errors.push(`schema.review: unexpected property '${k}'`);
      }
    }
    if (typeof record.review.date !== "string" || !Number.isFinite(parseDate(record.review.date))) {
      errors.push("schema.review.date: must be a valid YYYY-MM-DD date");
    }
    if (!Array.isArray(record.review.sources) || record.review.sources.length < 1) {
      errors.push("schema.review.sources: must be a non-empty array");
    } else {
      const allowedSrc = new Set(
        Object.keys(schema?.properties?.review?.properties?.sources?.items?.properties ?? {}),
      );
      record.review.sources.forEach((src, idx) => {
        if (!src || typeof src !== "object" || Array.isArray(src)) {
          errors.push(`schema.review.sources[${idx}]: must be an object`);
          return;
        }
        for (const k of Object.keys(src)) {
          if (allowedSrc.size > 0 && !allowedSrc.has(k)) {
            errors.push(`schema.review.sources[${idx}]: unexpected property '${k}'`);
          }
        }
        if (typeof src.label !== "string" || !src.label.trim()) {
          errors.push(`schema.review.sources[${idx}].label: must be a non-empty string`);
        }
        if (typeof src.url !== "string" || !src.url.startsWith("https://")) {
          errors.push(`schema.review.sources[${idx}].url: must be an https:// URL`);
        }
        if (src.sourceDate !== undefined && !Number.isFinite(parseDate(src.sourceDate, true))) {
          errors.push(
            `schema.review.sources[${idx}].sourceDate: must be a valid YYYY-MM-DD or YYYY-MM date`,
          );
        }
      });
    }
  }
  return [...new Set(errors)].sort(compareCodePoints);
}

/**
 * Validate a clinical trial record against `trial-record.schema.json`.
 */
export function validateTrialRecordSchema(record, schema) {
  const errors = [];
  if (!record || typeof record !== "object" || Array.isArray(record)) {
    return ["schema: trial record must be a JSON object"];
  }
  const requiredTop = Array.isArray(schema?.required) ? schema.required : [];
  for (const field of requiredTop) {
    if (!Object.hasOwn(record, field)) {
      errors.push(`schema: missing required field '${field}'`);
    }
  }
  const allowedStatuses = new Set(schema?.properties?.status?.enum ?? []);
  for (const strField of ["id", "name", "phase", "sourceStatus"]) {
    if (typeof record[strField] !== "string" || record[strField].trim().length === 0) {
      errors.push(`schema.${strField}: must be a non-empty string`);
    }
  }
  if (typeof record.status !== "string" || !allowedStatuses.has(record.status)) {
    errors.push(
      `schema.status: must be one of [${[...allowedStatuses].join(", ")}], got ${JSON.stringify(record.status)}`,
    );
  }
  if (!Array.isArray(record.registryIds)) {
    errors.push("schema.registryIds: must be an array");
  } else {
    record.registryIds.forEach((entry, idx) => {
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
      if (typeof entry.url !== "string" || !entry.url.startsWith("https://")) {
        errors.push(`schema.registryIds[${idx}].url: must be an https:// URL`);
      }
    });
  }
  if (
    !record.outcomes ||
    typeof record.outcomes !== "object" ||
    Array.isArray(record.outcomes) ||
    Object.keys(record.outcomes).length < 1
  ) {
    errors.push("schema.outcomes: must be a non-empty object");
  }
  if (!record.review || typeof record.review !== "object" || Array.isArray(record.review)) {
    errors.push("schema.review: must be an object");
  } else {
    if (typeof record.review.date !== "string" || !ISO_DATE_RE.test(record.review.date)) {
      errors.push("schema.review.date: must be strict YYYY-MM-DD");
    } else if (!Number.isFinite(parseDate(record.review.date))) {
      errors.push(`schema.review.date: impossible calendar date ${record.review.date}`);
    }
    if (!Array.isArray(record.review.sources) || record.review.sources.length < 1) {
      errors.push("schema.review.sources: must be a non-empty array");
    } else {
      record.review.sources.forEach((src, idx) => {
        if (!src || typeof src !== "object" || Array.isArray(src)) {
          errors.push(`schema.review.sources[${idx}]: must be an object`);
          return;
        }
        if (typeof src.label !== "string" || !src.label.trim()) {
          errors.push(`schema.review.sources[${idx}].label: must be a non-empty string`);
        }
        if (typeof src.url !== "string" || !src.url.startsWith("https://")) {
          errors.push(`schema.review.sources[${idx}].url: must be an https:// URL`);
        }
        if (!Number.isFinite(parseDate(src.sourceDate, true))) {
          errors.push(
            `schema.review.sources[${idx}].sourceDate: must be valid YYYY-MM-DD or YYYY-MM`,
          );
        }
      });
    }
  }
  if (!Array.isArray(record.milestones) || record.milestones.length < 1) {
    errors.push("schema.milestones: must be a non-empty array");
  } else {
    record.milestones.forEach((ms, idx) => {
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
      } else if (!Number.isFinite(parseDate(ms.sourceDate))) {
        errors.push(`schema.milestones[${idx}].sourceDate: impossible calendar date ${ms.sourceDate}`);
      }
    });
  }
  return [...new Set(errors)].sort(compareCodePoints);
}

function tryExtractConstArrayBlock(sourceText, constName) {
  try {
    return extractConstArrayBlock(sourceText, constName);
  } catch {
    return null;
  }
}

function summarizePipelineSection(rows, dataRecordsById, sectionName) {
  let jsonBacked = 0;
  let staticLinked = 0;
  let unlinked = 0;
  const anchors = [];
  const unresolvedDataKeys = [];

  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const dataKey = typeof row.dataKey === "string" && row.dataKey.trim() ? row.dataKey.trim() : null;
    const dataInfo = dataKey ? dataRecordsById.get(dataKey) ?? null : null;

    if (dataKey && !dataInfo) {
      unresolvedDataKeys.push({
        data_key: dataKey,
        name: typeof row.name === "string" ? row.name : "",
        reasons: ["unresolved_data_key"],
        section: sectionName,
      });
    }

    // Single source of truth: when a row resolves to a canonical JSON record via
    // `dataKey`, audit anchors strictly from that JSON file rather than merging inline stubs.
    const rowInfo = dataInfo
      ? extractReviewInfo({
          date: dataInfo.record.review?.date ?? null,
          sources: dataInfo.record.review?.sources ?? [],
          registryIds: dataInfo.record.registryIds ?? [],
        })
      : extractReviewInfo(row.review);

    const hasLinkedSource = rowInfo.anchors.some((a) => a.kind === "review_source" && a.url);

    if (dataInfo) {
      jsonBacked += 1;
    } else if (hasLinkedSource) {
      staticLinked += 1;
    } else {
      unlinked += 1;
    }

    anchors.push(...rowInfo.anchors);
  }

  return {
    rows: rows.length,
    jsonBacked,
    staticLinked,
    unlinked,
    anchors,
    unresolvedDataKeys,
  };
}

function auditPipelineTransparency(atlasJs, dataRecordsById) {
  const hairBlock = extractConstArrayBlock(atlasJs, "pipeline");
  const toothBlock = extractConstArrayBlock(atlasJs, "toothPipe");
  const hairRows = parseConstArrayBlock(hairBlock, "pipeline");
  const toothRows = parseConstArrayBlock(toothBlock, "toothPipe");

  const hairCompareBlock = tryExtractConstArrayBlock(atlasJs, "hairCompareTrials");
  const toothCompareBlock = tryExtractConstArrayBlock(atlasJs, "toothCompareTrials");
  const hairCompareRows = hairCompareBlock
    ? parseConstArrayBlock(hairCompareBlock, "hairCompareTrials")
    : [];
  const toothCompareRows = toothCompareBlock
    ? parseConstArrayBlock(toothCompareBlock, "toothCompareTrials")
    : [];

  const hairSummary = summarizePipelineSection(hairRows, dataRecordsById, "pipeline");
  const toothSummary = summarizePipelineSection(toothRows, dataRecordsById, "toothPipe");
  const hairCompareSummary = summarizePipelineSection(
    hairCompareRows,
    dataRecordsById,
    "hairCompareTrials",
  );
  const toothCompareSummary = summarizePipelineSection(
    toothCompareRows,
    dataRecordsById,
    "toothCompareTrials",
  );

  const allAnchors = [
    ...hairSummary.anchors,
    ...toothSummary.anchors,
    ...hairCompareSummary.anchors,
    ...toothCompareSummary.anchors,
  ];
  const unresolvedDataKeys = [
    ...hairSummary.unresolvedDataKeys,
    ...toothSummary.unresolvedDataKeys,
    ...hairCompareSummary.unresolvedDataKeys,
    ...toothCompareSummary.unresolvedDataKeys,
  ];
  const uniqueUrls = [...new Set(allAnchors.map((a) => a.url).filter(Boolean))].sort(
    compareCodePoints,
  );
  const invalidUrls = [];
  const seenInvalid = new Set();
  for (const anchor of allAnchors) {
    const check = validateAuditUrl(anchor.url, anchor.label);
    if (!check.valid) {
      const key = `${anchor.url}\0${check.reasons.join(",")}`;
      if (!seenInvalid.has(key)) {
        seenInvalid.add(key);
        invalidUrls.push({ reasons: check.reasons, url: anchor.url });
      }
    }
  }

  return {
    hair_compare_json_backed_rows: hairCompareSummary.jsonBacked,
    hair_compare_rows: hairCompareSummary.rows,
    hair_pipeline_json_backed_rows: hairSummary.jsonBacked,
    hair_pipeline_rows: hairSummary.rows,
    hair_pipeline_static_linked_rows: hairSummary.staticLinked,
    hair_pipeline_unlinked_rows: hairSummary.unlinked,
    invalid_url_count: invalidUrls.length,
    invalid_urls: invalidUrls,
    note: "Unlinked pipeline rows render in docs/atlas.js as 'Unverified · no primary source URL is attached to this record.' No row or trial status is modified or fabricated by this offline audit.",
    static_pipeline_unique_url_count: uniqueUrls.length,
    static_pipeline_unique_urls: uniqueUrls,
    tooth_compare_json_backed_rows: toothCompareSummary.jsonBacked,
    tooth_compare_rows: toothCompareSummary.rows,
    tooth_pipeline_json_backed_rows: toothSummary.jsonBacked,
    tooth_pipeline_rows: toothSummary.rows,
    tooth_pipeline_static_linked_rows: toothSummary.staticLinked,
    tooth_pipeline_unlinked_rows: toothSummary.unlinked,
    unresolved_data_key_count: unresolvedDataKeys.length,
    unresolved_data_keys: unresolvedDataKeys,
  };
}

function auditRecordEntries(
  entries,
  asOfDate,
  { kind, trialSchema = null, programSchema = null } = {},
) {
  const asOfUtcDate = parseStrictIsoDate(asOfDate);
  const records = entries.map((e) => e.record);
  const stalenessReport =
    kind === "program"
      ? buildStalenessReport([], asOfUtcDate, { programRecords: records })
      : buildStalenessReport(records, asOfUtcDate);
  const entryById = new Map(entries.map((entry) => [entry.record.id, entry]));

  const auditedRecords = stalenessReport.results.map((item) => {
    const entry = entryById.get(item.id);
    const record = entry?.record;
    const sourceFile = entry?.relPath ?? (kind === "program" ? `docs/programs/${item.id}.json` : `docs/data/${item.id}.json`);
    const sourceUrls = Array.isArray(record?.review?.sources)
      ? record.review.sources.map((s) => ({ kind: "review_source", label: s?.label ?? "", url: s?.url ?? "" }))
      : [];
    const registryEntries = Array.isArray(record?.registryIds) ? record.registryIds : [];
    const registryUrls = registryEntries.map((r) => ({
      id: r?.id,
      kind: "registry_id",
      label: `Study ${r?.study ?? ""} (${r?.id ?? ""})`,
      url: r?.url ?? "",
    }));

    // Scope duplicate-URL checks independently per group so a ClinicalTrials.gov URL
    // cited in both registryIds and review.sources is accepted.
    const seenSourceUrls = new Set();
    const seenRegistryUrls = new Set();
    const duplicateUrls = [];
    const invalidUrls = [];
    const placeholderUrls = [];
    const geroscienceHits = [];

    for (const src of sourceUrls) {
      if (seenSourceUrls.has(src.url)) {
        duplicateUrls.push(src.url);
      }
      seenSourceUrls.add(src.url);
      const check = validateAuditUrl(src.url, src.label);
      if (!check.valid) {
        invalidUrls.push({ kind: src.kind, reasons: check.reasons, url: src.url });
        if (
          check.reasons.includes("broken_or_placeholder_token") ||
          check.reasons.includes("placeholder_or_local_hostname") ||
          check.reasons.includes("placeholder_anchor_label")
        ) {
          placeholderUrls.push(src.url);
        }
        if (check.reasons.includes("forbidden_geroscience_compound_atlas_coupling")) {
          geroscienceHits.push(src.url);
        }
      }
    }

    for (const reg of registryUrls) {
      if (seenRegistryUrls.has(reg.url)) {
        duplicateUrls.push(reg.url);
      }
      seenRegistryUrls.add(reg.url);
      const check = validateAuditUrl(reg.url, reg.label);
      if (!check.valid) {
        invalidUrls.push({ kind: reg.kind, reasons: check.reasons, url: reg.url });
        if (
          check.reasons.includes("broken_or_placeholder_token") ||
          check.reasons.includes("placeholder_or_local_hostname") ||
          check.reasons.includes("placeholder_anchor_label")
        ) {
          placeholderUrls.push(reg.url);
        }
        if (check.reasons.includes("forbidden_geroscience_compound_atlas_coupling")) {
          geroscienceHits.push(reg.url);
        }
      }
    }

    const schemaErrors =
      kind === "program" && programSchema
        ? validateProgramRecordSchema(record, programSchema)
        : kind === "trial" && trialSchema
          ? validateTrialRecordSchema(record, trialSchema)
          : [];
    const allUniqueUrls = new Set([...seenSourceUrls, ...seenRegistryUrls]);
    const invalidRegistryIds = registryEntries
      .filter((r) => typeof r?.id !== "string" || !NCT_ID_RE.test(r.id))
      .map((r) => String(r?.id ?? ""));

    // `item.daysOld !== null` is only true when buildStalenessReport() parsed a valid calendar date.
    const hasValidReviewDate = item.daysOld !== null;
    const stalenessBoundaryDate = hasValidReviewDate
      ? addDaysIso(item.reviewDate, MAX_AGE_DAYS)
      : null;
    const firstStaleDate = hasValidReviewDate
      ? addDaysIso(item.reviewDate, MAX_AGE_DAYS + 1)
      : null;
    const daysUntilStalenessBoundary = hasValidReviewDate ? MAX_AGE_DAYS - item.daysOld : null;
    const effectiveState = schemaErrors.length > 0 ? "UNVERIFIED" : item.state;
    const upcomingStalenessWarning =
      effectiveState === "FRESH" &&
      daysUntilStalenessBoundary !== null &&
      daysUntilStalenessBoundary <= UPCOMING_STALENESS_WARNING_DAYS;

    const warningNote =
      effectiveState === "FRESH" && upcomingStalenessWarning
        ? `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate} (FRESH against ${MAX_AGE_DAYS}-day maxAgeDays) and reaches its ${MAX_AGE_DAYS}-day staleness boundary on ${stalenessBoundaryDate} (becomes STALE on ${firstStaleDate}); no trial phase, enrollment, or status is fabricated or upgraded offline.`
        : effectiveState === "STALE"
          ? `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate}, exceeding ${MAX_AGE_DAYS}-day maxAgeDays (boundary was ${stalenessBoundaryDate}; STALE since ${firstStaleDate}).`
          : effectiveState === "UNVERIFIED"
            ? `Record failed offline review-metadata validation (${[...item.reasons, ...schemaErrors].join(", ")}).`
            : `Review date ${item.reviewDate} is ${item.daysOld} days old as of ${asOfDate} (FRESH against ${MAX_AGE_DAYS}-day maxAgeDays; staleness boundary ${stalenessBoundaryDate}).`;

    return {
      days_old: item.daysOld,
      days_until_staleness_boundary: daysUntilStalenessBoundary,
      duplicate_url_count: duplicateUrls.length,
      duplicate_urls: [...new Set(duplicateUrls)].sort(compareCodePoints),
      first_stale_date: firstStaleDate,
      geroscience_coupling_hits: [...new Set(geroscienceHits)].sort(compareCodePoints),
      id: item.id,
      invalid_registry_ids: invalidRegistryIds,
      invalid_url_count: invalidUrls.length,
      invalid_urls: invalidUrls,
      kind,
      max_age_days: MAX_AGE_DAYS,
      owner_review_status: "pending",
      placeholder_url_count: new Set(placeholderUrls).size,
      reasons: [...item.reasons].sort(compareCodePoints),
      recorded_status: record?.status ?? record?.statusLabel ?? null,
      registry_check_ref: null,
      registry_id_count: registryUrls.length,
      review_date: item.reviewDate,
      schema_error_count: schemaErrors.length,
      schema_errors: schemaErrors,
      source_count: item.sourceCount,
      source_file: sourceFile,
      source_status: record?.sourceStatus ?? null,
      staleness_boundary_date: stalenessBoundaryDate,
      state: effectiveState,
      unique_url_count: allUniqueUrls.size,
      unique_urls: [...allUniqueUrls].sort(compareCodePoints),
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

export function auditTrialRecords(records, asOfDate) {
  return auditRecordEntries(
    records.map((record) => ({ record, relPath: `docs/data/${record.id}.json` })),
    asOfDate,
    { kind: "trial" },
  );
}

export function fileProvenance(repoRoot, relPath) {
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
  asOfDate = todayUtcIso(),
  trialRecords = null,
} = {}) {
  parseStrictIsoDate(asOfDate);

  const atlasPath = join(repoRoot, "docs", "atlas.js");
  const atlasJs = readFileSync(atlasPath, "utf8");
  const dataRecordsById = loadDataRecordsById(repoRoot);
  const trialSchemaRel = "docs/data/trial-record.schema.json";
  const trialSchemaPath = join(repoRoot, trialSchemaRel);
  const trialSchema = existsSync(trialSchemaPath)
    ? JSON.parse(readFileSync(trialSchemaPath, "utf8"))
    : null;
  const programSchemaRel = "docs/programs/program-record.schema.json";
  const programSchemaPath = join(repoRoot, programSchemaRel);
  const programSchema = existsSync(programSchemaPath)
    ? JSON.parse(readFileSync(programSchemaPath, "utf8"))
    : null;

  const baldBlock = extractConstArrayBlock(atlasJs, "baldScope");
  const regenBlock = extractConstArrayBlock(atlasJs, "regenScope");

  const baldAudit = auditScopeSection(baldBlock, "baldScope", asOfDate);
  const regenAudit = auditScopeSection(regenBlock, "regenScope", asOfDate);
  const pipelineSummary = auditPipelineTransparency(atlasJs, dataRecordsById);

  const baldSet = new Set(baldAudit.unique_urls);
  const regenSet = new Set(regenAudit.unique_urls);
  const sharedAcrossSections = [...baldSet]
    .filter((u) => regenSet.has(u))
    .sort(compareCodePoints);
  const distinctOpenedUrls = [...new Set([...baldAudit.unique_urls, ...regenAudit.unique_urls])].sort(
    compareCodePoints,
  );

  const loadedTrialEntries = [...dataRecordsById.values()]
    .filter((e) => e.kind === "trial")
    .sort((a, b) => compareCodePoints(a.relPath, b.relPath));
  const loadedProgramEntries = [...dataRecordsById.values()]
    .filter((e) => e.kind === "program")
    .sort((a, b) => compareCodePoints(a.relPath, b.relPath));

  const trialEntries =
    trialRecords !== null
      ? trialRecords.map((record) => ({
          record,
          relPath: dataRecordsById.get(record.id)?.relPath ?? `docs/data/${record.id}.json`,
        }))
      : loadedTrialEntries;

  const trialFreshness = auditRecordEntries(trialEntries, asOfDate, {
    kind: "trial",
    trialSchema,
  });
  const programFreshness = auditRecordEntries(loadedProgramEntries, asOfDate, {
    kind: "program",
    programSchema,
  });

  const allAuditedRecords = [...trialFreshness.records, ...programFreshness.records];
  const totalInvalidUrls =
    baldAudit.invalid_url_count +
    regenAudit.invalid_url_count +
    pipelineSummary.invalid_url_count +
    allAuditedRecords.reduce((acc, r) => acc + r.invalid_url_count, 0);
  const totalInvalidRegistryIds = allAuditedRecords.reduce(
    (acc, r) => acc + r.invalid_registry_ids.length,
    0,
  );
  const totalPlaceholderUrls =
    baldAudit.placeholder_url_count +
    regenAudit.placeholder_url_count +
    allAuditedRecords.reduce((acc, r) => acc + r.placeholder_url_count, 0);
  const totalWithinCardDuplicates =
    baldAudit.within_card_duplicate_count +
    regenAudit.within_card_duplicate_count +
    allAuditedRecords.reduce((acc, r) => acc + r.duplicate_url_count, 0);
  const totalSchemaErrors = allAuditedRecords.reduce((acc, r) => acc + r.schema_error_count, 0);
  const geroscienceCouplingHits =
    baldAudit.geroscience_coupling_hits.length +
    regenAudit.geroscience_coupling_hits.length +
    allAuditedRecords.reduce((acc, r) => acc + r.geroscience_coupling_hits.length, 0) +
    (atlasJs.includes("geroscience-compound-atlas") ? 1 : 0);

  let status = "PASS";
  if (
    totalInvalidUrls > 0 ||
    totalInvalidRegistryIds > 0 ||
    totalPlaceholderUrls > 0 ||
    totalWithinCardDuplicates > 0 ||
    totalSchemaErrors > 0 ||
    pipelineSummary.unresolved_data_key_count > 0 ||
    geroscienceCouplingHits > 0 ||
    trialFreshness.unverified_count > 0 ||
    programFreshness.unverified_count > 0 ||
    baldAudit.review_state === "UNVERIFIED" ||
    regenAudit.review_state === "UNVERIFIED"
  ) {
    status = "FAIL";
  } else if (
    trialFreshness.stale_count > 0 ||
    programFreshness.stale_count > 0 ||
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
    generated_by: `node scripts/audit-catalog-freshness.mjs --as-of ${asOfDate}`,
    inputs: [
      fileProvenance(repoRoot, "docs/atlas.js"),
      fileProvenance(repoRoot, "docs/data/trial-record.schema.json"),
      ...(existsSync(programSchemaPath) ? [fileProvenance(repoRoot, programSchemaRel)] : []),
      ...loadedTrialEntries.map((entry) => fileProvenance(repoRoot, entry.relPath)),
      ...loadedProgramEntries.map((entry) => fileProvenance(repoRoot, entry.relPath)),
    ],
    network_calls_made: 0,
    opened_url_summary: {
      bald_scope_citation_occurrences: baldAudit.total_citation_occurrences,
      bald_scope_unique_urls: baldAudit.unique_url_count,
      distinct_url_count: distinctOpenedUrls.length,
      geroscience_coupling_hits: geroscienceCouplingHits,
      invalid_registry_id_count: totalInvalidRegistryIds,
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
    program_records_freshness: programFreshness,
    repo: "anagen",
    schema: AUDIT_SCHEMA,
    status,
    trial_records_freshness: trialFreshness,
  });
}

export function emitCatalogFreshnessAudit({
  repoRoot = REPO_ROOT,
  asOfDate = todayUtcIso(),
  outPath,
} = {}) {
  if (!outPath) {
    throw new Error("emitCatalogFreshnessAudit requires an explicit outPath");
  }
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

const USAGE_TEXT = `Usage: node scripts/audit-catalog-freshness.mjs [options]

Options:
  --as-of <YYYY-MM-DD>   Reference UTC date (defaults to today's UTC date)
  --out <path>           Write canonical JSON report to <path>
  --check --out <path>   Verify <path> matches freshly built canonical JSON bytes
  -h, --help             Show this help text
`;

export function parseCliArgs(argv) {
  let asOfDate = todayUtcIso();
  let outPath = null;
  let outExplicit = false;
  let checkOnly = false;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === "-h" || arg === "--help") {
      help = true;
    } else if (arg === "--check") {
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
      outExplicit = true;
      i += 1;
    } else if (arg.startsWith("--out=")) {
      const val = arg.slice("--out=".length);
      if (!val) throw new Error("--out requires a path argument");
      outPath = resolve(val);
      outExplicit = true;
    } else {
      throw new Error(`unknown argument: ${arg}`);
    }
  }

  if (help) {
    return { asOfDate, checkOnly, help: true, outExplicit, outPath };
  }
  parseStrictIsoDate(asOfDate);
  if (checkOnly && !outExplicit) {
    throw new Error("--check requires an explicit --out <path>");
  }
  return { asOfDate, checkOnly, help: false, outExplicit, outPath };
}

function main(argv = process.argv.slice(2)) {
  const { asOfDate, checkOnly, help, outExplicit, outPath } = parseCliArgs(argv);
  if (help) {
    process.stdout.write(USAGE_TEXT);
    return;
  }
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

  if (!outExplicit) {
    const audit = buildCatalogFreshnessAudit({ asOfDate });
    process.stdout.write(canonicalJson(audit));
    if (audit.status !== "PASS") {
      process.exitCode = 2;
    }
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

if (isMainModule(import.meta.url)) {
  try {
    main();
  } catch (error) {
    console.error(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
    process.exitCode = 2;
  }
}
