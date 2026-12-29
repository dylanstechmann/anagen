import clascoteroneRecord from "../../docs/data/clascoterone.json";
import cccaWoundPilotRecord from "../../docs/data/ccca-wound-pilot.json";
import hmi115Record from "../../docs/data/hmi-115.json";
import abs201Record from "../../docs/data/abs-201.json";
import epi001Record from "../../docs/data/epi-001.json";
import gt20029Record from "../../docs/data/gt20029.json";
import kx826Record from "../../docs/data/kx-826.json";
import olx72021Record from "../../docs/data/olx72021.json";
import pp405Record from "../../docs/data/pp405.json";
import tdm105795Record from "../../docs/data/tdm-105795.json";
import vdphl01Record from "../../docs/data/vdphl01.json";
import organtechRecord from "../../docs/programs/organtech.json";

export type Horizon = "rescue" | "multiply" | "invent";
export type Evidence =
  | "fda"
  | "standard"
  | "offlabel"
  | "cleared"
  | "phase3"
  | "phase2"
  | "phase1"
  | "preclinical"
  | "theoretical";

export type TrialStatus =
  "planned" | "authorized" | "recruiting" | "completed" | "results-reported" | "approved";

const REVIEW_DATES = [
  clascoteroneRecord,
  vdphl01Record,
  kx826Record,
  pp405Record,
  hmi115Record,
  epi001Record,
  cccaWoundPilotRecord,
  abs201Record,
  gt20029Record,
  olx72021Record,
  tdm105795Record,
  organtechRecord,
]
  .map((record) => record.review.date)
  .sort();
const EARLIEST_REVIEW_DATE = REVIEW_DATES[0]!;
const LATEST_REVIEW_DATE = REVIEW_DATES.at(-1)!;

export const AS_OF = `Core map · August 2026; pipeline records reviewed ${
  EARLIEST_REVIEW_DATE === LATEST_REVIEW_DATE
    ? LATEST_REVIEW_DATE
    : `${EARLIEST_REVIEW_DATE} to ${LATEST_REVIEW_DATE}`
}`;
export const AS_OF_SHORT = `Updated ${LATEST_REVIEW_DATE}`;

export const horizons: {
  id: Horizon;
  roman: string;
  title: string;
  kicker: string;
  body: string;
  limit: string;
}[] = [
  {
    id: "rescue",
    roman: "I",
    title: "Rescue",
    kicker: "The follicle is usually still there",
    body: "Pattern baldness is miniaturization, not erasure. Genetically susceptible follicles shrink under DHT until the shaft is vellus or the cycle stalls in telogen. Rescue means keeping the organ alive, blocking the androgen signal, and pushing the cycle back into anagen so existing follicles make terminal hair again.",
    limit: "Cannot create follicles you were never born with. Donor-limited if you transplant.",
  },
  {
    id: "multiply",
    roman: "II",
    title: "Multiply",
    kicker: "One follicle into many",
    body: "Hair cloning is not sci-fi branding. It is epithelial–mesenchymal reconstitution: take a follicle, expand the inductive cells, and rebuild germs. Takashi Tsuji says his method can turn one follicle into 50–100, a figure from an interview rather than published data. If it holds, you stop playing zero-sum with the occipital donor.",
    limit:
      "Still your genome, still your androgen receptors, still a delivery problem. Not approved. Preclinical; preparing for clinical research with no confirmed first-in-human date.",
  },
  {
    id: "invent",
    roman: "III",
    title: "Invent",
    kicker: "De novo organs after birth",
    body: "Humans lay down their scalp follicle map in utero, roughly weeks 9–14. After that, new follicles do not appear — except in rare wound-induced neogenesis, and in theory via iPSC organoids or forced placode programs (Wnt, EDA/EDAR, Shh). Invention is how you exceed the original endowment. Thicker than it ever was, as a count, not a memory.",
    limit:
      "No clinical path yet. Geometry, blood supply, and cancer-safe Wnt control are the real ceilings.",
  },
];

export const anatomy = [
  {
    id: "shaft",
    name: "Hair shaft",
    fact: "Dead keratin extruded by the matrix. Diameter is set by dermal papilla volume, not by wishing. Terminal scalp hair is typically 60–100 µm; vellus is ~30 µm or less.",
  },
  {
    id: "bulge",
    name: "Bulge — stem-cell niche",
    fact: "The regenerative warehouse. Quiescent epithelial stem cells sit where the arrector pili inserts. PP405’s claim is metabolic: wake these cells by shifting mitochondria toward lactate, not by pouring on more minoxidil.",
  },
  {
    id: "sebaceous",
    name: "Sebaceous gland",
    fact: "Same pilosebaceous unit. Oily scalp is not the disease; androgen-sensitive follicles are. Ketoconazole is a weak anti-androgen and antifungal adjunct, not a primary therapy.",
  },
  {
    id: "isthmus",
    name: "Isthmus",
    fact: "The permanent portion of the follicle. Below it, the cycling part can regress. This is why a ‘bald’ scalp can still hold an organ.",
  },
  {
    id: "bulb",
    name: "Bulb & matrix",
    fact: "The factory floor. Matrix keratinocytes proliferate only in anagen. When the cycle shortens under DHT, the factory closes early and the shaft never reaches terminal caliber.",
  },
  {
    id: "papilla",
    name: "Dermal papilla",
    fact: "The inductive mesenchyme. Papilla size tracks shaft thickness. Lose inductive identity in culture and you lose the ability to grow a follicle — the central unsolved problem of cloning until 3D germ methods.",
  },
];

export const cycle = [
  {
    id: "anagen",
    name: "Anagen",
    span: "2–6 years",
    share: "85–90%",
    body: "Growth. Matrix on. This is the only phase that produces a visible fiber. Prolong it and you get longer, often thicker-looking hair without new follicles.",
  },
  {
    id: "catagen",
    name: "Catagen",
    span: "2–3 weeks",
    share: "~1%",
    body: "Controlled involution. The bulb detaches from the papilla. A brief demolition, not disease.",
  },
  {
    id: "telogen",
    name: "Telogen",
    span: "2–4 months",
    share: "10–15%",
    body: "Rest. The club hair waits. DHT-driven AGA shortens anagen and relatively lengthens telogen until the fiber is a vellus ghost.",
  },
];

export type Treatment = {
  id: string;
  name: string;
  aka?: string;
  evidence: Evidence;
  horizon: Horizon;
  mechanism: string;
  can: string;
  cannot: string;
  note: string;
};

export const treatments: Treatment[] = [
  {
    id: "minoxidil-topical",
    name: "Topical minoxidil",
    aka: "Rogaine 5%",
    evidence: "fda",
    horizon: "rescue",
    mechanism:
      "KATP opener. Increases VEGF, prostaglandins, and blood flow; prolongs anagen; can widen shaft diameter. The sulfotransferase in the follicle has to activate it — non-responders are often enzymatic, not lazy.",
    can: "Thicken miniaturizing hairs. Slow loss. Modest count increases over 4–12 months.",
    cannot: "Build new follicles. Reverse a fibrotic, empty scalp. Work if the enzyme is absent.",
    note: "Approved 1988. Still a cornerstone because the organ, not the brand, is the target.",
  },
  {
    id: "finasteride",
    name: "Oral finasteride 1 mg",
    aka: "Propecia",
    evidence: "fda",
    horizon: "rescue",
    mechanism:
      "Type II 5α-reductase inhibitor. Cuts circulating DHT ~70% and scalp DHT ~60%. Removes the ligand that miniaturizes genetically susceptible follicles.",
    can: "Halt most AGA progression in men. Partial regrowth on vertex more than hairline.",
    cannot:
      "Help follicles that are gone. Avoid sexual/mood adverse effects in a minority. Treat female-pattern loss the same way.",
    note: "Approved 1997. The last new FDA mechanism for male AGA until the current wave.",
  },
  {
    id: "dutasteride",
    name: "Dutasteride 0.5 mg",
    aka: "Avodart",
    evidence: "offlabel",
    horizon: "rescue",
    mechanism:
      "Dual type I + II 5α-reductase blockade. ~90% DHT suppression. Roughly 3× type II potency of finasteride and ~100× on type I.",
    can: "Outperform finasteride on hair count in multiple RCTs. Approved for AGA in Japan, Korea, Taiwan.",
    cannot:
      "Erase residual DHT signaling entirely. Longer half-life means a longer tail if you stop.",
    note: "Off-label in the US. Stronger pharmacology, not a different philosophy.",
  },
  {
    id: "oral-minox",
    name: "Low-dose oral minoxidil",
    evidence: "offlabel",
    horizon: "rescue",
    mechanism:
      "Systemic KATP opening. Bypasses follicular sulfotransferase. Hypertrichosis is the feature, not only a side effect — existence proof that shafts can exceed a person’s remembered baseline in non-scalp skin.",
    can: "Improve density and caliber when topical fails. Useful in women and men under specialist care.",
    cannot:
      "Ignore hemodynamics. Fluid retention, tachycardia, and rare pericardial risk scale with dose — the old Loniten doses are not the hair doses.",
    note: "Typical studied hair ranges are low milligrams. This atlas does not prescribe.",
  },
  {
    id: "transplant",
    name: "Follicular unit transplant",
    aka: "FUE / FUT",
    evidence: "standard",
    horizon: "rescue",
    mechanism:
      "Donor dominance (Orentreich): occipital follicles keep their androgen resistance after moving. You redistribute a finite organ inventory.",
    can: "Rebuild a hairline and crown with living, cycling follicles.",
    cannot:
      "Increase total count. Outrun progressive native loss without medical rescue. Invent density above donor supply. Promise that grafted density holds for life.",
    note: "Surgery is logistics. Biology is the bottleneck. In one study of 112 men, grafted density was unchanged in only 9% between year one and year four (Kumaresan 2020).",
  },
  {
    id: "lllt",
    name: "Low-level laser",
    evidence: "cleared",
    horizon: "rescue",
    mechanism:
      "Red/near-IR photobiomodulation (~650–680 nm) on cytochrome c oxidase; downstream nitric oxide and ATP. Adjunct, not a substitute.",
    can: "Small density gains as add-on in early AGA.",
    cannot: "Replace anti-androgens or surgery. Overcome empty scalp.",
    note: "FDA-cleared devices, heterogeneous trials.",
  },
  {
    id: "prp",
    name: "Platelet-rich plasma",
    evidence: "offlabel",
    horizon: "rescue",
    mechanism:
      "Autologous growth factors (PDGF, VEGF, IGF-1) injected into dermis. Protocol chaos is the evidence problem.",
    can: "Modest density/thickness in some RCTs, especially women.",
    cannot: "Be compared across clinics. Guarantee a response. Create follicles.",
    note: "Signal is real enough to study, too noisy to worship.",
  },
  {
    id: "microneedling",
    name: "Microneedling",
    evidence: "offlabel",
    horizon: "rescue",
    mechanism:
      "Controlled wounding. Wnt, growth-factor release, and better topical penetration. Related in spirit to wound-induced neogenesis — but cosmetic needling is not full-thickness WIHN.",
    can: "Boost minoxidil response in small trials.",
    cannot: "Safely de novo a hairline. Replace drugs.",
    note: "Technique-sensitive. Infection and scarring are the failure mode.",
  },
  {
    id: "jak",
    name: "JAK inhibitors",
    aka: "Baricitinib, ritlecitinib, deuruxolitinib",
    evidence: "fda",
    horizon: "rescue",
    mechanism:
      "Block IFN-γ / JAK-STAT attack on the follicle in alopecia areata. This is immune privilege restored, not DHT reversed.",
    can: "Regrow complete heads of hair in severe AA. First-line for that disease.",
    cannot: "Treat androgenetic alopecia. They are the wrong disease.",
    note: "If the loss is patchy and sudden, you may not have the problem you think you have.",
  },
];

export type PipelineItem = {
  id: string;
  name: string;
  org: string;
  phase: string;
  year: string;
  mechanism: string;
  signal: string;
  why: string;
  horizon: Horizon;
  recordKind?: "trial" | "program";
  status?: TrialStatus;
  statusLabel?: string;
  sourceStatus?: string;
  registryIds?: { study: string; id: string; url: string }[];
  milestones?: {
    study: string;
    phase: string;
    status: TrialStatus;
    sourceDate: string;
    outcome: string;
  }[];
  review?: { date: string; sources: { label: string; url: string; sourceDate?: string }[] };
};

const parseHorizon = (value: string, id: string): Horizon => {
  const allowed: Horizon[] = ["rescue", "multiply", "invent"];
  if (!allowed.includes(value as Horizon)) {
    throw new Error(`Unsupported ${id} horizon: ${value}`);
  }
  return value as Horizon;
};

const parseTrialStatus = (value: string, id: string): TrialStatus => {
  const allowed: TrialStatus[] = [
    "planned",
    "authorized",
    "recruiting",
    "completed",
    "results-reported",
    "approved",
  ];
  if (!allowed.includes(value as TrialStatus)) {
    throw new Error(`Unsupported ${id} trial status: ${value}`);
  }
  return value as TrialStatus;
};

type RawPipelineRecordJson = {
  id: string;
  name: string;
  org: string;
  phase: string;
  year: string;
  mechanism: string;
  signal: string;
  why: string;
  horizon: string;
  status?: string;
  statusLabel?: string;
  sourceStatus?: string;
  registryIds?: { study: string; id: string; url: string }[];
  milestones?: {
    study: string;
    phase: string;
    status: string;
    sourceDate: string;
    outcome: string;
  }[];
  review?: { date: string; sources: { label: string; url: string; sourceDate?: string }[] };
};

function toPipelineItem(
  record: RawPipelineRecordJson,
  recordKind: "trial" | "program",
): PipelineItem {
  return {
    id: record.id,
    name: record.name,
    org: record.org,
    phase: record.phase,
    year: record.year,
    mechanism: record.mechanism,
    signal: record.signal,
    why: record.why,
    horizon: parseHorizon(record.horizon, record.id),
    recordKind,
    ...(record.status ? { status: parseTrialStatus(record.status, record.id) } : {}),
    ...(record.statusLabel ? { statusLabel: record.statusLabel } : {}),
    ...(record.sourceStatus ? { sourceStatus: record.sourceStatus } : {}),
    ...(record.registryIds ? { registryIds: record.registryIds } : {}),
    ...(record.milestones
      ? {
          milestones: record.milestones.map((milestone) => ({
            ...milestone,
            status: parseTrialStatus(milestone.status, record.id),
          })),
        }
      : {}),
    ...(record.review ? { review: record.review } : {}),
  };
}

export const pipeline: PipelineItem[] = [
  toPipelineItem(clascoteroneRecord, "trial"),
  toPipelineItem(pp405Record, "trial"),
  toPipelineItem(vdphl01Record, "trial"),
  toPipelineItem(kx826Record, "trial"),
  toPipelineItem(organtechRecord, "program"),
  toPipelineItem(hmi115Record, "trial"),
  toPipelineItem(epi001Record, "trial"),
  toPipelineItem(abs201Record, "trial"),
  toPipelineItem(gt20029Record, "trial"),
  toPipelineItem(olx72021Record, "trial"),
  toPipelineItem(tdm105795Record, "trial"),
  {
    id: "amp303",
    name: "AMP-303",
    org: "Amplifica",
    phase: "First-in-human feasibility study reported",
    year: "2024–2025",
    mechanism:
      "Intradermal injectable for androgenetic alopecia; sponsor reports it stimulates transition of vellus hairs into non-vellus hairs. The 2025 SID poster describes it as a novel polysaccharide.",
    signal:
      "Sponsor-reported first-in-human study: randomized, double-blind, placebo-controlled, multicenter, bilateral paired (AMP-303 one side, placebo the other) in men aged 18–45. A significantly higher proportion of subjects showed >15% increase in non-vellus hair count vs placebo at 60 days and >10% at 150 days after one cycle; no severe adverse events reported.",
    why: "Early sponsor-reported signal from one treatment cycle; confirmation in additional trials is still ahead.",
    horizon: "rescue",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Amplifica press release, 30 Sep 2024",
          url: "https://amplificabio.com/amplificas-amp-303-study-unveils-new-hope-for-hair-loss-treatments/",
        },
        {
          label: "Amplifica SID poster release, 7 May 2025",
          url: "https://finance.yahoo.com/news/amplifica-present-positive-clinical-outcomes-130000545.html",
        },
      ],
    },
  },
  {
    id: "et02",
    name: "ET-02",
    org: "Eirion Therapeutics",
    phase: "First-in-man trial reported; Phase 2 expected 2027",
    year: "2025–2027",
    mechanism:
      "Topical small molecule; company describes a non-hormonal mechanism that restores normal function to hair-follicle stem cells in age-related hair loss.",
    signal:
      "Double-blind, placebo-controlled, dose-ranging first-in-man study of 24 subjects at three U.S. sites: once-daily 5% ET-02 for 4 weeks produced a 6-fold increase in non-vellus hair count vs pooled placebo at week 5, with a dose response; safe and well tolerated. Company expects a six-month Phase 2 trial to begin in 2027.",
    why: "Topical rescue candidate with a small company-reported signal; Phase 2 has not started.",
    horizon: "rescue",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Eirion press release, 8 Jan 2025",
          url: "https://www.eirionthera.com/single-post/eirion-therapeutics-announces-potential-breakthrough-treatment-for-hair-loss-based-on-first-in-man-c",
        },
        {
          label: "Eirion press release via BioSpace, 16 Sep 2026",
          url: "https://www.biospace.com/press-releases/eirion-therapeutics-to-present-promising-first-in-human-et-02-data-at-the-third-bcn-hair-meeting",
        },
      ],
    },
  },
  {
    id: "wihn",
    name: "Wound-induced neogenesis",
    org: "Academic (Ito 2007 → present)",
    phase: "Preclinical / translational",
    year: "—",
    mechanism:
      "Large full-thickness wounds in mice regenerate de novo follicles via epidermal Wnt, Fgf9 from γδ T cells, Shh, IL-6/STAT3, and TLR3–retinoic acid. Adult humans usually scar instead.",
    signal:
      "Proof that the embryonic placode program can rerun after birth. Human WIHN is unreliable; that is the research problem.",
    why: "The existence proof for Invent. Not a clinic you book.",
    horizon: "invent",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Ito 2007, Nature (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/17507982/" },
        { label: "Gay 2013, Nat Med (PubMed)", url: "https://pubmed.ncbi.nlm.nih.gov/23727932/" },
        {
          label: "Nelson 2015, Cell Stem Cell (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/26253200/",
        },
        {
          label: "Kim 2019, Nat Commun (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/31243280/",
        },
      ],
    },
  },
  toPipelineItem(cccaWoundPilotRecord, "trial"),
  {
    id: "ipsc-organoid",
    name: "iPSC follicle organoids",
    org: "Stemson-class approaches",
    phase: "Preclinical",
    year: "—",
    mechanism:
      "Reprogram a patient’s cells to pluripotency, differentiate epithelial and dermal lineages, assemble a follicle. In principle unbounded count.",
    signal:
      "Stemson Therapeutics pursued this and wound down around 2024. The biology did not become false when the company did.",
    why: "The only path that is truly unlimited. Tumor risk, assembly, and vascularization are why it is slow.",
    horizon: "invent",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Lee 2020, Nature 582:399-404",
          url: "https://www.nature.com/articles/s41586-020-2352-3",
        },
        {
          label: "Follicle Thought on Stemson shutdown, Dec 2024",
          url: "https://folliclethought.com/updates/stemson-therapeutics-shuts-down/",
        },
      ],
    },
  },
];

export const packing = {
  typicalYoung: 180,
  denseOccipital: 280,
  thinningVertex: 80,
  geometricCap: 420,
  hypertrichosisMultiple: 1.8,
};

export const genes = [
  {
    id: "ar",
    name: "AR",
    role: "Androgen receptor in the dermal papilla. Poly-Q repeats and scalp expression explain why brothers diverge. Clascoterone blocks that receiver from outside. A DNA edit would have to change it inside each papilla, and still would not be a whole-scalp cure.",
  },
  {
    id: "edar",
    name: "EDA / EDAR",
    role: "Placode-density pathway. Gain-of-function EDAR (East Asian V370A) already thickens hair and increases gland density. The existence proof that follicle number is genetically tunable.",
  },
  {
    id: "wnt",
    name: "Wnt / β-catenin",
    role: "The on-switch for anagen and for neogenesis. Too little: telogen. Too much, too long: stem-cell exhaustion and tumor risk (Castilho 2009). The invent horizon lives or dies on spatiotemporal control.",
  },
  {
    id: "shh",
    name: "Sonic hedgehog",
    role: "Required to complete a follicle after the placode. Also required for WIHN. Not a cream.",
  },
  {
    id: "cxxc5",
    name: "CXXC5",
    role: "Wnt negative regulator upregulated in AGA. Inhibitors (KY19382 class) are preclinical attempts to potentiate Wnt without soaking the whole epidermis.",
  },
  {
    id: "mpc",
    name: "MPC1 / lactate",
    role: "Metabolic gate in HFSCs. PP405’s target neighborhood. A reminder that stem cells can be present and still asleep.",
  },
];

export const myths = [
  {
    q: "Bald means the follicles are gone.",
    a: "Often false in AGA. Miniaturized and telogen-arrested organs can persist for years. Scarring alopecias (lichen planopilaris, CCCA) actually destroy the organ — different disease, different hopelessness.",
  },
  {
    q: "You can out-supplement DHT.",
    a: "Saw palmetto is a weak 5AR story. Biotin fixes biotin deficiency, not AGA. Iron/vitamin D matter when deficient. None of them invent follicles.",
  },
  {
    q: "Transplants give you more hair.",
    a: "They give you rearranged hair. Donor is finite. That is why multiply exists as a research program.",
  },
  {
    q: "A drug will make you denser than childhood.",
    a: "Rescue restores toward the original map. Shafts can occasionally outgrow a remembered baseline (oral minoxidil hypertrichosis). Count above endowment requires invention.",
  },
  {
    q: "Hair loss is one disease.",
    a: "AGA, AA, telogen effluvium, traction, scarring. JAK inhibitors can resurrect an AA scalp and do nothing for a Norwood V. Diagnosis before stack.",
  },
];

export const deskPrompts = [
  "Can a bald scalp grow more follicles than it was born with?",
  "What does PP405 actually do that minoxidil does not?",
  "Why is the occipital donor resistant to DHT?",
  "Is clascoterone just topical finasteride?",
  "What would a scalp androgen-receptor edit have to solve before balding stopped?",
  "Could a DNA edit change hair color without restoring gray?",
];

export function evidenceLabel(e: Evidence) {
  const map: Record<Evidence, string> = {
    fda: "FDA approved / indicated",
    standard: "Standard of care",
    offlabel: "Off-label, human data",
    cleared: "FDA cleared device",
    phase3: "Phase 3",
    phase2: "Phase 2",
    phase1: "Phase 1",
    preclinical: "Preclinical",
    theoretical: "Theoretical",
  };
  return map[e];
}

export function horizonLabel(h: Horizon) {
  return h[0]!.toUpperCase() + h.slice(1);
}
