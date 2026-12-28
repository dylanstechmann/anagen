import { appendFileSync, existsSync, readFileSync, readdirSync, realpathSync } from "node:fs";
import { join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(fileURLToPath(new URL("..", import.meta.url)));
const dataDir = join(root, "docs", "data");
const programsDir = join(root, "docs", "programs");
const allowedStatuses = new Set([
  "planned",
  "authorized",
  "recruiting",
  "completed",
  "results-reported",
  "approved",
]);
export const MAX_AGE_DAYS = 90;

export function parseDate(value, allowMonth = false) {
  if (typeof value !== "string") return NaN;
  const day = allowMonth && /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
  const time = Date.parse(`${day}T00:00:00Z`);
  // Date.parse normalizes impossible dates such as February 30.
  return Number.isFinite(time) && new Date(time).toISOString().slice(0, 10) === day ? time : NaN;
}

export function resolveAsOfDate(env = process.env) {
  if (env.SOURCE_STALENESS_AS_OF !== undefined) {
    const envVal = env.SOURCE_STALENESS_AS_OF;
    const parsedTime = parseDate(envVal);
    if (!Number.isFinite(parsedTime)) {
      throw new TypeError(
        `Invalid SOURCE_STALENESS_AS_OF date (expected strict YYYY-MM-DD): ${JSON.stringify(envVal)}`,
      );
    }
    return new Date(parsedTime);
  }
  return new Date();
}

export function isMainModule(metaUrl, argv1 = process.argv[1]) {
  if (!argv1) return false;
  try {
    return metaUrl === pathToFileURL(realpathSync(argv1)).href;
  } catch {
    return metaUrl === pathToFileURL(resolve(argv1)).href;
  }
}

function evaluateRecordStaleness(record, todayUtc, { requireTrialMetadata }) {
  const reviewDate = record.review?.date;
  const reviewTime = parseDate(reviewDate);
  const hasValidReviewTime = Number.isFinite(reviewTime);
  const reasons = [];
  if (!hasValidReviewTime) reasons.push("review_date_missing_or_invalid");
  else if (reviewTime > todayUtc) reasons.push("review_date_in_future");

  const sources = record.review?.sources;
  const sourceList = Array.isArray(sources) ? sources : [];
  if (!sourceList.length) reasons.push("linked_sources_missing");
  const sourceCount = sourceList.filter((source) => {
    try {
      const hasBasicFields =
        typeof source.label === "string" &&
        source.label.trim().length > 0 &&
        new URL(source.url).protocol === "https:";
      if (!hasBasicFields) {
        reasons.push("source_metadata_invalid_or_after_review");
        return false;
      }
      if (requireTrialMetadata || source.sourceDate !== undefined) {
        const sourceTime = parseDate(source.sourceDate, true);
        const dateOk =
          Number.isFinite(sourceTime) &&
          sourceTime <= todayUtc &&
          (!hasValidReviewTime || sourceTime <= reviewTime);
        if (!dateOk) {
          reasons.push("source_metadata_invalid_or_after_review");
          return false;
        }
      }
      return true;
    } catch {
      reasons.push("source_metadata_invalid_or_after_review");
      return false;
    }
  }).length;

  if (requireTrialMetadata) {
    const milestones = record.milestones;
    const statusValid =
      allowedStatuses.has(record.status) &&
      Array.isArray(milestones) &&
      milestones.length > 0 &&
      milestones.every((item) => {
        if (!item || !allowedStatuses.has(item.status)) return false;
        const msTime = parseDate(item.sourceDate);
        return Number.isFinite(msTime) && (!hasValidReviewTime || msTime <= reviewTime);
      });
    if (!statusValid) reasons.push("status_or_milestone_metadata_invalid");
  }

  const daysOld = hasValidReviewTime
    ? Math.floor((todayUtc - reviewTime) / 86_400_000)
    : null;
  const state =
    reasons.length || sourceCount === 0
      ? "UNVERIFIED"
      : daysOld > MAX_AGE_DAYS
        ? "STALE"
        : "FRESH";

  return {
    id: record.id,
    kind: requireTrialMetadata ? "trial" : "program",
    state,
    reviewDate: reviewDate ?? "missing",
    daysOld,
    sourceCount,
    reasons: [...new Set(reasons)],
  };
}

export function buildStalenessReport(records, today = new Date(), { programRecords = [] } = {}) {
  if (!(today instanceof Date) || !Number.isFinite(today.getTime())) {
    throw new TypeError("Review-age report requires a valid as-of date");
  }
  const todayUtc = Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate());
  const trialResults = records.map((record) =>
    evaluateRecordStaleness(record, todayUtc, { requireTrialMetadata: true }),
  );
  const programResults = programRecords.map((record) =>
    evaluateRecordStaleness(record, todayUtc, { requireTrialMetadata: false }),
  );
  const results = [...trialResults, ...programResults];
  const lines = [
    `# Trial source review-age report (${today.toISOString().slice(0, 10)})`,
    "",
    `Review dates older than ${MAX_AGE_DAYS} days are marked stale. This report checks record metadata and review age; it does not certify that an external URL remains live or that a source supports a claim.`,
    "",
    ...results.map(
      (item) =>
        `- **${item.state}** \`${item.id}\` (${item.kind}) · reviewed ${item.reviewDate}${item.daysOld === null ? "" : ` · ${item.daysOld} days old`} · ${item.sourceCount} linked sources${item.reasons.length ? ` · ${item.reasons.join(", ")}` : ""}`,
    ),
  ];
  return { results, markdown: `${lines.join("\n")}\n` };
}

export function loadTrialRecords(targetDataDir = dataDir) {
  if (!existsSync(targetDataDir)) return [];
  return readdirSync(targetDataDir)
    .filter((name) => name.endsWith(".json") && name !== "trial-record.schema.json")
    .sort()
    .map((name) => JSON.parse(readFileSync(join(targetDataDir, name), "utf8")));
}

export function loadProgramRecords(targetProgramsDir = programsDir) {
  if (!existsSync(targetProgramsDir)) return [];
  return readdirSync(targetProgramsDir)
    .filter((name) => name.endsWith(".json") && name !== "program-record.schema.json")
    .sort()
    .map((name) => JSON.parse(readFileSync(join(targetProgramsDir, name), "utf8")));
}

function main() {
  const today = resolveAsOfDate(process.env);
  const report = buildStalenessReport(loadTrialRecords(), today, {
    programRecords: loadProgramRecords(),
  });
  process.stdout.write(report.markdown);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.markdown, "utf8");
  }
  if (report.results.some((item) => item.state !== "FRESH")) process.exitCode = 1;
}

if (isMainModule(import.meta.url)) main();
