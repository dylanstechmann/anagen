// Compares each ClinicalTrials.gov entry our trial records cite with the live registry.
// An edited entry (new status, posted results, changed enrollment) moves its public
// "last update posted" date, so a different date means the record needs a fresh look.
import { appendFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

import { isMainModule, loadTrialRecords, parseDate } from "./source-staleness.mjs";

const API_BASE = "https://clinicaltrials.gov/api/v2/studies";
const STUDY_ID = /^NCT\d{8}$/;
const API_FIELDS = [
  "protocolSection.identificationModule",
  "protocolSection.statusModule",
  "hasResults",
].join(",");
const ATTEMPTS = 2;

function studyIdFromUrl(value) {
  try {
    const url = new URL(value);
    if (url.hostname !== "clinicaltrials.gov") return null;
    return /^\/study\/(NCT\d{8})\/?$/.exec(url.pathname)?.[1] ?? null;
  } catch {
    return null;
  }
}

export function listRegistryEntries(records) {
  return records.flatMap((record) =>
    (record.registryIds ?? []).map(({ study, id }) => ({
      record: record.id,
      study,
      id,
      storedDate:
        (record.review?.sources ?? [])
          .filter((source) => studyIdFromUrl(source.url) === id)
          .map((source) => source.sourceDate)
          .filter((date) => Number.isFinite(parseDate(date)))
          .sort()
          .at(-1) ?? null,
    })),
  );
}

async function fetchRegistryStatus(id, { fetchImpl, retryDelayMs, timeoutMs }) {
  // Never interpolate an unchecked record value into the request URL.
  if (!STUDY_ID.test(id)) throw new Error(`invalid ClinicalTrials.gov id ${id}`);
  let failure;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    if (attempt > 1) await delay(retryDelayMs);
    try {
      const response = await fetchImpl(`${API_BASE}/${id}?fields=${API_FIELDS}`, {
        headers: { accept: "application/json" },
        signal: AbortSignal.timeout(timeoutMs),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const study = await response.json();
      const returnedId = study?.protocolSection?.identificationModule?.nctId;
      if (returnedId !== id) {
        throw new Error(`registry returned ${returnedId ?? "no study number"} instead`);
      }
      const status = study.protocolSection.statusModule;
      const registryDate = status?.lastUpdatePostDateStruct?.date;
      if (!Number.isFinite(parseDate(registryDate))) {
        throw new Error("registry returned no valid last-update date");
      }
      return {
        registryDate,
        registryStatus: status.overallStatus ?? "UNKNOWN",
        hasResults: study.hasResults === true,
      };
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

export async function buildRegistryReport(
  records,
  {
    fetchImpl = globalThis.fetch,
    retryDelayMs = 3_000,
    timeoutMs = 20_000,
    today = new Date(),
  } = {},
) {
  const results = [];
  for (const entry of listRegistryEntries(records)) {
    try {
      const live = await fetchRegistryStatus(entry.id, { fetchImpl, retryDelayMs, timeoutMs });
      const state = !entry.storedDate
        ? "NO_BASELINE"
        : live.registryDate === entry.storedDate
          ? "CURRENT"
          : "CHANGED";
      results.push({ ...entry, ...live, state });
    } catch (error) {
      results.push({ ...entry, state: "UNREACHABLE", reason: error?.message || String(error) });
    }
  }
  const lines = [
    `# Trial registry update report (${today.toISOString().slice(0, 10)})`,
    "",
    "Compares each entry's live “last update posted” date with the date stored at our last review. A changed date means the entry was edited, not that a conclusion is wrong: reopen the entry, correct the record if needed, then update its `sourceDate` and review date.",
    "",
    ...results.map((item) => {
      const detail =
        item.state === "UNREACHABLE"
          ? item.reason
          : `registry ${item.registryDate} · ${item.registryStatus} · ${item.hasResults ? "results posted" : "no results posted"}`;
      return `- **${item.state}** \`${item.record}\` ${item.study} (${item.id}) · stored ${item.storedDate ?? "no dated source"} · ${detail}`;
    }),
  ];
  return { results, markdown: `${lines.join("\n")}\n` };
}

async function main() {
  const report = await buildRegistryReport(loadTrialRecords());
  process.stdout.write(report.markdown);
  if (process.env.GITHUB_STEP_SUMMARY) {
    appendFileSync(process.env.GITHUB_STEP_SUMMARY, report.markdown, "utf8");
  }
  // An unreachable registry also fails, so an outage is never mistaken for "no changes".
  if (!report.results.length || report.results.some((item) => item.state !== "CURRENT")) {
    process.exitCode = 1;
  }
}

if (isMainModule(import.meta.url)) await main();
