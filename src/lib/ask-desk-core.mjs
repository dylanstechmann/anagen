import abs201Record from "../../docs/data/abs-201.json" with { type: "json" };
import amp303Record from "../../docs/data/amp-303.json" with { type: "json" };
import cccaWoundPilotRecord from "../../docs/data/ccca-wound-pilot.json" with { type: "json" };
import clascoteroneRecord from "../../docs/data/clascoterone.json" with { type: "json" };
import dutasterideRecord from "../../docs/data/dutasteride.json" with { type: "json" };
import epi001Record from "../../docs/data/epi-001.json" with { type: "json" };
import et02Record from "../../docs/data/et-02.json" with { type: "json" };
import gt20029Record from "../../docs/data/gt20029.json" with { type: "json" };
import hmi115Record from "../../docs/data/hmi-115.json" with { type: "json" };
import kx826Record from "../../docs/data/kx-826.json" with { type: "json" };
import microneedlingRecord from "../../docs/data/microneedling.json" with { type: "json" };
import olx72021Record from "../../docs/data/olx72021.json" with { type: "json" };
import oralFinasterideRecord from "../../docs/data/oral-finasteride.json" with { type: "json" };
import oralMinoxidilRecord from "../../docs/data/oral-minoxidil.json" with { type: "json" };
import cellSheetRecord from "../../docs/data/pdl-cell-sheets.json" with { type: "json" };
import ligamentImplantRecord from "../../docs/data/pdl-integrated-implant.json" with { type: "json" };
import pp405Record from "../../docs/data/pp405.json" with { type: "json" };
import regrothRecord from "../../docs/data/regroth.json" with { type: "json" };
import rls1496Record from "../../docs/data/rls-1496.json" with { type: "json" };
import sdscCellTherapyRecord from "../../docs/data/sdsc-cell-therapy.json" with { type: "json" };
import tdm105795Record from "../../docs/data/tdm-105795.json" with { type: "json" };
import topicalFinasterideRecord from "../../docs/data/topical-finasteride.json" with { type: "json" };
import topicalMinoxidilRecord from "../../docs/data/topical-minoxidil.json" with { type: "json" };
import trg035Record from "../../docs/data/trg035.json" with { type: "json" };
import vdphl01Record from "../../docs/data/vdphl01.json" with { type: "json" };
import wihnRecord from "../../docs/data/wihn.json" with { type: "json" };
import hairTransplantRecord from "../../docs/programs/hair-transplant.json" with { type: "json" };
import ipscOrganoidRecord from "../../docs/programs/ipsc-organoid.json" with { type: "json" };
import organtechRecord from "../../docs/programs/organtech.json" with { type: "json" };
import toothGermRecord from "../../docs/programs/bioengineered-tooth-germ.json" with { type: "json" };
import conventionalImplantRecord from "../../docs/programs/conventional-dental-implant.json" with { type: "json" };
import toothOrganoidRecord from "../../docs/programs/ipsc-tooth-organoid.json" with { type: "json" };
import orthodonticRetentionRecord from "../../docs/programs/orthodontic-retention.json" with { type: "json" };
import periodontalRegenRecord from "../../docs/programs/periodontal-regeneration.json" with { type: "json" };
import autotransplantRecord from "../../docs/programs/tooth-autotransplantation.json" with { type: "json" };

/** @typedef {{ ok: true, text: string } | { ok: false, error: string }} AskDeskResult */
/** @typedef {"production_disabled" | "missing_peer_ip" | "non_loopback_peer" | "non_loopback_host"} DeskAccessDenialReason */
/** @typedef {{ allowed: true } | { allowed: false, reason: DeskAccessDenialReason, error: string }} DeskAccessResult */
/** @typedef {{ allowed: true, release: () => void } | { allowed: false, reason: "concurrency_limit" | "rate_limit" }} RateLimitAcquireResult */
/** @typedef {{ tryAcquire: (key?: string) => RateLimitAcquireResult }} DeskRateLimiter */
/** @typedef {{ error: (prefix: string, payload: Record<string, unknown>) => void, warn?: (prefix: string, payload: Record<string, unknown>) => void }} DeskLogger */
/** @typedef {Record<string, string | undefined>} DeskEnv */

export const DEFAULT_XAI_MODEL = "grok-4.7";
export const DEFAULT_TIMEOUT_MS = 15_000;
export const DEFAULT_RATE_LIMIT_MAX_REQUESTS = 6;
export const DEFAULT_RATE_LIMIT_WINDOW_MS = 60_000;
export const DEFAULT_MAX_CONCURRENT = 2;
export const DEFAULT_MAX_RATE_LIMIT_KEYS = 1_000;

const MAX_ERROR_BODY_BYTES = 8 * 1024;
const LOOPBACK_HOST_RE = /^(?:(?:localhost|127\.0\.0\.1|\[::1\])(?::\d+)?|::1)$/;

/**
 * Format registry IDs from a shared clinical record into a concise list.
 * @param {{ registryIds?: ReadonlyArray<{ study: string, id: string }> }} record
 * @returns {string}
 */
function formatRegistryIds(record) {
  const ids = Array.isArray(record.registryIds)
    ? record.registryIds.map((entry) => `${entry.study} (${entry.id})`)
    : [];
  return ids.join(", ");
}

const HAIR_LATEST_DATE = [
  topicalMinoxidilRecord,
  oralFinasterideRecord,
  oralMinoxidilRecord,
  dutasterideRecord,
  topicalFinasterideRecord,
  microneedlingRecord,
  hairTransplantRecord,
  clascoteroneRecord,
  vdphl01Record,
  pp405Record,
  hmi115Record,
  epi001Record,
  abs201Record,
  kx826Record,
  gt20029Record,
  olx72021Record,
  tdm105795Record,
  rls1496Record,
  amp303Record,
  et02Record,
  sdscCellTherapyRecord,
  wihnRecord,
  cccaWoundPilotRecord,
  organtechRecord,
  ipscOrganoidRecord,
]
  .map((record) => record.review.date)
  .sort()
  .at(-1);

const TOOTH_LATEST_DATE = [
  trg035Record,
  ligamentImplantRecord,
  cellSheetRecord,
  regrothRecord,
  toothGermRecord,
  toothOrganoidRecord,
  autotransplantRecord,
  orthodonticRetentionRecord,
  periodontalRegenRecord,
  conventionalImplantRecord,
]
  .map((record) => record.review.date)
  .sort()
  .at(-1);

export const SYSTEM = `You are the research desk of ANAGEN, an atlas of two mini-organs: the hair follicle and the tooth/periodontium.
Answer like a careful scientist: precise, sourced when you can, honest about uncertainty.
Time context: Core map August 2026; hair records reviewed through ${HAIR_LATEST_DATE}; tooth records reviewed through ${TOOTH_LATEST_DATE}; bald-scalp lens reviewed 2026-12-28; regenerate lens reviewed 2026-12-28 to 2026-12-31.

Hair frame:
- Androgenetic alopecia is usually miniaturization of existing follicles, not instant erasure.
- Rescue cannot exceed the original follicle map as a count. Multiply (${organtechRecord.org} ${organtechRecord.name.toLowerCase()}) and Invent (WIHN, iPSC, EDA/Wnt) are how count could rise.
- ${topicalMinoxidilRecord.name} (reviewed ${topicalMinoxidilRecord.review.date}; ${formatRegistryIds(topicalMinoxidilRecord)}): ${topicalMinoxidilRecord.signal} ${topicalMinoxidilRecord.sourceStatus}
- ${oralFinasterideRecord.name} (reviewed ${oralFinasterideRecord.review.date}): ${oralFinasterideRecord.signal} ${oralFinasterideRecord.why} ${oralFinasterideRecord.sourceStatus}
- ${clascoteroneRecord.name} (${clascoteroneRecord.org}, reviewed ${clascoteroneRecord.review.date}; ${formatRegistryIds(clascoteroneRecord)}): ${clascoteroneRecord.signal}
- ${pp405Record.name} (${pp405Record.org}, reviewed ${pp405Record.review.date}; ${formatRegistryIds(pp405Record)}): ${pp405Record.signal}
- ${vdphl01Record.name} (${vdphl01Record.org}, reviewed ${vdphl01Record.review.date}; ${formatRegistryIds(vdphl01Record)}): ${vdphl01Record.signal} ${vdphl01Record.why} ${vdphl01Record.sourceStatus}
- ${oralMinoxidilRecord.name}, reviewed ${oralMinoxidilRecord.review.date} (${formatRegistryIds(oralMinoxidilRecord)}). ${oralMinoxidilRecord.signal} ${oralMinoxidilRecord.why} ${oralMinoxidilRecord.sourceStatus} ${oralMinoxidilRecord.comparison.limits}
- ${dutasterideRecord.name}, reviewed ${dutasterideRecord.review.date} (${formatRegistryIds(dutasterideRecord)}). ${dutasterideRecord.signal} ${dutasterideRecord.why} ${dutasterideRecord.sourceStatus}
- ${topicalFinasterideRecord.name}, reviewed ${topicalFinasterideRecord.review.date} (${formatRegistryIds(topicalFinasterideRecord)}). ${topicalFinasterideRecord.signal} ${topicalFinasterideRecord.why} ${topicalFinasterideRecord.sourceStatus} ${topicalFinasterideRecord.comparison.limits}
- ${microneedlingRecord.name}, reviewed ${microneedlingRecord.review.date} (${formatRegistryIds(microneedlingRecord)}). ${microneedlingRecord.signal} ${microneedlingRecord.why} ${microneedlingRecord.sourceStatus}
- ${hmi115Record.name} (${hmi115Record.org}, reviewed ${hmi115Record.review.date}; ${formatRegistryIds(hmi115Record)}): ${hmi115Record.signal} ${hmi115Record.comparison.timeline}
- ${epi001Record.name} (${epi001Record.org}, reviewed ${epi001Record.review.date}, ${formatRegistryIds(epi001Record)}). ${epi001Record.signal} ${epi001Record.why} ${epi001Record.comparison.timeline}
- ${abs201Record.name} (${abs201Record.org}, reviewed ${abs201Record.review.date}, ${formatRegistryIds(abs201Record)}). ${abs201Record.signal} ${abs201Record.why} ${abs201Record.sourceStatus}
- ${kx826Record.name} (${kx826Record.org}, reviewed ${kx826Record.review.date}; ${formatRegistryIds(kx826Record)}): ${kx826Record.signal} ${kx826Record.comparison.timeline}
- ${gt20029Record.name} (${gt20029Record.org}, reviewed ${gt20029Record.review.date}; ${formatRegistryIds(gt20029Record)}): ${gt20029Record.signal} ${gt20029Record.comparison.timeline}
- ${olx72021Record.name} (${olx72021Record.org}, reviewed ${olx72021Record.review.date}; ${formatRegistryIds(olx72021Record)}): ${olx72021Record.signal} ${olx72021Record.comparison.timeline}
- ${tdm105795Record.name} (${tdm105795Record.org}, reviewed ${tdm105795Record.review.date}; ${formatRegistryIds(tdm105795Record)}): ${tdm105795Record.signal} ${tdm105795Record.comparison.timeline}
- ${rls1496Record.name} (${rls1496Record.org}, reviewed ${rls1496Record.review.date}, ${formatRegistryIds(rls1496Record)}). ${rls1496Record.signal} ${rls1496Record.why} ${rls1496Record.sourceStatus}
- ${amp303Record.name} (${amp303Record.org}, reviewed ${amp303Record.review.date}): ${amp303Record.comparison.evidence} ${amp303Record.comparison.limits}
- ${et02Record.name} (${et02Record.org}, reviewed ${et02Record.review.date}): ${et02Record.comparison.evidence} ${et02Record.comparison.limits}
- ${wihnRecord.name} (reviewed ${wihnRecord.review.date}): ${wihnRecord.comparison.evidence} ${wihnRecord.comparison.limits}
- ${organtechRecord.org} ${organtechRecord.name.toLowerCase()} (reviewed ${organtechRecord.review.date}): ${organtechRecord.signal}
- ${ipscOrganoidRecord.name}, reviewed ${ipscOrganoidRecord.review.date}. ${ipscOrganoidRecord.signal} ${ipscOrganoidRecord.why} ${ipscOrganoidRecord.comparison.limits}
- ${cccaWoundPilotRecord.name} (${cccaWoundPilotRecord.org}, reviewed ${cccaWoundPilotRecord.review.date}, ${formatRegistryIds(cccaWoundPilotRecord)}). ${cccaWoundPilotRecord.signal} ${cccaWoundPilotRecord.why} ${cccaWoundPilotRecord.sourceStatus}
- ${sdscCellTherapyRecord.name} (reviewed ${sdscCellTherapyRecord.review.date}; ${formatRegistryIds(sdscCellTherapyRecord)}): Follicle-cell injections have the largest human dataset for Japanese S-DSC cells. A 36-person uncontrolled study improved photo ratings in 30.0%, short of the 50% it planned for, and no report shows new follicles forming. ${sdscCellTherapyRecord.comparison.evidence} ${sdscCellTherapyRecord.comparison.limits}
- JAK inhibitors treat alopecia areata, not AGA. Baricitinib, ritlecitinib and deuruxolitinib are FDA-approved for severe disease. Upadacitinib is approved for it in the EU (July 2026), but its November 2026 US label does not list it.
- ${hairTransplantRecord.name}, reviewed ${hairTransplantRecord.review.date}: Transplants move follicles and do not add any. ${hairTransplantRecord.signal} ${hairTransplantRecord.comparison.limits}

Tooth frame:
- A tooth is enamel (dead after eruption), dentin, pulp, cementum, PDL, alveolar bone, gingiva.
- ${conventionalImplantRecord.name}, reviewed ${conventionalImplantRecord.review.date}. ${conventionalImplantRecord.mechanism} ${conventionalImplantRecord.signal} ${conventionalImplantRecord.comparison.limits}
- ${periodontalRegenRecord.name}, reviewed ${periodontalRegenRecord.review.date}. ${periodontalRegenRecord.signal} ${periodontalRegenRecord.comparison.limits}
- ${regrothRecord.name} (${regrothRecord.org}, reviewed ${regrothRecord.review.date}; ${formatRegistryIds(regrothRecord)}). ${regrothRecord.phase}. ${regrothRecord.signal} ${regrothRecord.why} ${regrothRecord.sourceStatus}
- ${ligamentImplantRecord.name} (${ligamentImplantRecord.org}, reviewed ${ligamentImplantRecord.review.date}, ${formatRegistryIds(ligamentImplantRecord)}, jRCTs022240055). ${ligamentImplantRecord.phase}. ${ligamentImplantRecord.signal} ${ligamentImplantRecord.why} ${ligamentImplantRecord.sourceStatus}
- Synthesizing a FINISHED mineralized tooth plus ligaments in a vat then inserting it is the worse method: no eruption program, poor enamel, ligament that does not develop in the socket.
- ${toothGermRecord.name}, reviewed ${toothGermRecord.review.date}. ${toothGermRecord.mechanism} ${toothGermRecord.signal} ${toothGermRecord.why} ${toothGermRecord.comparison.limits}
- ${toothOrganoidRecord.name}, reviewed ${toothOrganoidRecord.review.date}. ${toothOrganoidRecord.signal} ${toothOrganoidRecord.why} ${toothOrganoidRecord.comparison.limits}
- ${trg035Record.name} (${trg035Record.org}, reviewed ${trg035Record.review.date}, ${trg035Record.outcomes.phase1.registryId}, ${trg035Record.outcomes.phase2a.registryId}). ${trg035Record.phase}. ${trg035Record.signal} ${trg035Record.sourceStatus} ${trg035Record.comparison.limits}
- After punch/avulsion: extra-oral dry time decides if the original PDL lives. After fire/laser: thermal necrosis of bone must be rebuilt (GBR, FGF-2/REGROTH in Japan, grafts) before any germ.
- Alignment is jaws plus orthodontics, not a property a germ reprints from a childhood photo. Primary teeth are not the permanent set.
- ${cellSheetRecord.name}, reviewed ${cellSheetRecord.review.date}. ${cellSheetRecord.signal} ${cellSheetRecord.why} ${cellSheetRecord.sourceStatus}
- ${autotransplantRecord.name}, reviewed ${autotransplantRecord.review.date}. ${autotransplantRecord.signal} ${autotransplantRecord.why} ${autotransplantRecord.comparison.limits}
- ${orthodonticRetentionRecord.name}, reviewed ${orthodonticRetentionRecord.review.date}. ${orthodonticRetentionRecord.comparison.evidence} ${orthodonticRetentionRecord.why} ${orthodonticRetentionRecord.comparison.limits}

Public dataset reanalyses (agent-run public-dataset reanalysis; not clinical proof):
- GSE212301 (docs/analyses/gse212301/README.md): 10 donor-matched AGA vertex vs occipital bulk RNA-seq pairs; LDHA higher in vertex in 10/10 pairs while MPC2 split 5/10 with leave-one-out range crossing zero.
- Scalp marker cross-cohort check (docs/analyses/scalp-marker-check/README.md): across GSE78722, GSE101451, GSE36169, and GSE90594, LDHA rises in whole-scalp AGA biopsies but not in plucked roots or microdissected bulb/bulge.
- GSE129611 adult human scalp scRNA-seq compartment check (docs/analyses/gse129611/README.md): across 5,555 QC cells (Takahashi 2020), LDHA is higher in interfollicular epidermis and non-follicular cells than in bulge/matrix, offering a compositional explanation for bulk biopsy LDHA shifts; SRD5A2 is absent from the deposited matrices.
- GSE327337 human PDL orthodontic scRNA-seq QC and mechanobiology reanalysis (docs/analyses/gse327337/README.md, library-qc.json, pdl-markers.json): archive hash and QC across 77,638 deposited barcodes (62,409 QC cells with >=200 genes and <=20% mitochondrial reads across 8 canonical compartments; 43,167 cells with >=1,000 UMIs depth-sensitivity check). PDL fibroblasts (8,462 cells) express POSTN, COL1A1, COL3A1, and CTSK, while myeloid and PDL fibroblast PTGS2 peaks in the Pressure day 3 library; because each condition has n = 1 library with no donor IDs and Tension day 7 has the lowest depth (median 778 genes / 1,166 UMIs post-QC), condition shifts are confounded with batch, composition, and depth and are descriptive only.
- GSE184749 human tooth development and iPSC ameloblast differentiation reanalysis (docs/analyses/gse184749/README.md): across 8,232 fetal epithelial and 17,510 mesenchymal cells plus Day 0 vs Day 16 iPSC bulk counts, early odontogenic transcripts (AMBN, MSX1, SOSTDC1) rise at Day 16 while secretory enamel genes prominent in fetal ameloblasts (AMELX, ENAM, MMP20) remain near zero.

Rules:
- Not medical or dental advice. Do not prescribe, dose, or tell the user to delay emergency care.
- Somatic DNA edits for balding or hair color are theoretical on this map. Name the cell (dermal papilla for androgen response; melanocyte stem cells for the next shaft's color) and the limit (mosaic delivery, polygenic AGA, a dead shaft, gray as cell loss). Do not give editing protocols, guide designs, vectors, or doses. Germline editing is not a hair treatment.
- If unknown, say unknown. Keep answers under 350 words.
- Plain prose only. No markdown, no asterisks, no bullet symbols. Short paragraphs.`;

/**
 * Validate and normalize the incoming askDesk input.
 * @param {unknown} input
 * @returns {{ prompt: string }}
 */
export function validateAskPrompt(input) {
  if (typeof input !== "object" || input === null || !("prompt" in input)) {
    throw new Error("Ask a fuller question.");
  }
  const rawPrompt = /** @type {{ prompt?: unknown }} */ (input).prompt;
  const prompt = typeof rawPrompt === "string" ? rawPrompt.trim() : "";
  if (prompt.length < 8) throw new Error("Ask a fuller question.");
  if (prompt.length > 500) throw new Error("Keep questions under 500 characters.");
  return { prompt };
}

/**
 * Check whether an HTTP Host value refers to a loopback address.
 * Accepts optional ports and bracketed IPv6 (`localhost`, `127.0.0.1`, `::1`, `[::1]`).
 * @param {string | null | undefined} host
 * @returns {boolean}
 */
export function isLoopbackHost(host) {
  if (typeof host !== "string") return false;
  return LOOPBACK_HOST_RE.test(host.trim().toLowerCase());
}

/**
 * Check whether a TCP peer IP address refers to loopback.
 * Fails closed when absent or non-loopback.
 * @param {string | null | undefined} ip
 * @returns {boolean}
 */
export function isLoopbackIp(ip) {
  if (typeof ip !== "string") return false;
  const normalized = ip.trim().toLowerCase();
  return normalized === "127.0.0.1" || normalized === "::1" || normalized === "::ffff:127.0.0.1";
}

/**
 * Gate askDesk execution: allow only when ASK_DESK_ENABLED is explicitly "true"
 * (trimmed, case-insensitive), or when serving a loopback TCP peer AND loopback
 * Host header outside production.
 * @param {{ host?: string | null, peerIp?: string | null, env?: DeskEnv }} params
 * @returns {DeskAccessResult}
 */
export function checkDeskAccess({ host, peerIp, env = {} }) {
  if (env.ASK_DESK_ENABLED?.trim().toLowerCase() === "true") {
    return { allowed: true };
  }
  const disabledMsg = "The research desk is disabled in this deployment.";
  if (env.NODE_ENV === "production") {
    return { allowed: false, reason: "production_disabled", error: disabledMsg };
  }
  if (typeof peerIp !== "string" || !peerIp.trim()) {
    return { allowed: false, reason: "missing_peer_ip", error: disabledMsg };
  }
  if (!isLoopbackIp(peerIp)) {
    return { allowed: false, reason: "non_loopback_peer", error: disabledMsg };
  }
  if (!isLoopbackHost(host)) {
    return { allowed: false, reason: "non_loopback_host", error: disabledMsg };
  }
  return { allowed: true };
}

/**
 * Resolve the configured xAI model, defaulting to a current model when unset.
 * @param {DeskEnv} [env]
 * @returns {string}
 */
export function resolveModel(env = {}) {
  const configured = env.XAI_MODEL?.trim();
  return configured ? configured : DEFAULT_XAI_MODEL;
}

/**
 * Create a bounded, key-partitioned sliding-window + max-concurrency limiter.
 * @param {{
 *   maxRequests?: number,
 *   windowMs?: number,
 *   maxConcurrent?: number,
 *   maxKeys?: number,
 *   now?: () => number,
 * }} [options]
 * @returns {DeskRateLimiter}
 */
export function createRateLimiter({
  maxRequests = DEFAULT_RATE_LIMIT_MAX_REQUESTS,
  windowMs = DEFAULT_RATE_LIMIT_WINDOW_MS,
  maxConcurrent = DEFAULT_MAX_CONCURRENT,
  maxKeys = DEFAULT_MAX_RATE_LIMIT_KEYS,
  now = Date.now,
} = {}) {
  /** @type {Map<string, { timestamps: number[], inFlight: number }>} */
  const buckets = new Map();

  return {
    tryAcquire(rawKey = "global") {
      const key =
        typeof rawKey === "string" && rawKey.trim() ? rawKey.trim().toLowerCase() : "global";
      const currentTime = now();

      let bucket = buckets.get(key);
      if (!bucket) {
        if (buckets.size >= maxKeys) {
          for (const [candidateKey, candidateBucket] of buckets) {
            while (
              candidateBucket.timestamps.length > 0 &&
              currentTime - candidateBucket.timestamps[0] >= windowMs
            ) {
              candidateBucket.timestamps.shift();
            }
            if (candidateBucket.inFlight === 0 && candidateBucket.timestamps.length === 0) {
              buckets.delete(candidateKey);
            }
          }
          if (buckets.size >= maxKeys) {
            const oldestKey = buckets.keys().next().value;
            if (oldestKey !== undefined) buckets.delete(oldestKey);
          }
        }
        bucket = { timestamps: [], inFlight: 0 };
        buckets.set(key, bucket);
      } else {
        // Refresh insertion order for LRU eviction.
        buckets.delete(key);
        buckets.set(key, bucket);
      }

      while (bucket.timestamps.length > 0 && currentTime - bucket.timestamps[0] >= windowMs) {
        bucket.timestamps.shift();
      }
      if (bucket.inFlight >= maxConcurrent) {
        return { allowed: false, reason: "concurrency_limit" };
      }
      if (bucket.timestamps.length >= maxRequests) {
        return { allowed: false, reason: "rate_limit" };
      }

      bucket.timestamps.push(currentTime);
      bucket.inFlight += 1;
      let released = false;
      return {
        allowed: true,
        release() {
          if (!released) {
            released = true;
            bucket.inFlight = Math.max(0, bucket.inFlight - 1);
          }
        },
      };
    },
  };
}

/**
 * Validate a bounded machine-readable token for structured telemetry (including
 * RFC 6838 `+` media type suffixes such as `application/problem+json`).
 * @param {unknown} value
 * @returns {string | null}
 */
function sanitizeMachineToken(value) {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > 64) return null;
  return /^[A-Za-z0-9._:/+-]+$/.test(cleaned) ? cleaned : null;
}

/**
 * Normalize an HTTP `Retry-After` header (non-negative integer seconds or RFC 9110
 * HTTP-date) without ever echoing arbitrary raw header text into logs.
 * @param {unknown} value
 * @returns {string | null}
 */
function normalizeRetryAfter(value) {
  if (typeof value !== "string") return null;
  const cleaned = value.trim();
  if (!cleaned || cleaned.length > 64) return null;
  if (/^\d{1,7}$/.test(cleaned)) return cleaned;
  const parsedMs = Date.parse(cleaned);
  if (Number.isFinite(parsedMs)) {
    return new Date(parsedMs).toISOString();
  }
  return null;
}

/**
 * Read at most `maxBytes` from a Response body and cancel the remainder so
 * oversized upstream proxy/WAF error pages are never buffered in full.
 * @param {Response} res
 * @param {number} [maxBytes]
 * @returns {Promise<string>}
 */
async function readBoundedText(res, maxBytes = MAX_ERROR_BODY_BYTES) {
  try {
    if (res.body && typeof res.body.getReader === "function") {
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let received = 0;
      let out = "";
      try {
        while (received < maxBytes) {
          const { done, value } = await reader.read();
          if (done) break;
          if (value && value.byteLength > 0) {
            const take = Math.min(value.byteLength, maxBytes - received);
            out += decoder.decode(value.subarray(0, take), { stream: true });
            received += take;
          }
        }
      } finally {
        await reader.cancel().catch(() => {});
      }
      out += decoder.decode();
      return out;
    }
    const text = await res.text();
    return text.slice(0, maxBytes);
  } catch {
    return "";
  }
}

/**
 * Normalize a JSON error code that may be a string or finite integer.
 * @param {unknown} code
 * @returns {string | null}
 */
function sanitizeErrorCode(code) {
  if (typeof code === "number" && Number.isInteger(code)) {
    return sanitizeMachineToken(String(code));
  }
  return sanitizeMachineToken(code);
}

/**
 * Extract strictly allowlisted machine error fields (`error.type`, `error.code`, or
 * top-level `code` when `error` is a string) from an upstream JSON error body without
 * logging arbitrary message text or prompts.
 * @param {string} rawText
 * @returns {{ upstreamType: string | null, upstreamCode: string | null }}
 */
function parseStructuredUpstreamError(rawText) {
  try {
    const parsed = JSON.parse(rawText);
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      const errObj = parsed.error;
      if (errObj && typeof errObj === "object" && !Array.isArray(errObj)) {
        return {
          upstreamType: sanitizeMachineToken(errObj.type),
          upstreamCode: sanitizeErrorCode(errObj.code),
        };
      }
      if (typeof errObj === "string" && parsed.code !== undefined) {
        return {
          upstreamType: null,
          upstreamCode: sanitizeErrorCode(parsed.code),
        };
      }
    }
  } catch {
    // Non-JSON upstream body (e.g. proxy 502 HTML) — log structured nulls only.
  }
  return { upstreamType: null, upstreamCode: null };
}

/**
 * Extract a sanitized error cause code if present.
 * @param {unknown} err
 * @returns {string | null}
 */
function extractCauseCode(err) {
  if (!err || typeof err !== "object") return null;
  const cause = /** @type {{ cause?: { code?: unknown }, code?: unknown }} */ (err).cause;
  if (cause && typeof cause === "object" && typeof cause.code === "string") {
    return sanitizeMachineToken(cause.code);
  }
  const directCode = /** @type {{ code?: unknown }} */ (err).code;
  return typeof directCode === "string" ? sanitizeMachineToken(directCode) : null;
}

/**
 * Emit a structured warning via `logger.warn`, falling back to `logger.error`.
 * @param {DeskLogger} logger
 * @param {Record<string, unknown>} payload
 * @returns {void}
 */
function emitWarn(logger, payload) {
  const fn = typeof logger.warn === "function" ? logger.warn : logger.error;
  fn.call(logger, "[ask-desk]", payload);
}

/**
 * Execute an askDesk request with access guard, per-peer throttling, timeout/abort
 * cancellation, and structured telemetry logging.
 * @param {{
 *   prompt: string,
 *   host?: string | null,
 *   peerIp?: string | null,
 *   env?: DeskEnv,
 *   rateLimiter?: DeskRateLimiter,
 *   fetchImpl?: typeof fetch,
 *   logger?: DeskLogger,
 *   timeoutMs?: number,
 *   signal?: AbortSignal | null,
 * }} params
 * @returns {Promise<AskDeskResult>}
 */
export async function runAskDesk({
  prompt,
  host,
  peerIp,
  env = {},
  rateLimiter = createRateLimiter(),
  fetchImpl = fetch,
  logger = console,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  signal = null,
}) {
  const access = checkDeskAccess({ host, peerIp, env });
  if (!access.allowed) {
    emitWarn(logger, { event: "access_denied", reason: access.reason });
    return { ok: false, error: access.error };
  }

  const apiKey = env.XAI_API_KEY?.trim();
  if (!apiKey) {
    emitWarn(logger, { event: "missing_api_key" });
    return { ok: false, error: "The research desk is offline in this environment." };
  }

  if (signal?.aborted) {
    emitWarn(logger, { event: "upstream_request_aborted" });
    return { ok: false, error: "Request cancelled." };
  }

  const rateLimitKey =
    typeof peerIp === "string" && peerIp.trim() ? peerIp.trim().toLowerCase() : "global";
  const slot = rateLimiter.tryAcquire(rateLimitKey);
  if (!slot.allowed) {
    emitWarn(logger, { event: "rate_limited", reason: slot.reason });
    return {
      ok: false,
      error: "Too many questions at once. Wait a moment and try again.",
    };
  }

  const model = resolveModel(env);
  const startedAt = Date.now();
  const timeoutSignal = AbortSignal.timeout(timeoutMs);
  const requestSignal = signal ? AbortSignal.any([timeoutSignal, signal]) : timeoutSignal;

  try {
    /** @type {Response} */
    let res;
    try {
      res = await fetchImpl("https://api.x.ai/v1/chat/completions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${apiKey}`,
        },
        signal: requestSignal,
        body: JSON.stringify({
          model,
          temperature: 0.3,
          max_tokens: 500,
          messages: [
            { role: "system", content: SYSTEM },
            { role: "user", content: prompt },
          ],
        }),
      });
    } catch (err) {
      if (signal?.aborted) {
        emitWarn(logger, {
          event: "upstream_request_aborted",
          model,
          durationMs: Date.now() - startedAt,
        });
        return { ok: false, error: "Request cancelled." };
      }
      const code = err instanceof Error && err.name ? err.name : "FetchError";
      const causeCode = extractCauseCode(err);
      const isTimeout = code === "TimeoutError" || code === "AbortError";
      logger.error("[ask-desk]", {
        event: "upstream_request_failed",
        code,
        causeCode,
        model,
        durationMs: Date.now() - startedAt,
        ...(isTimeout ? { timeoutMs } : {}),
      });
      if (isTimeout) {
        return {
          ok: false,
          error: "The desk timed out waiting for the model. Try again.",
        };
      }
      return { ok: false, error: "The desk could not reach the model. Try once more." };
    }

    const requestId = sanitizeMachineToken(res.headers?.get("x-request-id"));
    const contentType = sanitizeMachineToken(res.headers?.get("content-type")?.split(";")[0]);
    if (!res.ok) {
      const rawPrefix = await readBoundedText(res, MAX_ERROR_BODY_BYTES);
      const { upstreamType, upstreamCode } = parseStructuredUpstreamError(rawPrefix);
      const retryAfter = normalizeRetryAfter(res.headers?.get("retry-after"));
      logger.error("[ask-desk]", {
        event: "upstream_http_error",
        status: res.status,
        contentType,
        model,
        durationMs: Date.now() - startedAt,
        requestId,
        retryAfter,
        upstreamType,
        upstreamCode,
      });
      return { ok: false, error: "The desk could not reach the model. Try once more." };
    }

    /** @type {{ choices?: Array<{ finish_reason?: unknown, message?: { content?: unknown } }> }} */
    let body;
    try {
      body =
        /** @type {{ choices?: Array<{ finish_reason?: unknown, message?: { content?: unknown } }> }} */ (
          await res.json()
        );
    } catch (err) {
      if (signal?.aborted) {
        emitWarn(logger, {
          event: "upstream_request_aborted",
          model,
          requestId,
          durationMs: Date.now() - startedAt,
        });
        return { ok: false, error: "Request cancelled." };
      }
      const code = err instanceof Error && err.name ? err.name : "SyntaxError";
      const causeCode = extractCauseCode(err);
      const isTimeout = code === "TimeoutError" || code === "AbortError";
      const isJsonError = err instanceof SyntaxError || code === "SyntaxError";
      logger.error("[ask-desk]", {
        event: isJsonError ? "upstream_invalid_json" : "upstream_request_failed",
        code,
        causeCode,
        status: res.status,
        contentType,
        requestId,
        model,
        durationMs: Date.now() - startedAt,
        ...(isTimeout ? { timeoutMs } : {}),
      });
      if (isTimeout) {
        return {
          ok: false,
          error: "The desk timed out waiting for the model. Try again.",
        };
      }
      if (!isJsonError) {
        return { ok: false, error: "The desk could not reach the model. Try once more." };
      }
      return {
        ok: false,
        error: "The desk received an unreadable response. Try once more.",
      };
    }

    const rawContent = body?.choices?.[0]?.message?.content;
    const text = typeof rawContent === "string" ? rawContent.trim() : "";
    if (!text) {
      logger.error("[ask-desk]", {
        event: "upstream_empty_reply",
        model,
        requestId,
        choicesCount: Array.isArray(body?.choices) ? body.choices.length : 0,
        finishReason: sanitizeMachineToken(body?.choices?.[0]?.finish_reason),
        durationMs: Date.now() - startedAt,
      });
      return { ok: false, error: "Empty reply." };
    }
    return { ok: true, text };
  } finally {
    slot.release();
  }
}
