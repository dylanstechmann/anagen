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
import toothGermRecord from "../../docs/programs/bioengineered-tooth-germ.json" with { type: "json" };
import conventionalImplantRecord from "../../docs/programs/conventional-dental-implant.json" with { type: "json" };
import hairTransplantRecord from "../../docs/programs/hair-transplant.json" with { type: "json" };
import ipscOrganoidRecord from "../../docs/programs/ipsc-organoid.json" with { type: "json" };
import toothOrganoidRecord from "../../docs/programs/ipsc-tooth-organoid.json" with { type: "json" };
import organtechRecord from "../../docs/programs/organtech.json" with { type: "json" };
import orthodonticRetentionRecord from "../../docs/programs/orthodontic-retention.json" with { type: "json" };
import periodontalRegenRecord from "../../docs/programs/periodontal-regeneration.json" with { type: "json" };
import autotransplantRecord from "../../docs/programs/tooth-autotransplantation.json" with { type: "json" };

export type CompareOrgan = "hair" | "tooth";
export type CompareRecordKind = "trial" | "program";
export type CompareHorizon = "rescue" | "multiply" | "invent" | "replace" | "reconstitute";

export type CompareSource = {
  label: string;
  url: string;
  sourceDate?: string;
};

export type CompareRegistryId = {
  study: string;
  id: string;
  url: string;
};

export type CompareMilestone = {
  study: string;
  phase: string;
  status: string;
  sourceDate: string;
  outcome: string;
};

export type RawCompareRecord = {
  id: string;
  name: string;
  compareName?: string;
  org?: string;
  sponsor?: string;
  phase: string;
  status?: string;
  statusLabel?: string;
  year?: string;
  horizon?: string;
  mechanism: string;
  signal: string;
  why?: string;
  sourceStatus?: string;
  registryIds?: readonly CompareRegistryId[];
  milestones?: readonly CompareMilestone[];
  comparison?: {
    target?: string;
    evidence?: string;
    limits?: string;
    timeline?: string;
  };
  review: {
    date: string;
    sources: readonly CompareSource[];
  };
};

export type CompareItem = {
  id: string;
  organ: CompareOrgan;
  recordKind: CompareRecordKind;
  name: string;
  sponsor: string;
  horizon: CompareHorizon;
  horizonLabel: string;
  phase: string;
  status?: string;
  year?: string;
  target: string;
  mechanism: string;
  evidence: string;
  limits: string;
  timeline: string;
  why?: string;
  sourceStatus?: string;
  registryIds: readonly CompareRegistryId[];
  milestones: readonly CompareMilestone[];
  review: {
    date: string;
    sources: readonly CompareSource[];
  };
};

export type ComparePreset = {
  id: string;
  label: string;
  a: string;
  b: string;
};

export type ComparePair = {
  a: string;
  b: string;
};

export type CompareSearch = {
  a?: string;
  b?: string;
};

export type CompareSelection = {
  a: string;
  b: string;
  itemA: CompareItem;
  itemB: CompareItem;
  isSameItem: boolean;
  activePreset: ComparePreset | null;
  fellBackA: boolean;
  fellBackB: boolean;
};

const ALLOWED_HORIZONS: readonly CompareHorizon[] = [
  "rescue",
  "multiply",
  "invent",
  "replace",
  "reconstitute",
];

const HORIZON_LABELS: Record<CompareHorizon, string> = {
  rescue: "I · Rescue",
  multiply: "II · Multiply",
  invent: "III · Invent",
  replace: "II · Replace",
  reconstitute: "III · Reconstitute",
};

const STATUS_LABELS: Record<string, string> = {
  planned: "Planned",
  authorized: "Authorized",
  recruiting: "Recruiting",
  completed: "Completed",
  "results-reported": "Results reported",
  approved: "Approved",
  preclinical: "Preclinical",
  "clinical benchmark": "Clinical benchmark",
  "guideline benchmark": "Guideline benchmark",
};

export function safeHttpsUrl(rawUrl: string | undefined | null): string | null {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.href : null;
  } catch {
    return null;
  }
}

export function formatCompareStatus(status: string | undefined): string | null {
  if (!status) return null;
  const normalized = status.trim();
  if (!normalized) return null;
  return STATUS_LABELS[normalized] ?? normalized[0]!.toUpperCase() + normalized.slice(1);
}

function parseCompareHorizon(value: string | undefined, id: string, fallback?: CompareHorizon): CompareHorizon {
  const candidate = value ?? fallback;
  if (candidate && ALLOWED_HORIZONS.includes(candidate as CompareHorizon)) {
    return candidate as CompareHorizon;
  }
  throw new Error(`Unsupported or missing horizon for compare record '${id}': ${String(candidate)}`);
}

export function toCompareItem(
  record: RawCompareRecord,
  options: {
    organ: CompareOrgan;
    recordKind: CompareRecordKind;
    horizonFallback?: CompareHorizon;
  },
): CompareItem {
  const horizon = parseCompareHorizon(record.horizon, record.id, options.horizonFallback);
  const sponsor = (record.sponsor ?? record.org ?? "").trim();
  if (!sponsor) {
    throw new Error(`Compare record '${record.id}' is missing sponsor/org metadata.`);
  }
  const target = (record.comparison?.target ?? record.mechanism).trim();
  const evidence = (record.comparison?.evidence ?? record.signal).trim();
  const limits = (record.comparison?.limits ?? record.why ?? "").trim();
  const timeline = (record.comparison?.timeline ?? record.year ?? "").trim();
  const status = record.status ?? record.statusLabel;

  return {
    id: record.id,
    organ: options.organ,
    recordKind: options.recordKind,
    name: (record.compareName ?? record.name).trim(),
    sponsor,
    horizon,
    horizonLabel: HORIZON_LABELS[horizon],
    phase: record.phase.trim(),
    ...(status ? { status } : {}),
    ...(record.year ? { year: record.year.trim() } : {}),
    target,
    mechanism: record.mechanism.trim(),
    evidence,
    limits,
    timeline,
    ...(record.why ? { why: record.why.trim() } : {}),
    ...(record.sourceStatus ? { sourceStatus: record.sourceStatus.trim() } : {}),
    registryIds: Array.isArray(record.registryIds) ? record.registryIds : [],
    milestones: Array.isArray(record.milestones) ? record.milestones : [],
    review: {
      date: record.review.date,
      sources: record.review.sources,
    },
  };
}

export const HAIR_COMPARE_ITEMS: readonly CompareItem[] = [
  toCompareItem(clascoteroneRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(pp405Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(vdphl01Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(kx826Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(organtechRecord, { organ: "hair", recordKind: "program" }),
  toCompareItem(hmi115Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(epi001Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(abs201Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(gt20029Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(olx72021Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(tdm105795Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(rls1496Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(oralMinoxidilRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(dutasterideRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(topicalFinasterideRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(topicalMinoxidilRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(oralFinasterideRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(microneedlingRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(hairTransplantRecord, { organ: "hair", recordKind: "program" }),
  toCompareItem(sdscCellTherapyRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(amp303Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(et02Record, { organ: "hair", recordKind: "trial" }),
  toCompareItem(wihnRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(cccaWoundPilotRecord, { organ: "hair", recordKind: "trial" }),
  toCompareItem(ipscOrganoidRecord, { organ: "hair", recordKind: "program" }),
];

export const TOOTH_COMPARE_ITEMS: readonly CompareItem[] = [
  toCompareItem(trg035Record, {
    organ: "tooth",
    recordKind: "trial",
    horizonFallback: "reconstitute",
  }),
  toCompareItem(ligamentImplantRecord, { organ: "tooth", recordKind: "trial" }),
  toCompareItem(toothGermRecord, { organ: "tooth", recordKind: "program" }),
  toCompareItem(cellSheetRecord, { organ: "tooth", recordKind: "trial" }),
  toCompareItem(regrothRecord, { organ: "tooth", recordKind: "trial" }),
  toCompareItem(periodontalRegenRecord, { organ: "tooth", recordKind: "program" }),
  toCompareItem(conventionalImplantRecord, { organ: "tooth", recordKind: "program" }),
  toCompareItem(autotransplantRecord, { organ: "tooth", recordKind: "program" }),
  toCompareItem(orthodonticRetentionRecord, { organ: "tooth", recordKind: "program" }),
  toCompareItem(toothOrganoidRecord, { organ: "tooth", recordKind: "program" }),
];

export const HAIR_COMPARE_PRESETS: readonly ComparePreset[] = [
  {
    id: "clascoterone-vs-pp405",
    label: "Clascoterone vs PP405",
    a: "clascoterone",
    b: "pp405",
  },
  {
    id: "pp405-vs-organtech",
    label: "Rescue vs Multiply (PP405 vs Tsuji)",
    a: "pp405",
    b: "organtech",
  },
  {
    id: "clascoterone-vs-vdphl01",
    label: "Clascoterone vs VDPHL01",
    a: "clascoterone",
    b: "vdphl01",
  },
  {
    id: "oral-minoxidil-vs-vdphl01",
    label: "Conventional Oral Minoxidil vs VDPHL01",
    a: "oral-minoxidil",
    b: "vdphl01",
  },
  {
    id: "vdphl01-vs-topical-minoxidil",
    label: "VDPHL01 vs Topical Minoxidil",
    a: "vdphl01",
    b: "topical-minoxidil",
  },
  {
    id: "dutasteride-vs-oral-finasteride",
    label: "Dutasteride vs Oral Finasteride",
    a: "dutasteride",
    b: "oral-finasteride",
  },
  {
    id: "clascoterone-vs-kx-826",
    label: "Clascoterone vs KX-826",
    a: "clascoterone",
    b: "kx-826",
  },
  {
    id: "hmi-115-vs-abs-201",
    label: "HMI-115 vs ABS-201",
    a: "hmi-115",
    b: "abs-201",
  },
  {
    id: "topical-finasteride-vs-clascoterone",
    label: "Topical Finasteride vs Clascoterone",
    a: "topical-finasteride",
    b: "clascoterone",
  },
  {
    id: "organtech-vs-ipsc-organoid",
    label: "Tsuji Germ vs iPSC Organoids",
    a: "organtech",
    b: "ipsc-organoid",
  },
  {
    id: "epi-001-vs-organtech",
    label: "EPI-001 vs Follicle Germs",
    a: "epi-001",
    b: "organtech",
  },
  {
    id: "epi-001-vs-sdsc-cell-therapy",
    label: "EPI-001 vs S-DSC Cells",
    a: "epi-001",
    b: "sdsc-cell-therapy",
  },
  {
    id: "wihn-vs-ccca-wound-pilot",
    label: "Mouse Neogenesis vs CCCA Pilot",
    a: "wihn",
    b: "ccca-wound-pilot",
  },
];

export const TOOTH_COMPARE_PRESETS: readonly ComparePreset[] = [
  {
    id: "trg035-vs-bioengineered-tooth-germ",
    label: "TRG035 vs Bioengineered Germ",
    a: "trg035",
    b: "bioengineered-tooth-germ",
  },
  {
    id: "pdl-integrated-implant-vs-conventional-dental-implant",
    label: "Ligament-integrated Implant vs Conventional Implant",
    a: "pdl-integrated-implant",
    b: "conventional-dental-implant",
  },
  {
    id: "pdl-cell-sheets-vs-periodontal-regeneration",
    label: "PDL Sheets vs Periodontal Regeneration",
    a: "pdl-cell-sheets",
    b: "periodontal-regeneration",
  },
  {
    id: "regroth-vs-periodontal-regeneration",
    label: "REGROTH vs Periodontal Regeneration",
    a: "regroth",
    b: "periodontal-regeneration",
  },
  {
    id: "trg035-vs-pdl-cell-sheets",
    label: "TRG035 vs PDL Cell Sheets",
    a: "trg035",
    b: "pdl-cell-sheets",
  },
  {
    id: "pdl-cell-sheets-vs-regroth",
    label: "PDL Sheets vs REGROTH FGF-2",
    a: "pdl-cell-sheets",
    b: "regroth",
  },
  {
    id: "pdl-integrated-implant-vs-bioengineered-tooth-germ",
    label: "Ligament-integrated Implant vs Tooth Germ",
    a: "pdl-integrated-implant",
    b: "bioengineered-tooth-germ",
  },
  {
    id: "bioengineered-tooth-germ-vs-ipsc-tooth-organoid",
    label: "Adult Germ vs iPSC Organoids",
    a: "bioengineered-tooth-germ",
    b: "ipsc-tooth-organoid",
  },
  {
    id: "tooth-autotransplantation-vs-bioengineered-tooth-germ",
    label: "Donor Tooth vs Bioengineered Germ",
    a: "tooth-autotransplantation",
    b: "bioengineered-tooth-germ",
  },
  {
    id: "pdl-integrated-implant-vs-orthodontic-retention",
    label: "Ligament-integrated Implant vs Orthodontic Retention",
    a: "pdl-integrated-implant",
    b: "orthodontic-retention",
  },
];

export function findMatchingPreset(
  presets: readonly ComparePreset[],
  a: string,
  b: string,
): ComparePreset | null {
  if (!a || !b) return null;
  for (const preset of presets) {
    if ((preset.a === a && preset.b === b) || (preset.a === b && preset.b === a)) {
      return preset;
    }
  }
  return null;
}

export function swapSelection(selection: ComparePair): ComparePair {
  return { a: selection.b, b: selection.a };
}

export function validateCompareSearch(
  search: Record<string, unknown>,
  items: readonly CompareItem[],
): CompareSearch {
  const validIds = new Set(items.map((item) => item.id));
  const rawA = typeof search.a === "string" ? search.a.trim() : "";
  const rawB = typeof search.b === "string" ? search.b.trim() : "";
  const result: CompareSearch = {};
  if (rawA && validIds.has(rawA)) {
    result.a = rawA;
  }
  if (rawB && validIds.has(rawB)) {
    result.b = rawB;
  }
  return result;
}

function pickDistinctFallback(
  candidates: readonly (string | undefined)[],
  itemsById: ReadonlyMap<string, CompareItem>,
  avoidId?: string,
): string {
  for (const candidate of candidates) {
    if (candidate && itemsById.has(candidate) && candidate !== avoidId) {
      return candidate;
    }
  }
  for (const id of itemsById.keys()) {
    if (id !== avoidId) return id;
  }
  const first = itemsById.keys().next().value;
  if (!first) {
    throw new Error("Compare catalog cannot be empty.");
  }
  return first;
}

export function resolveCompareSelection(
  items: readonly CompareItem[],
  presets: readonly ComparePreset[],
  requestedA?: string | null,
  requestedB?: string | null,
): CompareSelection {
  if (items.length === 0) {
    throw new Error("Compare catalog cannot be empty.");
  }

  const itemsById = new Map<string, CompareItem>(items.map((item) => [item.id, item]));
  const firstPreset = presets[0];
  const defaultA =
    firstPreset && itemsById.has(firstPreset.a) ? firstPreset.a : items[0]!.id;
  const defaultB = pickDistinctFallback(
    [firstPreset?.b, items[1]?.id, items[0]?.id],
    itemsById,
    defaultA,
  );

  const normalizedA = typeof requestedA === "string" ? requestedA.trim() : "";
  const normalizedB = typeof requestedB === "string" ? requestedB.trim() : "";
  const hasValidA = Boolean(normalizedA && itemsById.has(normalizedA));
  const hasValidB = Boolean(normalizedB && itemsById.has(normalizedB));

  let a: string;
  let b: string;

  if (hasValidA && hasValidB) {
    a = normalizedA;
    b = normalizedB;
  } else if (hasValidA) {
    a = normalizedA;
    b = pickDistinctFallback([defaultB, defaultA], itemsById, a);
  } else if (hasValidB) {
    b = normalizedB;
    a = pickDistinctFallback([defaultA, defaultB], itemsById, b);
  } else {
    a = defaultA;
    b = defaultB;
  }

  const itemA = itemsById.get(a)!;
  const itemB = itemsById.get(b)!;

  return {
    a,
    b,
    itemA,
    itemB,
    isSameItem: a === b,
    activePreset: findMatchingPreset(presets, a, b),
    fellBackA: Boolean(normalizedA && !hasValidA),
    fellBackB: Boolean(normalizedB && !hasValidB),
  };
}
