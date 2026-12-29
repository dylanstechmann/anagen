const norwood = [
  { stage: 1, label: "I", title: "No recession", visible: 0.98, dormant: 0.02 },
  { stage: 2, label: "II", title: "Temporal recession", visible: 0.88, dormant: 0.08 },
  { stage: 3, label: "III", title: "Deep temples", visible: 0.7, dormant: 0.18 },
  { stage: 4, label: "IV", title: "Vertex opens", visible: 0.48, dormant: 0.28 },
  { stage: 5, label: "V", title: "Bridge thinning", visible: 0.32, dormant: 0.3 },
  { stage: 6, label: "VI", title: "Crown-frontal merge", visible: 0.16, dormant: 0.28 },
  { stage: 7, label: "VII", title: "Horseshoe", visible: 0.06, dormant: 0.18 },
];

const hairHorizons = [
  [
    "I",
    "Rescue",
    "The follicle is usually still there",
    "Pattern baldness is miniaturization, not erasure. Genetically susceptible follicles shrink under DHT until the shaft is vellus or the cycle stalls in telogen. Rescue means keeping the organ alive, blocking the androgen signal, and pushing the cycle back into anagen.",
    "Cannot create follicles you were never born with. Donor-limited if you transplant.",
  ],
  [
    "II",
    "Multiply",
    "One follicle into many",
    "Hair cloning is epithelial-mesenchymal reconstitution: take a follicle, expand the inductive cells, and rebuild germs. Takashi Tsuji says his method can turn one follicle into 50-100, a figure from an interview rather than published data. If it holds, you stop playing zero-sum with the occipital donor.",
    "Still your genome, still your androgen receptors. Not approved. Preclinical; preparing for clinical research with no confirmed first-in-human date.",
  ],
  [
    "III",
    "Invent",
    "De novo organs after birth",
    "Humans lay down their scalp follicle map in utero, roughly weeks 9-14. After that, new follicles do not appear except in rare wound-induced neogenesis, and in theory via iPSC organoids or forced placode programs.",
    "No clinical path yet. Geometry, blood supply, and cancer-safe Wnt control are the real ceilings.",
  ],
];

const treatments = [
  [
    "Topical minoxidil",
    "Rogaine 5%",
    "FDA",
    "Rescue",
    "KATP opener. Prolongs anagen; can widen shaft diameter. Follicular sulfotransferase must activate it.",
    "Thicken miniaturizing hairs. Slow loss.",
    "Build new follicles. Reverse a fibrotic empty scalp.",
  ],
  [
    "Oral finasteride 1 mg",
    "Propecia",
    "FDA",
    "Rescue",
    "Type II 5-alpha-reductase inhibitor. Cuts circulating DHT ~70% and scalp DHT ~60%.",
    "Halt most AGA progression in men. Partial vertex regrowth.",
    "Help follicles that are gone. Treat female-pattern loss the same way.",
  ],
  [
    "Dutasteride 0.5 mg",
    "Avodart",
    "Off-label US",
    "Rescue",
    "Dual type I + II blockade. ~90% DHT suppression.",
    "Outperform finasteride on hair count in multiple RCTs.",
    "Erase residual DHT signaling entirely.",
  ],
  [
    "Low-dose oral minoxidil",
    "",
    "Off-label",
    "Rescue",
    "Systemic KATP opening. Bypasses follicular sulfotransferase.",
    "Improve density when topical fails, under specialist care.",
    "Ignore hemodynamics. This atlas does not prescribe.",
  ],
  [
    "Follicular unit transplant",
    "FUE / FUT",
    "Standard",
    "Rescue",
    "Donor dominance: occipital follicles keep androgen resistance after moving.",
    "Rebuild a hairline with living, cycling follicles.",
    "Increase total count. Invent density above donor supply. Promise that grafted density holds for life.",
  ],
  [
    "Low-level laser",
    "",
    "FDA cleared",
    "Rescue",
    "Red/near-IR photobiomodulation on cytochrome c oxidase.",
    "Small density gains as add-on in early AGA.",
    "Replace anti-androgens or surgery.",
  ],
  [
    "Platelet-rich plasma",
    "",
    "Off-label",
    "Rescue",
    "Autologous growth factors injected into dermis. Protocol chaos is the evidence problem.",
    "Modest density in some RCTs.",
    "Guarantee a response. Create follicles.",
  ],
  [
    "Microneedling",
    "",
    "Off-label",
    "Rescue",
    "Controlled wounding. Wnt release and better topical penetration.",
    "Boost minoxidil response in small trials.",
    "Safely de novo a hairline.",
  ],
  [
    "JAK inhibitors",
    "Baricitinib, ritlecitinib, deuruxolitinib",
    "FDA for AA",
    "Rescue",
    "Block IFN-gamma / JAK-STAT attack in alopecia areata.",
    "Regrow complete heads of hair in severe AA.",
    "Treat androgenetic alopecia. Wrong disease.",
  ],
];

const pipeline = [
  {
    id: "clascoterone",
    dataKey: "clascoterone",
    name: "Clascoterone 5% solution",
    org: "Cosmo Pharmaceuticals",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Investigational topical androgen-receptor antagonist.",
    signal: "The shared Clascoterone trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "pp405",
    dataKey: "pp405",
    name: "PP405",
    org: "Pelage Pharmaceuticals (UCLA lineage)",
    phase:
      "Phase 2a completed with registry results posted; AWAKEN Phase 2/3 recruiting (~600 men); AWAKENING Phase 2 recruiting (~200 women)",
    year: "2024–2028",
    mechanism:
      "Topical mitochondrial pyruvate carrier inhibitor aimed at dormant bulge hair-follicle stem cells via lactate-linked reactivation.",
    signal:
      "Phase 2a (NCT06393452; 78 adults) completed with registry results posted; AWAKEN Phase 2/3 (NCT07819435; ~600 men, Norwood IV–V) and AWAKENING Phase 2 (NCT07907783; ~200 women) are recruiting; neither recruiting trial posts results.",
    why: "Tests rescue of follicles current anti-androgens leave behind; recruiting-trial confirmatory efficacy is not yet reported.",
    review: null,
  },
  {
    id: "vdphl01",
    dataKey: "vdphl01",
    name: "VDPHL01",
    org: "Veradermics",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Extended-release oral minoxidil formulation.",
    signal: "The shared VDPHL01 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "kx-826",
    dataKey: "kx-826",
    name: "KX-826 (pyrilutamide)",
    org: "Kintor Pharmaceutical",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Investigational topical androgen-receptor antagonist.",
    signal: "The shared KX-826 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "organtech",
    dataKey: "organtech",
    name: "Follicle germ reconstitution",
    org: "OrganTech / Takashi Tsuji",
    phase: "Preclinical; preparing for clinical research",
    year: "2027–2028 target, unconfirmed",
    mechanism:
      "Bioengineered hair-follicle germs from epithelial and mesenchymal cells plus a third accessory mesenchymal population for full-size cycling follicles. The 50–100 follicles from one is an interview claim, not published data.",
    signal:
      "Preclinical only: full-size cycling follicles shown in mice (Toyoshima et al, BBRC 2026); preparing for clinical research with no confirmed first-in-human date.",
    why: "The multiply horizon. Donor supply ceases to be a hard cap if bioengineered germs take, pattern, and cycle in humans.",
    review: null,
  },
  {
    id: "hmi-115",
    dataKey: "hmi-115",
    name: "HMI-115",
    org: "Hope Medicine",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Monoclonal antibody against the prolactin receptor.",
    signal: "The shared HMI-115 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "epi-001",
    dataKey: "epi-001",
    name: "EPI-001",
    org: "Epibiotech",
    phase: "Clinical program",
    mechanism: "Investigational therapy using the participant's own dermal papilla cells.",
    signal: "Trial status and endpoints are shown when the shared record loads.",
    review: null,
  },
  {
    id: "abs-201",
    dataKey: "abs-201",
    name: "ABS-201",
    org: "Absci",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Monoclonal antibody against the prolactin receptor.",
    signal: "The shared ABS-201 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "gt20029",
    dataKey: "gt20029",
    name: "GT20029",
    org: "Kintor Pharmaceutical",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Investigational topical androgen-receptor degrader.",
    signal: "The shared GT20029 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "olx72021",
    dataKey: "olx72021",
    name: "OLX72021 (OLX104C)",
    org: "OliX Pharmaceuticals",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism:
      "Investigational scalp-injected RNA-interference drug aimed at the androgen receptor.",
    signal: "The shared OLX72021 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "tdm-105795",
    dataKey: "tdm-105795",
    name: "TDM-105795",
    org: "Technoderma Medicines",
    phase: "Clinical program",
    year: "Review unavailable",
    mechanism: "Investigational topical thyroid-hormone-receptor agonist.",
    signal: "The shared TDM-105795 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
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
    org: "Academic (Ito 2007)",
    phase: "Preclinical",
    year: "-",
    mechanism:
      "Large full-thickness wounds in mice regenerate de novo follicles via epidermal Wnt and related programs.",
    signal: "Proof the embryonic placode program can rerun after birth. Human WIHN is unreliable.",
    why: "Existence proof for Invent. Not a clinic you book.",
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
  {
    id: "ccca-wound-pilot",
    dataKey: "ccca-wound-pilot",
    name: "CCCA wound-healing pilot",
    org: "Johns Hopkins University",
    phase: "Exploratory human study",
    mechanism: "The study asked whether wound healing could stimulate hair growth in scarring alopecia.",
    signal: "Participant counts and results appear once the shared record loads.",
    review: null,
  },
  {
    id: "ipsc-organoid",
    name: "iPSC follicle organoids",
    org: "Stemson-class",
    phase: "Preclinical",
    year: "-",
    mechanism: "Reprogram a patient's cells, differentiate lineages, assemble a follicle.",
    signal:
      "Stemson wound down around 2024. The biology did not become false when the company did.",
    why: "The only path that is truly unlimited. Tumor risk and vascularization are why it is slow.",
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

const hairCompareTrials = [
  {
    id: "clascoterone",
    dataKey: "clascoterone",
    name: "Clascoterone 5% solution",
    sponsor: "Cosmo Pharmaceuticals",
    phase: "Clinical program",
    target: "Androgen receptor (AR)",
    horizon: "I · Rescue",
    mechanism: "Investigational topical androgen-receptor antagonist.",
    evidence: "The shared Clascoterone trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "pp405",
    dataKey: "pp405",
    name: "PP405",
    sponsor: "Pelage Pharmaceuticals / UCLA",
    phase:
      "Phase 2a completed with registry results posted; AWAKEN Phase 2/3 recruiting (~600 men); AWAKENING Phase 2 recruiting (~200 women)",
    target: "Mitochondrial Pyruvate Carrier (MPC1)",
    horizon: "I · Rescue",
    mechanism:
      "Topical MPC inhibitor shifting follicle stem-cell metabolism toward lactate-linked reactivation.",
    evidence:
      "Phase 2a completed in 78 adults with registry results posted; AWAKEN (men) and AWAKENING (women) recruiting with no results posted.",
    limits:
      "Requires surviving bulge stem cells; Phase 2a used 28 days of blinded treatment; AWAKEN enrolls Norwood IV–V, explicitly not completely bald scalps.",
    timeline:
      "AWAKEN Phase 2/3 (NCT07819435) started 2026-09-21 and first dosed October 2026 per the sponsor; AWAKENING Phase 2 (NCT07907783) started 2026-11-10.",
    review: null,
  },
  {
    id: "vdphl01",
    dataKey: "vdphl01",
    name: "VDPHL01",
    sponsor: "Veradermics",
    phase: "Clinical program",
    target: "Minoxidil formulation; clinical outcome record",
    horizon: "I · Rescue",
    mechanism: "Extended-release oral minoxidil formulation.",
    evidence: "The shared VDPHL01 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "kx-826",
    dataKey: "kx-826",
    name: "KX-826 (pyrilutamide)",
    sponsor: "Kintor Pharmaceutical",
    phase: "Clinical program",
    target: "Androgen receptor (AR)",
    horizon: "I · Rescue",
    mechanism: "Investigational topical androgen-receptor antagonist.",
    evidence: "The shared KX-826 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "tsuji-germ",
    dataKey: "organtech",
    name: "Follicle Germ Reconstitution",
    sponsor: "OrganTech / Takashi Tsuji (RIKEN)",
    phase: "Preclinical; preparing for clinical research",
    target: "Epithelial-Mesenchymal Germ Reconstitution",
    horizon: "II · Multiply",
    mechanism:
      "Bioengineered hair-follicle germs from epithelial and mesenchymal cells plus a third accessory mesenchymal population.",
    evidence:
      "Preclinical validation in mice demonstrating full-size cycling follicles (Toyoshima et al, BBRC 2026); humanization and clinical preparation ongoing.",
    limits:
      "Passaged dermal papilla cells lose inductive identity rapidly; automated clinical-scale micro-assembly and human confirmation remain unestablished. Unapproved; no confirmed first-in-human date.",
    timeline: "Preparing for clinical research; no confirmed first-in-human date.",
    review: null,
  },
  {
    id: "hmi-115",
    dataKey: "hmi-115",
    name: "HMI-115",
    sponsor: "Hope Medicine",
    phase: "Clinical program",
    target: "Prolactin receptor (PRLR)",
    horizon: "I · Rescue",
    mechanism: "Monoclonal antibody against the prolactin receptor.",
    evidence: "The shared HMI-115 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "epi-001",
    dataKey: "epi-001",
    name: "EPI-001",
    sponsor: "Epibiotech",
    phase: "Clinical program",
    target: "Dermal papilla support for existing follicles",
    horizon: "I · Rescue",
    mechanism: "Investigational therapy using the participant's own dermal papilla cells.",
    evidence: "Trial status and endpoints are shown when the shared record loads.",
    limits: "The study measures safety and hair growth.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "abs-201",
    dataKey: "abs-201",
    name: "ABS-201",
    sponsor: "Absci",
    phase: "Clinical program",
    target: "Prolactin receptor (PRLR)",
    horizon: "I · Rescue",
    mechanism: "Monoclonal antibody against the prolactin receptor.",
    evidence: "The shared ABS-201 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "gt20029",
    dataKey: "gt20029",
    name: "GT20029",
    sponsor: "Kintor Pharmaceutical",
    phase: "Clinical program",
    target: "Androgen receptor (AR), degraded",
    horizon: "I · Rescue",
    mechanism: "Investigational topical androgen-receptor degrader.",
    evidence: "The shared GT20029 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "olx72021",
    dataKey: "olx72021",
    name: "OLX72021 (OLX104C)",
    sponsor: "OliX Pharmaceuticals",
    phase: "Clinical program",
    target: "Androgen receptor (AR) messenger RNA",
    horizon: "I · Rescue",
    mechanism:
      "Investigational scalp-injected RNA-interference drug aimed at the androgen receptor.",
    evidence: "The shared OLX72021 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "tdm-105795",
    dataKey: "tdm-105795",
    name: "TDM-105795",
    sponsor: "Technoderma Medicines",
    phase: "Clinical program",
    target: "Thyroid hormone receptor",
    horizon: "I · Rescue",
    mechanism: "Investigational topical thyroid-hormone-receptor agonist.",
    evidence: "The shared TDM-105795 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "wihn",
    name: "Wound-Induced Hair Neogenesis (WIHN)",
    sponsor: "Academic (George Cotsarelis / Mayumi Ito)",
    phase: "Preclinical / Mechanistic",
    target: "Epidermal Wnt / beta-catenin & dsRNA",
    horizon: "III · Invent",
    mechanism:
      "Full-thickness cutaneous wounding activates embryonic morphogenetic programs; TLR3 sensing of double-stranded RNA triggers de novo placode formation.",
    evidence:
      "Robust de novo follicle generation in adult mice with cycling pigmented hair shafts and stem cell niches.",
    limits:
      "Human wound healing favors rapid fibrotic scarring rather than embryonic organogenesis; attempting deep wounds clinically is dangerous and unreliable.",
    timeline: "Basic science model only; not an actionable clinical product.",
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
  {
    id: "ccca-wound-pilot",
    dataKey: "ccca-wound-pilot",
    name: "CCCA wound-healing pilot",
    sponsor: "Johns Hopkins University",
    phase: "Exploratory human study",
    target: "Hair growth in scarred scalp",
    horizon: "III · Invent",
    mechanism: "The study asked whether wound healing could stimulate hair growth in scarring alopecia.",
    evidence: "Participant counts and results appear once the shared record loads.",
    limits: "The outcome counts visible hairs.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "ipsc-organoid",
    name: "iPSC Follicle Organoids",
    sponsor: "Stemson-class / Academic Consortia",
    phase: "Preclinical",
    target: "Pluripotent Stem Cell Differentiation",
    horizon: "III · Invent",
    mechanism:
      "Reprogram autologous somatic cells into pluripotency, differentiate into hair follicle dermal papilla and epidermal lineages, self-assemble skin organoids.",
    evidence:
      "Skin organoids grown from human iPSCs can generate stratified epidermis with follicle buds and sebaceous glands in immunocompromised mice.",
    limits:
      "Oncogenic transformation risk from pluripotent cells, graft disorganization, hair angle control, vascularization, and immense manufacturing cost.",
    timeline: "Long-range research horizon (>2030 for human clinical translation).",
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

const anatomy = [
  [
    "Hair shaft",
    "Dead keratin extruded by the matrix. Diameter is set by dermal papilla volume. Terminal scalp hair is typically 60-100 um; vellus is ~30 um or less.",
  ],
  [
    "Bulge - stem-cell niche",
    "Quiescent epithelial stem cells sit where the arrector pili inserts. PP405's claim is metabolic: wake these cells by shifting mitochondria toward lactate.",
  ],
  [
    "Sebaceous gland",
    "Same pilosebaceous unit. Oily scalp is not the disease; androgen-sensitive follicles are.",
  ],
  [
    "Isthmus",
    "The permanent portion of the follicle. Below it, the cycling part can regress. This is why a bald scalp can still hold an organ.",
  ],
  [
    "Bulb and matrix",
    "The factory floor. Matrix keratinocytes proliferate only in anagen. DHT shortens the cycle so the shaft never reaches terminal caliber.",
  ],
  [
    "Dermal papilla",
    "The inductive mesenchyme. Papilla size tracks shaft thickness. Lose inductive identity in culture and you lose cloning.",
  ],
];

const cycle = [
  [
    "Anagen",
    "2-6 years / 85-90%",
    "Growth. Matrix on. The only phase that produces a visible fiber.",
  ],
  ["Catagen", "2-3 weeks / ~1%", "Controlled involution. The bulb detaches from the papilla."],
  [
    "Telogen",
    "2-4 months / 10-15%",
    "Rest. AGA shortens anagen and relatively lengthens telogen until the fiber is a vellus ghost.",
  ],
];

const genes = [
  [
    "AR",
    "Androgen receptor in the dermal papilla. Explains why brothers diverge. Clascoterone blocks that receiver from outside. A DNA edit would have to change it inside each papilla, and still would not be a whole-scalp cure.",
  ],
  [
    "EDA / EDAR",
    "Placode-density pathway. Gain-of-function EDAR already thickens hair. Follicle number is genetically tunable.",
  ],
  [
    "Wnt / beta-catenin",
    "On-switch for anagen and neogenesis. Too much, too long: stem-cell exhaustion and tumor risk.",
  ],
  [
    "Sonic hedgehog",
    "Required to complete a follicle after the placode. Also required for wound-induced neogenesis.",
  ],
  [
    "CXXC5",
    "Wnt negative regulator upregulated in AGA. Preclinical inhibitors try to potentiate Wnt locally.",
  ],
  ["MPC1 / lactate", "Metabolic gate in hair-follicle stem cells. PP405's target neighborhood."],
];

const myths = [
  [
    "Bald means the follicles are gone.",
    "Often false in AGA. Miniaturized organs can persist for years. Scarring alopecias actually destroy the organ - different disease.",
  ],
  [
    "You can out-supplement DHT.",
    "Saw palmetto is a weak 5AR story. Biotin fixes biotin deficiency, not AGA. None of them invent follicles.",
  ],
  [
    "Transplants give you more hair.",
    "They give you rearranged hair. Donor is finite. That is why multiply exists as a research program.",
  ],
  [
    "A drug will make you denser than childhood.",
    "Rescue restores toward the original map. Count above endowment requires invention.",
  ],
  [
    "Hair loss is one disease.",
    "AGA, AA, telogen effluvium, traction, scarring. JAK inhibitors can resurrect an AA scalp and do nothing for a Norwood V.",
  ],
];

const baldScope = [
  {
    meta: "Triage — the diagnosis decides the route",
    title: "One bare scalp, three different diseases",
    body: "Complete scalp hair loss has three distinct causes with completely different prospects: alopecia totalis or universalis, where the immune system attacks otherwise-healthy follicles; advanced androgenetic alopecia (Norwood VI–VII), where years of miniaturization leave follicles dormant and depleted; and primary cicatricial alopecia, where inflammation destroys follicles outright and replaces them with scar tissue. The same bare endpoint hides three different mechanisms, and the honest answer to whether hair can come back depends entirely on which one it is.",
    can: "get a specific diagnosis first — it decides which route back is even on the table",
    cannot: "treat all three the same way; a drug that works for one may do nothing for the others",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Garza 2011, J Clin Invest", url: "https://jci.org/articles/view/44478" },
        {
          label: "FDA press announcement, June 2022",
          url: "https://web.archive.org/web/20220614051142/https://www.fda.gov/news-events/press-announcements/fda-approves-first-systemic-treatment-alopecia-areata",
        },
        {
          label: "Filbrandt 2013, CMAJ",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3855115/",
        },
      ],
    },
  },
  {
    meta: "Alopecia totalis or universalis — the one with an approved drug route",
    title: "Immune-driven total loss has approved JAK inhibitors",
    body: "When total loss is the severe end of alopecia areata, the follicles are intact but under immune attack. Three JAK inhibitors are FDA-approved for severe disease: baricitinib (adults in 2022, ages 12 and up since September 2026), ritlecitinib (2023, ages 12 and up) and deuruxolitinib (2024, adults). The EU approved a fourth, upadacitinib, for ages 12 and up in July 2026; its November 2026 US label does not list alopecia areata. The main trials required at least half the scalp to be bare, so not everyone started fully bald: in THRIVE-AA1, 56% had lost 95% or more. In that group, the share reaching SALT ≤20 (at least 80% scalp coverage) by week 24 was 20.1% (8 mg) to 29.5% (12 mg), against none on placebo; only the 8 mg strength was approved. In long-term ritlecitinib data, 59.6% of people who started with no scalp hair reached SALT ≤20 at month 24 counting only those still being measured, or 36.1% when missing results are filled with each person's last score, so the honest range is about 36% to 60%. These are systemic immunosuppressants carrying a boxed warning, and stopping them usually undoes the work. When 40 people who had regrown hair on baricitinib were switched to placebo, 10–11% lost the benefit within 8 weeks, at least half within 24 weeks and 80% within 100 weeks; restarting brought the response back in 26 of 32. The Stack tab's JAK row tracks this class.",
    can: "regrow scalp hair in a meaningful share of people with complete or near-complete loss, using approved systemic therapy",
    cannot:
      "work for everyone — people with complete loss responded less often than others in the trials cited here — or reliably hold the hair without ongoing treatment",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "King et al, N Engl J Med (BRAVE-AA1/AA2)",
          url: "https://www.nejm.org/doi/full/10.1056/nejmoa2110343",
        },
        {
          label: "FDA letter extending baricitinib to ages 12 and up, 2026",
          url: "https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2026/207924Orig1s009ltr.pdf",
        },
        {
          label: "THRIVE-AA1, J Am Acad Dermatol",
          url: "https://www.jaad.org/article/S0190-9622(24)02550-7/fulltext",
        },
        {
          label: "FDA drug trials snapshot, Leqselvi",
          url: "https://www.fda.gov/drugs/drug-trials-snapshots/drug-trials-snapshots-leqselvi",
        },
        {
          label: "Litfulo US label, Dec 2026",
          url: "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6b2f9446-fb23-4741-b73a-5a2f993733c3",
        },
        { label: "ALLEGRO-LT, Br J Dermatol", url: "https://doi.org/10.1093/bjd/ljae365" },
        {
          label: "Baricitinib withdrawal study, JAMA Dermatol",
          url: "https://jamanetwork.com/journals/jamadermatology/fullarticle/2822460",
        },
        {
          label: "EMA record for upadacitinib (Rinvoq)",
          url: "https://www.ema.europa.eu/en/medicines/human/EPAR/rinvoq",
        },
        {
          label: "AbbVie on the EU approval, Jul 2026",
          url: "https://news.abbvie.com/2026-07-29-AbbVie-Announces-European-Commission-Approval-of-RINVOQ-R-upadacitinib-for-the-Treatment-of-Adults-and-Adolescents-with-Severe-Alopecia-Areata",
        },
        {
          label: "Rinvoq US label, Nov 2026",
          url: "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s032lbl.pdf",
        },
      ],
    },
  },
  {
    meta: "Advanced pattern loss, Norwood VI–VII — years of miniaturization",
    title: "Dormant, depleted, but not all gone",
    body: "A long-bald pattern scalp is not dead tissue. Garza 2011 showed that bald scalp keeps its hair-follicle stem cells in the bulge, with roughly a tenfold depletion of the CD200+/CD34+ progenitor cells they normally give rise to. Khunkhet 2021 shows that the loss is not confined to the crown: biopsies from the back of the scalp, the usual donor area, held about 25% fewer follicles in Norwood VI–VII men than in controls. Counts fell with years of hair loss, but only weakly (r = −0.23), and those men averaged seven to eight years of it, not decades. Whiting 1993 tied minoxidil response to the follicular structures counted in a biopsy: none of 5 patients with fewer than two per square millimeter regrew hair, against 72% of 32 with two to four and 86% of 7 with more than four. None of these studies measured crowns known to have been bald for decades, so how many reachable follicles remain there is unknown, and none shows an approved drug rebuilding a long-gone hairline. That is absence of evidence, not proof of impossibility — the stem cells persist, so revival stays biologically thinkable even though no current medication has demonstrated it at scale.",
    can: "preserve and often partially revive the follicles that are still drug-reachable, especially in earlier-stage loss",
    cannot:
      "promise regrowth from a decades-bald Norwood VI–VII crown with today's creams or pills alone",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Garza 2011, J Clin Invest", url: "https://jci.org/articles/view/44478" },
        {
          label: "Khunkhet et al, Front Med 2021 (back of the scalp)",
          url: "https://www.frontiersin.org/articles/10.3389/fmed.2021.790597/full",
        },
        {
          label: "Whiting 1993, J Am Acad Dermatol",
          url: "https://pubmed.ncbi.nlm.nih.gov/8496421/",
        },
      ],
    },
  },
  {
    meta: "Surgical redistribution — relocation is not restoration",
    title: "Transplant is supply-to-demand math, and supply is small",
    body: "A transplant never creates hair; it relocates follicles that resist pattern loss from the donor rim into bare zones. The average scalp holds about 50,000 follicular units but only about 12,500 of them sit in the safe permanent donor zone, and practice guidelines put lifetime safe harvest at 4,000-6,500 grafts. A completely bald scalp would need tens of thousands of grafts to approach natural density, so a worst-case Norwood VII rebuild lands around 18% of normal density in the covered area — a visible improvement, never a full head. Early take is good but not a lifetime guarantee: case series in pattern loss report more than 90% of grafts surviving, mostly over a year or less and without control groups. In the one longer study cited here, a dermatologist compared photos of 112 men at one and four years; transplanted density was unchanged in 9%, slightly lower in 28%, moderately lower in 55% and greatly lower in 8%.",
    can: "rebuild a hairline and frontal framing with your own donor hair — the only route with a decades-long track record on long-bald skin",
    cannot:
      "reach full density on a fully bald scalp; donor supply caps the result before the first incision",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Venkataram and Mysore, J Cutan Aesthet Surg",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6371726/",
        },
        {
          label: "Hair Transplant Practice Guidelines, J Cutan Aesthet Surg",
          url: "https://jcasonline.com/hair-transplant-practice-guidelines/",
        },
        {
          label: "Du et al 2026, review of punch-graft studies",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13077225/",
        },
        {
          label: "Kumaresan 2020, four-year follow-up, J Cutan Aesthet Surg",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8061642/",
        },
      ],
    },
  },
  {
    meta: "Cicatricial alopecia — the hard wall",
    title: "Scarring leaves nothing to revive",
    body: "In the primary cicatricial alopecias — lichen planopilaris, frontal fibrosing alopecia, discoid lupus, folliculitis decalvans — inflammatory destruction kills the follicle together with its bulge stem-cell niche and replaces both with fibrous tissue. Filbrandt 2013 states the mechanism plainly: the target of destruction is the stem-cell niche itself, so once an area has scarred, its follicles are gone, not dormant. The same review calls regrowth uncommon, with one exception: recent-onset cutaneous lupus, where early aggressive treatment can bring back a surprising amount. Surgery is generally useful only after the inflammation has been burned out for at least a year, and the grafts fade: across 8 observational studies of 123 patients, survival was 82.7% at 7–12 months and 39.6% at 49–72 months. This is the one form of complete hair loss with no drug route back once the scar has formed.",
    can: "stop active scarring inflammation early and keep the follicles that remain outside the scars",
    cannot: "regrow follicles from established scar — there is nothing left to stimulate",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Filbrandt 2013, CMAJ",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3855115/",
        },
        {
          label: "Graft survival in primary cicatricial alopecia, Dermatol Surg",
          url: "https://doi.org/10.1097/dss.0000000000004707",
        },
      ],
    },
  },
  {
    meta: "Neogenesis frontier — growing entirely new follicles",
    title: "Regeneration is in the lab and early trials, not the clinic",
    body: "The route that would matter most on a completely bald scalp — growing entirely new follicles — is the least mature. Wound-induced hair neogenesis is real in mice (Ito 2007, Wnt-dependent de novo follicles forming in wounded adult skin) but has never been reproduced at scale in humans. iPSC-derived skin organoids grow hair-bearing human skin in a dish (Lee 2020) but are not a tissue-ready clinical product, and one company built on iPSC follicles, Stemson Therapeutics, shut down in December 2024. HairClone went from selecting volunteers in March 2026 to injecting men with their own cultured follicle cells. Slides described by a hair-loss blog report more and thicker terminal hair at 12 weeks in all 8 men, seven Norwood III and one Norwood IV, with no control group, no published paper and no ClinicalTrials.gov entry found. Pelage's PP405 AWAKEN trial (NCT07819435, first patient dosed October 2026, phase 2/3, about 600 men) targets reactivating dormant follicle stem cells — but it enrolls Norwood IV–V, explicitly not fully-bald scalps. The Pipeline tab tracks these threads. As of this review no clinical-stage program has demonstrated regrowth on a follicle-absent pattern-bald scalp. Our own estimate, not a sourced forecast, is that neogenesis will not reach long-bald human scalps before the 2030s.",
    can: "watch the real clinical threads — AWAKEN, HairClone's first patients, organoid research — and re-check this tab every season",
    cannot:
      "claim a working neogenesis option today; nothing in or near the clinic regrows hair where follicles are absent",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Ito 2007, Nature", url: "https://pubmed.ncbi.nlm.nih.gov/17507982/" },
        {
          label: "Lee 2020, Nature 582:399-404",
          url: "https://www.nature.com/articles/s41586-020-2352-3",
        },
        {
          label: "Pelage press release, Oct 2026",
          url: "https://pelagepharma.com/press-releases/pp405-awaken-trial-first-patient-dosed/",
        },
        {
          label: "ClinicalTrials.gov NCT07819435",
          url: "https://clinicaltrials.gov/study/NCT07819435",
        },
        {
          label: "HairClone announcement, Mar 2026",
          url: "https://hairclone.me/newlook/hairclone-begins-clinical-testing/",
        },
        {
          label: "Hair Loss Cure 2020 on HairClone's slides, Nov 2026",
          url: "https://www.hairlosscure2020.com/hairclone-autologous-follicle-cell-therapy/",
        },
        {
          label: "Follicle Thought, Dec 2024",
          url: "https://folliclethought.com/updates/stemson-therapeutics-shuts-down/",
        },
      ],
    },
  },
  {
    meta: "Honest gaps — where the evidence thins out",
    title: "What nobody can promise",
    body: "Dormant versus gone: whether a decades-bald pattern scalp still holds revivable miniaturized follicles or has lost them outright is not settled by the studies cited here, and the answer for one scalp requires biopsy and hair counts, not theory. The 25% drop in follicles cited for Norwood VI–VII was measured at the back of the scalp, not on the bald crown. Counting rules change headlines: the favorable 59.6% month-24 figure for totalis and universalis counts only people still being measured, while carrying each missing person's last score forward yields 36.1%. The graft survival that falls to 39.6% comes from 123 patients with scarring alopecia across 8 observational studies, and it does not describe transplants for pattern loss. And the most advanced pattern loss is barely studied: all 12 drug trials in this atlas's dated records that state a Norwood range stop at stage V, and a Japanese cell-injection trial that allowed stage VI enrolled two such men. Odds on a 30-year-bald crown are extrapolation rather than measurement.",
    can: "say which numbers are stamped, which are favorable readings, and where the base of evidence narrows",
    cannot:
      "guarantee counts, survival rates or regrowth odds on the exact scalps the trials studied least",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "ALLEGRO-LT, Br J Dermatol", url: "https://doi.org/10.1093/bjd/ljae365" },
        {
          label: "Graft survival in primary cicatricial alopecia, Dermatol Surg",
          url: "https://doi.org/10.1097/dss.0000000000004707",
        },
        {
          label: "Khunkhet et al, Front Med 2021 (back of the scalp)",
          url: "https://www.frontiersin.org/articles/10.3389/fmed.2021.790597/full",
        },
        {
          label: "Japan trial registry, jRCTb032200148",
          url: "https://jrct.mhlw.go.jp/en-latest-detail/jRCTb032200148",
        },
      ],
    },
  },
];

const regenScope = [
  {
    meta: "The parity checklist — no open source passes it yet",
    title: "Regeneration is five terms, not one breakthrough",
    body: "Restoring the original endowment is not one discovery; it is five terms multiplied together — manufacturing throughput, engraftment take, spatial patterning, follicle maturation and repeated cycling. A method that scores on one term (say, thousands of germs per batch) still fails the product if take is low or follicles stall as pegs instead of cycling organs. Moving hair is not the same as regrowing it: relocation rearranges a finite donor supply, while regeneration must produce new, patterned, cycling organs — and no open source reviewed here shows all five passing together in a human scalp.",
    can: "read every result below against all five terms, never against a single headline number",
    cannot: "be collapsed into 'close' — one term passing is not parity",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Graft survival in primary cicatricial alopecia, Dermatol Surg",
          url: "https://doi.org/10.1097/dss.0000000000004707",
        },
        {
          label: "Hair Transplant Practice Guidelines, J Cutan Aesthet Surg",
          url: "https://jcasonline.com/hair-transplant-practice-guidelines/",
        },
      ],
    },
  },
  {
    meta: "Printed appendage-bearing skin — proof in mice",
    title: "2025: printed skin made follicles and visible shafts",
    body: "A 5% GelMA / 0.5% HAMA printed construct carrying murine epidermal stem cells and skin-derived precursors regenerated epidermis, dermis, vessels, sebaceous glands and hair follicles after grafting into nude-mouse wounds (Ma et al, Theranostics 2025). By our reading of the bar chart in Figure 5C, grafts grew roughly 830, 830 and 250 hair shafts after 0, 6 and 12 hours of pre-graft culture — a sharp fall by 12 hours that flags manufacturing robustness as the immediate problem. Four-week mouse endpoint; no human construct, original-density comparison or repeated cycling.",
    can: "treat printing as a real route to appendage-bearing skin, with the bioink and cell types now named",
    cannot:
      "claim human follicle density, durability or cycling — the fall in shafts after 12 hours of pre-culture is the honest headline",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Ma et al, Theranostics 2025", url: "https://www.thno.org/v15p2933.htm" },
        { label: "PubMed 40083946", url: "https://pubmed.ncbi.nlm.nih.gov/40083946/" },
      ],
    },
  },
  {
    meta: "Microfluidic hair germs — clearest throughput numbers",
    title: "1,450 spheres a batch gave 171 follicles",
    body: "A core–shell microfluidic hair-germ system used roughly one-thirteenth the cells of a conventional chamber assay. Per assay, 1,450 spheres yielded 171.3±33.5 follicles in the best arm versus 1.7±0.7 and 2.2±0.8 for hanging-drop controls, at six weeks in nude-mouse chambers (Chen et al, Advanced Science 2025). Newborn-mouse cells and a six-week morphology endpoint — repeated cycling and human cells remain unstudied.",
    can: "expose the variables an endowment calculation actually needs — spheres per batch, cells per sphere, follicles recovered",
    cannot: "be read as scalp-scale manufacturing or a validated human engraftment percentage",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "PMC12021125", url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12021125/" },
        { label: "PubMed 40042061", url: "https://pubmed.ncbi.nlm.nih.gov/40042061/" },
      ],
    },
  },
  {
    meta: "OrganTech — a third cell type, and a status correction",
    title: "A third mesenchymal cell enables full-size cycling follicles — in mice",
    body: "Germ reconstitution added a PDGFRα+/Sca1+/CD34-high accessory mesenchymal population to epithelial stem cells and dermal papillae, reporting full-size, cycling follicles in preclinical models (Toyoshima et al, BBRC 2026). The official pipeline page still describes humanization and preparation for clinical research and names no confirmed first-in-human date. 'First-in-human late 2026' is out of date: in a 2025 interview founder Takashi Tsuji aimed for injections of the third cell type between the end of 2027 and 2028, and for transplanted germs in 2028. The often-quoted 50–100 follicles from one also comes from that interview, not from published data. Two 2026 memoranda, with Swiss Bioscience and Aderans, are agreements to explore working together, not trials.",
    can: "count a defined third cell type as progress on biological completeness and cycling",
    cannot:
      "cite a confirmed first-in-human date — the page reviewed says preparing for clinical research",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Toyoshima et al, BBRC 2026", url: "https://pubmed.ncbi.nlm.nih.gov/41762869/" },
        {
          label: "OrganTech pipeline page",
          url: "https://www.organ-tech.jp/en/business/hair_regeneration.html",
        },
        {
          label: "HairDAO interview with Takashi Tsuji, Jul 2025",
          url: "https://anagen.xyz/blog/hair-cloning-when-will-it-be-a-reality-an-exclusive-interview-with-dr",
        },
        {
          label: "Swiss Bioscience memorandum, Sep 2026",
          url: "https://www.biospace.com/press-releases/swiss-bioscience-and-organtech-sign-mou-to-explore-strategic-collaboration-in-hair-regeneration-in-europe",
        },
        {
          label: "Aderans memorandum, Nov 2026 (Japanese)",
          url: "https://prtimes.jp/main/html/rd/p/000000021.000116188.html",
        },
      ],
    },
  },
  {
    meta: "Human-cell engineering — patterning before maturation",
    title: "Human cells form pegs and spheroids, not mature follicles",
    body: "The 2025–2026 human-cell results stay one step short of a follicle. Sourcing: human iPSC-derived ectodermal precursors sprouted only with mouse mesenchyme in chimeric organoids (Kageyama et al). Patterning: human keratinocyte–DP spheroids formed peg-like structures in micropatterned collagen, where the authors write that 'maturation into fully developed hair follicles remains to be achieved' (Siegfried et al). Delivery: 50–70 µm human DP spheroids held 92.95% viability at day 3 and made shafts in mice at 100–150 spheroids per site (Kang et al).",
    can: "build the spatial-patterning and cell-sourcing blocks the five-term checklist needs",
    cannot:
      "claim a mature, pigmented, innervated, repeatedly cycling human follicle from any of these",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Kageyama et al, ACS Biomater Sci Eng",
          url: "https://pubmed.ncbi.nlm.nih.gov/41664452/",
        },
        {
          label: "Siegfried et al, Acta Biomater",
          url: "https://pubmed.ncbi.nlm.nih.gov/42501773/",
        },
        {
          label: "Kang et al, Biomater Res",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11725629/",
        },
      ],
    },
  },
  {
    meta: "Cell-therapy scorecard — people dosed, modest gains",
    title: "Follicle-cell injections have human data, but no proof of new follicles",
    body: "The strongest evidence is Japanese: cells from the cup of the follicle's dermal sheath (S-DSC), grown from the back of the scalp and injected where hair is thinning. In a randomized, placebo-controlled trial, 65 people each received three doses and a placebo in separate spots; only the lowest dose beat placebo on hair density and thickness, at 6 and 9 months, and the effect was temporary (Tsuboi 2020). A follow-up trial gave 36 people two rounds of injections with no comparison group. Blinded photo ratings improved in 30.0% at the main endpoint, short of the 50% the trial had planned for, then peaked at 37.1% at 15 months and fell to 24.3% at 18 (Harada 2023 and 2026). Neither trial reported a serious adverse event, and some Japanese medical facilities have provided the treatment since 2024. Others are earlier. Epibiotech's EPI-001 is recruiting toward 42 people in South Korea (NCT07618195). HairClone has injected its first men, with only 12-week slides on 8 of them and no control group. RepliCel's RCH-01 reached a completed 19-person phase I/IIa study (NCT01286649) with no results posted there; its 2021 Shiseido licence termination and 2025 asset transaction are corporate milestones, not hair data. dNovo's site rests on company-reported mouse work with no peer-reviewed validation. None of these reports shows new follicles forming.",
    can: "show modest, so far temporary gains in existing hair, with no serious adverse events in the two Japanese trials",
    cannot:
      "treat thicker existing hair, a company announcement, an asset sale or mouse milestones as human follicle regeneration",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Tsuboi et al, J Am Acad Dermatol 2020",
          url: "https://pubmed.ncbi.nlm.nih.gov/32147390/",
        },
        {
          label: "Harada et al, J Dermatol 2023",
          url: "https://pubmed.ncbi.nlm.nih.gov/37752738/",
        },
        {
          label: "Harada et al, 24-month follow-up, J Dermatol 2026",
          url: "https://acrjournals.onlinelibrary.wiley.com/doi/10.1111/1346-8138.70587",
        },
        {
          label: "Japan trial registry, jRCTb032200148",
          url: "https://jrct.mhlw.go.jp/en-latest-detail/jRCTb032200148",
        },
        {
          label: "Shiseido research page on S-DSC",
          url: "https://corp.shiseido.com/en/rd/development/hair.html",
        },
        { label: "NCT07618195", url: "https://clinicaltrials.gov/study/NCT07618195" },
        {
          label: "HairClone announcement, Mar 2026",
          url: "https://hairclone.me/newlook/hairclone-begins-clinical-testing/",
        },
        {
          label: "Hair Loss Cure 2020 on HairClone's slides, Nov 2026",
          url: "https://www.hairlosscure2020.com/hairclone-autologous-follicle-cell-therapy/",
        },
        { label: "NCT01286649", url: "https://clinicaltrials.gov/study/NCT01286649" },
        {
          label: "RepliCel / Shiseido, 2021",
          url: "https://www.accessnewswire.com/newsroom/en/biotechnology/replicel-terminates-license-agreement-with-shiseido-678894",
        },
        {
          label: "Stockwatch, Feb 2025",
          url: "https://www.stockwatch.com/News/Item/Z-C!RP-3652041/C/RP",
        },
        { label: "dNovo site", url: "https://www.dnovobio.com/" },
      ],
    },
  },
  {
    meta: "Wound neogenesis — the human reality check",
    title: "A human pilot counted visible hairs in scarred scalp",
    body: "Mascharak et al. reported reduced scarring in pig wounds. A separate 2025 report described a single human transplant donor site. The Johns Hopkins pilot (NCT03491267) enrolled 24 people with central centrifugal cicatricial alopecia, a form of scarring hair loss. Nineteen started treatment and 13 were analyzed. The registry reported a mean before-and-after increase of 2.6 hairs (SD 5.89). The journal paper reports a separate estimate and says most newly counted hairs were fine or miniaturized. The authors call for histological confirmation of new follicles and an untreated comparison in future studies.",
    can: "describe the visible hair count in this scarring alopecia pilot and track how many participants contributed to it",
    cannot:
      "claim reliable donor regeneration or unlimited supply from 2.6 hairs and one case report",
    review: {
      date: "2026-12-29",
      sources: [
        {
          label: "NCT03491267 results",
          url: "https://clinicaltrials.gov/study/NCT03491267?tab=results",
        },
        {
          label: "O'Donnell et al., published CCCA pilot (2025)",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12277064/",
        },
        {
          label: "Mascharak et al, Sci Transl Med 2025",
          url: "https://pubmed.ncbi.nlm.nih.gov/39970235/",
        },
        {
          label: "Toyos et al, J Dermatol Res Ther 2025",
          url: "https://clinmedjournals.org/articles/ijdrt/journal-of-dermatology-research-and-therapy-ijdrt-11-131.php",
        },
      ],
    },
  },
  {
    meta: "Senescence — a tractable quality-control axis",
    title: "Aging cells can be cleared, but the human leap is unmade",
    body: "Senescence ties androgen drive to dermal-papilla decline: SFRP2 stabilizes FSTL1 and drives DHT-associated DP senescence (Huang et al, Aging Cell 2026); senolytic D+Q cleared senescent human DP cells and restored inductive function in a mouse reconstitution assay (Pappalardo et al, Aging Cell 2025); and an IGF-1–p53 axis links cycling and pigment decline in mice (Wang et al, Aging Cell 2025). These support senescence as a cell-product release attribute — not yet scalp-directed senolytic therapy. A first small test has begun: Rubedo's RLS-1496, a cream aimed at senescent cells, is in an open-label study planned for 8 men, with the first dosed in December 2026 and no hair results yet (NCT07984119).",
    can: "position senescence as a disease-modifying readout alongside androgen-pathway activity",
    cannot:
      "cite human evidence that clearing senescent cells restores hair — the one trial found here has no results yet",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Huang et al, Aging Cell 2026", url: "https://pubmed.ncbi.nlm.nih.gov/42698274/" },
        {
          label: "Pappalardo et al, Aging Cell 2025",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11709086/",
        },
        {
          label: "Wang et al, Aging Cell 2025",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12266755/",
        },
        { label: "NCT07984119", url: "https://clinicaltrials.gov/study/NCT07984119" },
        {
          label: "Rubedo release, Dec 2026",
          url: "https://www.morningstar.com/news/business-wire/20261207759502/rubedo-life-sciences-doses-first-patient-in-phase-2a-pattern-hair-loss-study-following-confirmatory-human-ex-vivo-results",
        },
      ],
    },
  },
  {
    meta: "Rejuvenation levers — hypothesis tier",
    title: "Reprogramming, NAD+ and mTOR: mouse and cell evidence",
    body: "Partial OSKM reprogramming improved skin repair and shifted aging markers in mice but measured no hair endpoint (Kwak et al; Browder et al). NMN altered DHT-stressed DP readouts — 41.78% inhibition of AR and 75.16% of DKK-1 at 0.316 mg/mL — in cells, and sped regrowth in DHT-treated mice; neither is human data (Xu et al). Rapamycin rescued UVA-exacerbated DHT loss in mice; the human rapamycin skin study cited here is a 2019 exploratory trial with no hair measure (Wei et al; Chung et al).",
    can: "keep these levers in a hypothesis tier with the mouse caveats attached",
    cannot: "present any as a validated human follicle-rejuvenation result",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Kwak et al, Nat Commun 2026",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12960685/",
        },
        {
          label: "Browder et al, Nat Aging 2022",
          url: "https://pubmed.ncbi.nlm.nih.gov/37118377/",
        },
        { label: "Xu et al, Molecules 2024", url: "https://www.mdpi.com/1420-3049/29/4/798" },
        {
          label: "Wei et al, J Photochem Photobiol B 2025",
          url: "https://pubmed.ncbi.nlm.nih.gov/40570815/",
        },
        {
          label: "Chung et al, GeroScience 2019",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6925069/",
        },
      ],
    },
  },
  {
    meta: "Genetics, lifestyle, benchmarks — not lifetime levers yet",
    title: "Forever hair has no human proof of concept",
    body: "AR silencing is transient RNA interference, not permanent editing — AR-27 siRNA grew hair in DHT mice (Feng et al, 2025), and a drug built on the same idea, OLX72021, is in a human trial with no hair-count result yet (NCT07327359); in vitro SFRP2 CRISPR reached 67.0% editing in DP cells with no human path (Cai et al, 2026). Lifestyle evidence for preserving density is, in the review's own words, 'limited and fragmented' (Huang et al, 2026). One cell-resolved human scalp atlas profiled 57,181 cells but only one elderly donor (Zhao et al, 2025) — a benchmark, not yet a rejuvenation target.",
    can: "define cell-type benchmarks and honest editing and hypothesis tiers",
    cannot:
      "claim permanent gene editing, a validated lifestyle lever or a general aging signature from one elderly donor",
    review: {
      date: "2026-12-28",
      sources: [
        { label: "Feng et al, J Med Chem 2025", url: "https://pubmed.ncbi.nlm.nih.gov/41001936/" },
        { label: "NCT07327359", url: "https://clinicaltrials.gov/study/NCT07327359" },
        {
          label: "Cai et al, J Cell Physiol 2026",
          url: "https://pubmed.ncbi.nlm.nih.gov/42969371/",
        },
        {
          label: "Huang et al, Front Public Health 2026",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12913381/",
        },
        { label: "Zhao et al, hLife 2025", url: "https://pubmed.ncbi.nlm.nih.gov/42903992/" },
      ],
    },
  },
];

const toothHorizons = [
  [
    "I",
    "Rescue",
    "Keep the organ if the organ is still there",
    "A punched or burned tooth is not automatically gone. Pulp can be vital. Periodontal ligament can be salvageable for minutes to hours after avulsion. Rescue is endodontics, reimplantation, regenerative pulp protocols, and periodontal regeneration.",
    "Enamel does not remodel. A necrotic socket will not host a new germ.",
  ],
  [
    "II",
    "Replace",
    "A screw is not a tooth",
    "The titanium implant osseointegrates - fuses to bone. That fusion is the opposite of a periodontal ligament. Autotransplantation of a wisdom tooth is the closer cousin: a real organ, moved.",
    "Does not restore the original tooth.",
  ],
  [
    "III",
    "Reconstitute",
    "A germ, not a finished tooth in a vat",
    "Assemble epithelial plus mesenchymal cells into a tooth germ, briefly culture it, transplant into a prepared socket so it erupts in situ. Ligament, cementum, bone, vessels, and nerves form because development is allowed to finish in the jaw.",
    "Crown shape and cusp pattern are still poorly controlled. Adult odontogenic epithelium is scarce.",
  ],
];

const methods = [
  [
    "Worse",
    "Finished tooth, grown in a vat, then inserted",
    "A fully formed crown built outside the body looks like the science-fiction object. It is the wrong object. A ligament wrapped around a root in a bioreactor does not know your socket.",
  ],
  [
    "The method",
    "Tooth germ, assembled ex vivo, erupted in situ",
    "Let epithelium and mesenchyme make a germ. Culture it to early bell. Plant it, oriented, in a living bony hole. The organ finishes itself. That is Ikeda/Tsuji.",
  ],
  [
    "Better, if the bud is there",
    "Wake a third dentition in place",
    "Humans form a vestigial third dental lamina. USAG-1 helps suppress it. TRG035 tries to take the brake off. First human target is congenital missing teeth, 2026.",
  ],
  [
    "Required after fire",
    "Rebuild the nest, then choose the organ",
    "A germ in dead bone is a sequestered curiosity. Sequence: debride, revascularize, regenerate bone and soft tissue, then germ or implant or autotransplant.",
  ],
];

const toothTreatments = [
  [
    "Reimplantation after avulsion",
    "Standard of care",
    "Rescue",
    "The original tooth, replaced in its original socket, with the original PDL if extra-oral dry time was short. Milk, saline, or specialized medium - not a napkin.",
    "Give the original organ a second chance.",
    "Undo a cooked PDL or hours of drying.",
  ],
  [
    "Endodontics / regenerative endodontics",
    "Standard / emerging",
    "Rescue",
    "Remove or revascularize the pulp. Assumes the shell is worth keeping.",
    "Keep a rooted tooth in the arch for decades.",
    "Restore enamel or a ligament that is already gone.",
  ],
  [
    "Periodontal regeneration",
    "Approved / indicated",
    "Rescue",
    "Membranes, enamel-matrix derivatives, rhPDGF-BB, and in Japan FGF-2 (REGROTH).",
    "Regain attachment on remaining roots.",
    "Grow a missing tooth.",
  ],
  [
    "PDL cell sheets",
    "Early human",
    "Rescue",
    "Autologous periodontal-ligament cells stacked as sheets (Iwata / Okano) and returned to a defect.",
    "Rebuild ligament-like attachment where a root still exists.",
    "Invent a root. Survive in thermally necrotic bone.",
  ],
  [
    "Autotransplantation",
    "Clinical",
    "Replace",
    "Move your own tooth - usually a third molar - into the gap.",
    "A real organ in the real socket. Can erupt and be moved orthodontically.",
    "Supply an extra tooth you do not have.",
  ],
  [
    "Osseointegrated implant",
    "Standard of care",
    "Replace",
    "Titanium fused to bone. Ankylosis by design.",
    "Chew. Look like a tooth from the outside.",
    "Feel, move, or remodel like a tooth.",
  ],
  [
    "Orthodontics / orthognathic",
    "Standard of care",
    "Rescue",
    "Alignment is arch form, jaw relationship, and time - not a property of enamel.",
    "Restore a bite among whatever organs remain.",
    "Be skipped just because a bioengineered tooth has pretty cusps.",
  ],
];

const toothPipe = [
  {
    id: "trg035",
    name: "TRG035 - anti-USAG-1",
    org: "Toregem / Kyoto",
    phase: "Phase I completed; Phase IIa recruiting",
    mechanism:
      "TRG035 targets USAG-1. In mouse models, anti-USAG-1 antibodies restored development of missing teeth and sometimes produced extra teeth.",
    signal:
      "Phase I is complete, with a target of 30 healthy adult men and safety as the primary outcome. The public entry has no posted results. Phase IIa is recruiting with a target of 24 children with severe congenital partial tooth agenesis. It measures the proportion with at least one growing tooth germ at week 32.",
    verdict: "Investigational for congenital tooth agenesis. Unproven for tooth loss after trauma.",
    review: {
      date: "2026-12-29",
      sources: [
        {
          label: "jRCT2051240154, TRG035 Phase I",
          url: "https://rctportal.mhlw.go.jp/en/detail?trial_id=jRCT2051240154",
        },
        {
          label: "jRCT2011260061, TRG035 Phase IIa (Japanese)",
          url: "https://rctportal.mhlw.go.jp/detail/jr?trial_id=jRCT2011260061",
        },
        {
          label: "Toregem press release, 17 Aug 2026",
          url: "https://toregem.co.jp/en/archives/10459",
        },
        {
          label: "Murashima-Suginami et al., anti-USAG-1 in animal models (2021)",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7880588/",
        },
      ],
    },
  },
  {
    id: "pdl-integrated-implant",
    dataKey: "pdl-integrated-implant",
    name: "Periodontal ligament-integrated implant",
    org: "OrganTech",
    phase: "Exploratory human device study · enrollment closed",
    mechanism: "The pilot uses periodontal ligament left in a fresh extraction socket.",
    signal: "Interim observations cover four people. Human orthodontic movement remains unproven.",
  },
  {
    id: "bioengineered-tooth-germ",
    name: "Bioengineered tooth germ",
    org: "Tsuji / OrganTech",
    phase: "Preclinical; translation intended",
    mechanism:
      "Reconstitute an early-bell germ, organ-culture it, transplant into a bony hole. In adult mice it erupted and formed enamel, dentin, pulp, PDL, cementum, bone, and vessels.",
    signal: "Proof that a germ, not a finished tooth, is the unit of reconstitution.",
    verdict: "The good ex-vivo method.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Ikeda 2009, PNAS 106:13475-13480",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2720406/",
        },
      ],
    },
  },
  {
    id: "pdl-cell-sheets",
    name: "Autologous PDL cell sheets",
    org: "TMDU / Iwata",
    phase: "Human series",
    mechanism: "Cell-sheet engineering of periodontal ligament cells onto remaining roots.",
    signal: "Ten-patient study: clinical and radiographic improvement.",
    verdict: "A ligament factory for teeth that still exist.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Iwata 2018, Regen Ther 9:38-44 (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/30525074/",
        },
      ],
    },
  },
  {
    id: "regroth",
    name: "FGF-2 (trafermin, REGROTH)",
    org: "Kaken - Japan approval",
    phase: "Approved in Japan 2016-",
    mechanism: "0.3% recombinant FGF-2 in a periodontal defect after flap surgery.",
    signal:
      "Phase III randomized trials: placebo-controlled and non-inferiority vs enamel matrix derivative. Approved in Japan 2016. Not a US indication.",
    verdict: "Frame, not the painting.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Kitamura 2016, J Bone Miner Res 31:806-814 (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/26547659/",
        },
        {
          label: "Mikami 2022, Regen Ther 21:271-276",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9440263/",
        },
      ],
    },
  },
  {
    id: "ipsc-tooth-organoid",
    name: "iPSC tooth organoids",
    org: "Academic",
    phase: "Preclinical",
    mechanism: "Reprogram a patient's cells, differentiate odontogenic lineages, assemble a germ.",
    signal: "Organoids and chimeric germs in animals. No Phase 3.",
    verdict: "The cell-source answer when you no longer have a bud to harvest.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Cai 2013, Cell Regen 2:6",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4230506/",
        },
        {
          label: "Kim 2023, Front Cell Dev Biol 11:1164811",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10339106/",
        },
      ],
    },
  },
];

const toothCompareTrials = [
  {
    id: "trg035",
    name: "TRG035 (Anti-USAG-1)",
    sponsor: "Toregem Biopharma / Kyoto University",
    phase: "Phase I completed / Phase IIa recruiting",
    target: "USAG-1 (BMP/Wnt antagonist)",
    horizon: "III · Reconstitute",
    mechanism:
      "TRG035 is an investigational monoclonal antibody against USAG-1. In mouse models, antibodies that relieved USAG-1 inhibition of BMP signaling helped arrested tooth germs develop.",
    evidence:
      "Phase I (jRCT2051240154) completed a single-dose safety study with a target of 30 healthy men aged 30 to under 65 who were missing at least one molar. The public entry has no posted results. Phase IIa (jRCT2011260061) is recruiting with a target of 24 children with severe congenital partial tooth agenesis. Its primary outcome is the proportion with at least one growing tooth germ at week 32.",
    limits:
      "The Phase IIa endpoint measures early development. Whether a growing tooth germ will yield an erupted, functional tooth remains unknown. Use for acquired tooth loss remains unproven.",
    timeline:
      "Toregem reported completion of the PMDA trial-notification review on 17 August 2026. Japan’s public trial portal lists the Phase IIa record as registered on 25 November 2026.",
    review: {
      date: "2026-12-29",
      sources: [
        {
          label: "jRCT2051240154, TRG035 Phase I",
          url: "https://rctportal.mhlw.go.jp/en/detail?trial_id=jRCT2051240154",
        },
        {
          label: "jRCT2011260061, TRG035 Phase IIa (Japanese)",
          url: "https://rctportal.mhlw.go.jp/detail/jr?trial_id=jRCT2011260061",
        },
        {
          label: "Toregem press release, 17 Aug 2026",
          url: "https://toregem.co.jp/en/archives/10459",
        },
        {
          label: "Murashima-Suginami et al., anti-USAG-1 in animal models (2021)",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7880588/",
        },
      ],
    },
  },
  {
    id: "pdl-integrated-implant",
    dataKey: "pdl-integrated-implant",
    name: "Periodontal ligament-integrated implant",
    sponsor: "OrganTech",
    phase: "Exploratory human device study · enrollment closed",
    target: "Periodontal ligament attachment",
    horizon: "II · Replace",
    mechanism: "The pilot uses periodontal ligament left in a fresh extraction socket.",
    evidence: "Interim observations cover four people.",
    limits: "Human orthodontic movement remains unproven.",
    timeline: "Follow-up ongoing at the October 2026 registry update.",
  },
  {
    id: "bioengineered-tooth-germ",
    name: "Bioengineered Tooth Germ",
    sponsor: "Takashi Tsuji / OrganTech",
    phase: "Preclinical translation",
    target: "Odontogenic Epithelial-Mesenchymal Germ",
    horizon: "III · Reconstitute",
    mechanism:
      "Reconstitute an early-bell stage tooth germ from dissociated dental epithelium and mesenchyme; implant into recipient alveolar socket for in situ eruption.",
    evidence:
      "In adult animal models, erupted bioengineered teeth developed genuine enamel, tubular dentin, pulp, cellular cementum, functional PDL, and sensory nerve responsiveness.",
    limits:
      "Human adult odontogenic epithelial stem cells are extremely scarce; crown morphology and precise cusp orientation remain difficult to predict.",
    timeline:
      "Preclinical optimization; translation timeline dependent on cell sourcing breakthroughs.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Ikeda 2009, PNAS 106:13475-13480",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2720406/",
        },
      ],
    },
  },
  {
    id: "pdl-cell-sheets",
    name: "Autologous PDL Cell Sheets",
    sponsor: "TMDU / Tatsuya Iwata",
    phase: "Human Clinical Series",
    target: "Periodontal Ligament Stem Cells (PDLSCs)",
    horizon: "I · Rescue",
    mechanism:
      "Harvest autologous periodontal ligament cells, culture on temperature-responsive dishes into scaffold-free cell sheets, wrap around denuded root surfaces.",
    evidence:
      "Ten-patient human clinical trial demonstrated continuous periodontal tissue regeneration, decreased pocket depth, and radiographic bone formation without ankylosis.",
    limits:
      "Requires an existing, salvageable natural tooth root; cannot generate a tooth de novo in an edentulous gap.",
    timeline: "Published human proof-of-concept series; clinical protocols expanding in Japan.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Iwata 2018, Regen Ther 9:38-44 (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/30525074/",
        },
      ],
    },
  },
  {
    id: "regroth",
    name: "REGROTH (rhFGF-2 0.3%)",
    sponsor: "Kaken Pharmaceutical",
    phase: "Approved in Japan (2016-)",
    target: "Fibroblast Growth Factor Receptor (FGFR)",
    horizon: "I · Rescue",
    mechanism:
      "Topical recombinant human basic fibroblast growth factor applied into 2- or 3-wall periodontal osseous defects during flap surgery to stimulate angiogenesis and cementogenesis.",
    evidence:
      "Phase III randomized trials in intrabony defects: placebo-controlled (Study A) and non-inferiority vs enamel matrix derivative (Study B). Approved in Japan in 2016 as REGROTH (Kaken).",
    limits:
      "Rebuilds periodontal attachment architecture around existing roots; does not create crowns or replacement dentition.",
    timeline: "Commercially available in Japan; off-label/unapproved in US/EU.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Kitamura 2016, J Bone Miner Res 31:806-814 (PubMed)",
          url: "https://pubmed.ncbi.nlm.nih.gov/26547659/",
        },
        {
          label: "Mikami 2022, Regen Ther 21:271-276",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9440263/",
        },
      ],
    },
  },
  {
    id: "ipsc-tooth-organoid",
    name: "iPSC Tooth Organoids",
    sponsor: "Academic Consortia",
    phase: "Preclinical",
    target: "Induced Pluripotent Odontogenesis",
    horizon: "III · Reconstitute",
    mechanism:
      "Direct differentiation of human iPSCs into neural crest mesenchymal cells and ameloblast-like epithelium, combining into bioengineered tooth buds.",
    evidence:
      "Chimeric germs implanted under mouse kidney capsules formed hard tissues resembling miniature dentin and enamel matrices.",
    limits:
      "Efficiency of ameloblast maturation is low; long culture times, teratoma prevention, and precise arch alignment remain unresolved.",
    timeline: "Early fundamental research; estimated >10 years from clinical application.",
    review: {
      date: "2026-12-28",
      sources: [
        {
          label: "Cai 2013, Cell Regen 2:6",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4230506/",
        },
        {
          label: "Kim 2023, Front Cell Dev Biol 11:1164811",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10339106/",
        },
      ],
    },
  },
];

const toothAnatomy = [
  [
    "Enamel",
    "The hardest tissue in the body, and the least alive. Ameloblasts die after eruption. Fire and lasers crack it. It cannot reprint a crown.",
  ],
  [
    "Dentin",
    "Living, tubular, connected to pulp. Odontoblasts can lay tertiary dentin after insult. That is repair, not a new tooth.",
  ],
  [
    "Pulp",
    "The vascular and neural core. Immature teeth can sometimes revascularize. Mature teeth usually get a root canal or they abscess.",
  ],
  [
    "Periodontal ligament",
    "The reason a tooth is not an implant. Dry it for an hour after avulsion and it dies. Ankylosis follows.",
  ],
  [
    "Cementum",
    "Thin calcified layer covering the root surface, anchoring periodontal ligament fibers. Damaged roots and lost cementum require developmental reconstitution rather than surface patching.",
  ],
  [
    "Alveolar bone",
    "The socket is the nest. A germ transplanted into necrotic bone does not erupt; it sits in a grave.",
  ],
  [
    "Gingiva",
    "Soft-tissue seal. Thermal injury scars. Grafts and FGF-2 rebuild the frame, not a new tooth.",
  ],
];

const trauma = [
  [
    "Punched in the teeth",
    "Luxation, fracture, avulsion, pulp hemorrhage, alveolar fracture. Time-to-replant decides whether the original PDL lives.",
  ],
  [
    "Fire and lasers",
    "Enamel crazes. Pulp proteins coagulate. Bone can undergo thermal necrosis that does not declare itself on day one.",
  ],
  [
    "Perfect as when I was born",
    "You were born with primary teeth. They were supposed to leave. A reconstituted germ will not automatically reprint a childhood photograph. Orthodontics remains.",
  ],
];

function safeHttpsUrl(rawUrl) {
  if (typeof rawUrl !== "string") return null;
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" ? parsed.href : null;
  } catch (err) {
    console.warn("Rejected invalid URL:", err);
    return null;
  }
}

function textNode(text) {
  return document.createTextNode(text === null || text === undefined ? "" : String(text));
}

function el(tag, attrs, children) {
  const node = document.createElement(tag);
  if (attrs) {
    for (const [key, val] of Object.entries(attrs)) {
      if (val === null || val === undefined || val === false) continue;
      if (key === "className") {
        node.className = String(val);
      } else if (key === "dataset" && typeof val === "object") {
        for (const [dk, dv] of Object.entries(val)) {
          if (dv !== null && dv !== undefined) node.dataset[dk] = String(dv);
        }
      } else if (key === "textContent") {
        node.textContent = String(val);
      } else {
        node.setAttribute(key, val === true ? "" : String(val));
      }
    }
  }
  if (children !== undefined && children !== null) {
    const list = Array.isArray(children) ? children : [children];
    for (const child of list) {
      if (child === null || child === undefined || child === false) continue;
      if (typeof child === "string" || typeof child === "number") {
        node.appendChild(textNode(child));
      } else {
        node.appendChild(child);
      }
    }
  }
  return node;
}

function setChildren(node, children) {
  if (!node) return;
  while (node.firstChild) {
    node.removeChild(node.firstChild);
  }
  for (const child of children) {
    if (child) node.appendChild(child);
  }
}

function renderValidatedLinks(entries) {
  const fragments = [];
  entries.forEach((entry, idx) => {
    if (idx > 0) fragments.push(textNode(", "));
    fragments.push(
      el("a", { href: entry.href, target: "_blank", rel: "noopener noreferrer" }, entry.label),
    );
  });
  return fragments;
}

function renderReviewNode(review, tag = "p", className = "faint") {
  const validSources = [];
  if (review && typeof review === "object" && Array.isArray(review.sources)) {
    for (const src of review.sources) {
      if (!src || typeof src !== "object" || typeof src.label !== "string" || !src.label.trim()) {
        continue;
      }
      const href = safeHttpsUrl(src.url);
      if (href) {
        validSources.push({ href, label: src.label });
      }
    }
  }

  if (validSources.length === 0 || typeof review?.date !== "string" || !review.date) {
    return el(tag, { className }, "Unverified · no primary source URL is attached to this record.");
  }

  const children = [
    textNode(`Reviewed on ${review.date} · Sources: `),
    ...renderValidatedLinks(validSources),
  ];

  const validRegistry = [];
  if (Array.isArray(review.registryIds)) {
    for (const trial of review.registryIds) {
      if (
        !trial ||
        typeof trial !== "object" ||
        typeof trial.study !== "string" ||
        !trial.study.trim() ||
        typeof trial.id !== "string" ||
        !trial.id.trim()
      ) {
        continue;
      }
      const href = safeHttpsUrl(trial.url);
      if (href) {
        validRegistry.push({ href, label: `Study ${trial.study} (${trial.id})` });
      }
    }
  }

  if (validRegistry.length > 0) {
    children.push(textNode(" · Registry: "));
    children.push(...renderValidatedLinks(validRegistry));
  }

  if (typeof review.sourceStatus === "string" && review.sourceStatus.trim()) {
    children.push(textNode(` · ${review.sourceStatus}`));
  }

  return el(tag, { className }, children);
}

function renderCards(target, rows) {
  if (!target) return;
  setChildren(
    target,
    rows.map(([roman, title, kicker, body, limit]) =>
      el("article", { className: "card" }, [
        el("p", { className: "roman" }, roman),
        el("h2", null, title),
        el("p", { className: "muted" }, kicker),
        el("p", { className: "muted" }, body),
        el("p", { className: "faint" }, limit),
      ]),
    ),
  );
}

function renderPipeline(containerId, items, noticeText = null) {
  const container = document.getElementById(containerId);
  if (!container) return;
  const nodes = [];
  if (noticeText) {
    nodes.push(el("p", { className: "notice", role: "status" }, noticeText));
  }
  for (const item of items) {
    const meta = [item.org, item.phase, item.year].filter(Boolean).join(" · ");
    nodes.push(
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, meta),
        el("h2", null, item.name),
        el("p", { className: "muted" }, item.mechanism),
        el("p", { className: "muted" }, item.signal),
        el("p", { className: "faint" }, item.why ?? item.verdict),
        renderReviewNode(item.review),
      ]),
    );
  }
  setChildren(container, nodes);
}

function renderScopePanels(targetId, items) {
  const container = document.getElementById(targetId);
  if (!container) return;
  setChildren(
    container,
    items.map((item) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, item.meta),
        el("h2", null, item.title),
        el("p", { className: "muted" }, item.body),
        el("p", { className: "can" }, `Can: ${item.can}`),
        el("p", { className: "cannot" }, `Cannot: ${item.cannot}`),
        renderReviewNode(item.review),
      ]),
    ),
  );
}

renderCards(document.getElementById("hair-horizons"), hairHorizons);
setChildren(
  document.getElementById("hair-stack"),
  treatments.map(([n, aka, ev, h, m, c, no]) =>
    el("article", { className: "panel" }, [
      el("p", { className: "meta" }, `${ev} · ${h}`),
      el("h2", null, n),
      aka ? el("p", { className: "faint" }, aka) : null,
      el("p", { className: "muted" }, m),
      el("p", { className: "can" }, `Can: ${c}`),
      el("p", { className: "cannot" }, `Cannot: ${no}`),
    ]),
  ),
);
renderPipeline("hair-pipe", pipeline);
setChildren(
  document.getElementById("hair-bio"),
  [].concat(
    anatomy.map(([n, f]) =>
      el("article", { className: "panel" }, [
        el("h2", null, n),
        el("p", { className: "muted" }, f),
      ]),
    ),
    cycle.map(([n, s, b]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, s),
        el("h2", null, n),
        el("p", { className: "muted" }, b),
      ]),
    ),
    genes.map(([n, r, meta]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, meta || "Gene"),
        el("h2", null, n),
        el("p", { className: "muted" }, r),
      ]),
    ),
    [
      [
        "Stop pattern balding",
        "Dermal papilla of each androgen-sensitive follicle. DHT is made by 5-alpha-reductase; the androgen receptor in the papilla hears it and the organ miniaturizes. A local DNA change would have to blunt that receiver, or the enzyme, inside those papillae only. One edit does not rewrite a polygenic scalp. Missed follicles keep shrinking. A scarred scalp has no papilla left to edit. Theoretical. Not a trial row. UNVERIFIED — no primary source for a human follicle gene-edit program was opened for this note.",
        "DNA edit",
      ],
      [
        "Change hair color",
        "Melanocyte stem cells, so the next shaft inherits it. Color is eumelanin versus pheomelanin. MC1R is the classic switch. The shaft already grown is dead keratin. Gray is mostly loss of those stem cells, not a color gene stuck on the wrong setting. A pigment edit does not stop DHT. Theoretical. Not a trial row. UNVERIFIED — no primary source for a human hair-color gene-edit program was opened for this note.",
        "DNA edit",
      ],
      [
        "Edit limit",
        "A scalp is tens of thousands of separate organs. An edit that misses most of them is a mosaic, not a stop to balding. Germline editing changes a future person, not a follicle you already have. This map does not describe how to perform either edit.",
        "DNA edit",
      ],
    ].map(([n, r, meta]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, meta),
        el("h2", null, n),
        el("p", { className: "muted" }, r),
      ]),
    ),
  ),
);
setChildren(
  document.getElementById("hair-myths"),
  myths.map(([q, a]) =>
    el("article", { className: "panel" }, [el("h2", null, q), el("p", { className: "muted" }, a)]),
  ),
);
renderScopePanels("hair-bald", baldScope);
renderScopePanels("hair-regen", regenScope);

renderCards(document.getElementById("tooth-horizons"), toothHorizons);
setChildren(
  document.getElementById("tooth-methods"),
  methods.map(([rank, title, body]) =>
    el("article", { className: "panel" }, [
      el("p", { className: "meta" }, rank),
      el("h2", null, title),
      el("p", { className: "muted" }, body),
    ]),
  ),
);
setChildren(
  document.getElementById("tooth-stack"),
  toothTreatments.map(([n, ev, h, m, c, no]) =>
    el("article", { className: "panel" }, [
      el("p", { className: "meta" }, `${ev} · ${h}`),
      el("h2", null, n),
      el("p", { className: "muted" }, m),
      el("p", { className: "can" }, `Can: ${c}`),
      el("p", { className: "cannot" }, `Cannot: ${no}`),
    ]),
  ),
);
renderPipeline("tooth-pipe", toothPipe);
setChildren(
  document.getElementById("tooth-org"),
  toothAnatomy.map(([n, f]) =>
    el("article", { className: "panel" }, [el("h2", null, n), el("p", { className: "muted" }, f)]),
  ),
);
setChildren(
  document.getElementById("tooth-trauma"),
  trauma.map(([q, a]) =>
    el("article", { className: "panel" }, [el("h2", null, q), el("p", { className: "muted" }, a)]),
  ),
);

function setupComparison(containerId, trialList, presets) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  let trialAId = presets.length ? presets[0].a : trialList[0].id;
  let trialBId = presets.length ? presets[0].b : trialList[1] ? trialList[1].id : trialList[0].id;

  const noticeSlot = el("div", { id: `${containerId}-notice` });

  const presetButtons = presets.map((p, idx) =>
    el(
      "button",
      {
        type: "button",
        className: `preset-btn${idx === 0 ? " active" : ""}`,
        "aria-pressed": String(idx === 0),
        dataset: { a: p.a, b: p.b },
      },
      p.label,
    ),
  );
  const presetsBar = el("div", { className: "compare-presets" }, [
    el("span", { className: "preset-label" }, "Quick Pairs:"),
    ...presetButtons,
  ]);

  const selA = el("select", { id: `${containerId}-sel-a` });
  const selB = el("select", { id: `${containerId}-sel-b` });

  let lastOptionSignature = "";
  function populateSelectOptions() {
    const signature = trialList.map((t) => `${t.id}\0${t.name}\0${t.sponsor}`).join("\n");
    if (signature === lastOptionSignature) return;
    lastOptionSignature = signature;
    setChildren(
      selA,
      trialList.map((t) => el("option", { value: t.id }, `${t.name} (${t.sponsor})`)),
    );
    setChildren(
      selB,
      trialList.map((t) => el("option", { value: t.id }, `${t.name} (${t.sponsor})`)),
    );
  }
  populateSelectOptions();

  const selectors = el("div", { className: "compare-selectors" }, [
    el("div", { className: "select-group" }, [
      el("label", { for: `${containerId}-sel-a` }, "Trial A"),
      selA,
    ]),
    el("div", { className: "select-group" }, [
      el("label", { for: `${containerId}-sel-b` }, "Trial B"),
      selB,
    ]),
  ]);

  const grid = el("div", { className: "compare-grid", id: `${containerId}-grid` });
  setChildren(container, [noticeSlot, presetsBar, selectors, grid]);

  function renderRow(label, valNode) {
    return el("div", { className: "compare-row" }, [
      el("span", { className: "row-label" }, label),
      valNode,
    ]);
  }

  function renderCard(t) {
    return el("article", { className: "compare-card" }, [
      el("div", { className: "compare-card-head" }, [
        el("h2", null, t.name),
        el("div", { className: "sponsor" }, t.sponsor),
        el("div", { className: "compare-badge" }, `${t.horizon} · ${t.phase}`),
      ]),
      renderRow("Biological Target", el("span", { className: "row-val font-medium" }, t.target)),
      renderRow("Mechanism of Action", el("span", { className: "row-val muted" }, t.mechanism)),
      renderRow("Clinical Data / Evidence", el("span", { className: "row-val" }, t.evidence)),
      renderRow(
        "Honest Limitations & Reality Check",
        el("span", { className: "row-val faint" }, t.limits),
      ),
      renderRow("Projected Horizon", el("span", { className: "row-val muted" }, t.timeline)),
      renderRow("Source review", renderReviewNode(t.review, "span", "row-val faint tiny")),
    ]);
  }

  function update() {
    const tA = trialList.find((x) => x.id === trialAId) || trialList[0];
    const tB = trialList.find((x) => x.id === trialBId) || trialList[1] || trialList[0];
    selA.value = tA.id;
    selB.value = tB.id;
    presetButtons.forEach((b) => {
      const isMatch = b.dataset.a === tA.id && b.dataset.b === tB.id;
      b.classList.toggle("active", isMatch);
      b.setAttribute("aria-pressed", String(isMatch));
    });
    setChildren(grid, [renderCard(tA), renderCard(tB)]);
  }

  selA.addEventListener("change", (e) => {
    trialAId = e.target.value;
    update();
  });

  selB.addEventListener("change", (e) => {
    trialBId = e.target.value;
    update();
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      trialAId = btn.dataset.a;
      trialBId = btn.dataset.b;
      update();
    });
  });

  update();

  return {
    refresh() {
      populateSelectOptions();
      update();
    },
    setNotice(message) {
      setChildren(
        noticeSlot,
        message ? [el("p", { className: "notice", role: "status" }, message)] : [],
      );
    },
  };
}

const hairCompareController = setupComparison("hair-compare", hairCompareTrials, [
  { label: "Clascoterone vs PP405", a: "clascoterone", b: "pp405" },
  { label: "Rescue vs Multiply (PP405 vs Tsuji)", a: "pp405", b: "tsuji-germ" },
  { label: "Topical AR vs Oral Minoxidil", a: "clascoterone", b: "vdphl01" },
  { label: "Tsuji Germ vs iPSC Organoids", a: "tsuji-germ", b: "ipsc-organoid" },
  { label: "EPI-001 vs Follicle Germs", a: "epi-001", b: "tsuji-germ" },
  { label: "Mouse Neogenesis vs CCCA Pilot", a: "wihn", b: "ccca-wound-pilot" },
]);

const toothCompareController = setupComparison("tooth-compare", toothCompareTrials, [
  { label: "TRG035 vs Bioengineered Germ", a: "trg035", b: "bioengineered-tooth-germ" },
  { label: "TRG035 vs PDL Cell Sheets", a: "trg035", b: "pdl-cell-sheets" },
  { label: "PDL Sheets vs REGROTH FGF-2", a: "pdl-cell-sheets", b: "regroth" },
  {
    label: "Ligament-integrated Implant vs Tooth Germ",
    a: "pdl-integrated-implant",
    b: "bioengineered-tooth-germ",
  },
  {
    label: "Adult Germ vs iPSC Organoids",
    a: "bioengineered-tooth-germ",
    b: "ipsc-tooth-organoid",
  },
]);

function scrollTopWithMotionPreference() {
  const reduceMotion =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
}

function wireTablistKeyboard(tablist, onActivate) {
  tablist.addEventListener("keydown", (e) => {
    const tabs = Array.from(tablist.querySelectorAll('[role="tab"]'));
    if (!tabs.length) return;
    const current = tabs.indexOf(document.activeElement);
    if (current === -1) return;
    let next = -1;
    if (e.key === "ArrowRight") next = (current + 1) % tabs.length;
    else if (e.key === "ArrowLeft") next = (current - 1 + tabs.length) % tabs.length;
    else if (e.key === "Home") next = 0;
    else if (e.key === "End") next = tabs.length - 1;
    else return;
    e.preventDefault();
    tabs[next].focus();
    onActivate(tabs[next]);
  });
}

function makeTabs(id, prefix, items) {
  const tablist = document.getElementById(id);
  if (!tablist) return;

  const buttons = items.map(([key, label], i) =>
    el(
      "button",
      {
        type: "button",
        role: "tab",
        id: `${prefix}-tab-${key}`,
        "aria-selected": String(i === 0),
        "aria-controls": `${prefix}-panel-${key}`,
        tabindex: i === 0 ? "0" : "-1",
        dataset: { key },
        className: i === 0 ? "on" : "",
      },
      label,
    ),
  );
  setChildren(tablist, buttons);

  function activateTab(btn, shouldScroll) {
    buttons.forEach((x) => {
      const isSelected = x === btn;
      x.classList.toggle("on", isSelected);
      x.setAttribute("aria-selected", String(isSelected));
      x.setAttribute("tabindex", isSelected ? "0" : "-1");
    });
    const root = tablist.parentElement;
    if (root) {
      root.querySelectorAll("[data-panel]").forEach((p) => {
        p.classList.toggle("hidden", p.dataset.panel !== btn.dataset.key);
      });
    }
    if (shouldScroll) scrollTopWithMotionPreference();
  }

  tablist.addEventListener("click", (e) => {
    const b = e.target.closest('[role="tab"]');
    if (!b) return;
    activateTab(b, true);
  });

  wireTablistKeyboard(tablist, (btn) => activateTab(btn, false));
}

makeTabs("hair-tabs", "hair", [
  ["home", "Atlas"],
  ["stack", "Stack"],
  ["pipeline", "Pipeline"],
  ["compare", "Compare"],
  ["biology", "Biology"],
  ["lab", "Lab"],
  ["myths", "Myths"],
  ["bald", "Bald scalps"],
  ["regen", "Regenerate"],
]);
makeTabs("tooth-tabs", "tooth", [
  ["home", "Atlas"],
  ["methods", "Methods"],
  ["stack", "Stack"],
  ["pipeline", "Pipeline"],
  ["compare", "Compare"],
  ["organ", "Organ"],
  ["trauma", "Trauma"],
]);

const hair = document.getElementById("hair");
const tooth = document.getElementById("tooth");
const orgHairBtn = document.getElementById("org-hair");
const orgToothBtn = document.getElementById("org-tooth");
const organTablist = document.getElementById("organ-tabs");

function selectOrgan(organ, updateHash = true) {
  const isTooth = organ === "tooth";
  if (orgHairBtn) {
    orgHairBtn.classList.toggle("on", !isTooth);
    orgHairBtn.setAttribute("aria-selected", String(!isTooth));
    orgHairBtn.setAttribute("tabindex", isTooth ? "-1" : "0");
  }
  if (orgToothBtn) {
    orgToothBtn.classList.toggle("on", isTooth);
    orgToothBtn.setAttribute("aria-selected", String(isTooth));
    orgToothBtn.setAttribute("tabindex", isTooth ? "0" : "-1");
  }
  if (hair) hair.classList.toggle("hidden", isTooth);
  if (tooth) tooth.classList.toggle("hidden", !isTooth);
  if (updateHash) {
    const nextHash = isTooth ? "#tooth" : "#hair";
    if (location.hash !== nextHash) location.hash = nextHash;
  }
}

function syncOrganFromHash() {
  selectOrgan(location.hash.includes("tooth") ? "tooth" : "hair", false);
}

if (orgHairBtn) orgHairBtn.addEventListener("click", () => selectOrgan("hair", true));
if (orgToothBtn) orgToothBtn.addEventListener("click", () => selectOrgan("tooth", true));
if (organTablist) {
  wireTablistKeyboard(organTablist, (btn) => {
    selectOrgan(btn.id === "org-tooth" ? "tooth" : "hair", true);
  });
}
window.addEventListener("hashchange", syncOrganFromHash);
syncOrganFromHash();

function renderLab() {
  const nwInput = document.getElementById("nw");
  if (!nwInput) return;
  const i = Number(nwInput.value) - 1;
  const n = norwood[i] || norwood[0];
  const labelEl = document.getElementById("nw-label");
  const visEl = document.getElementById("bar-vis");
  const dormEl = document.getElementById("bar-dorm");
  const copyEl = document.getElementById("lab-copy");
  if (labelEl) labelEl.textContent = `${n.label} · ${n.title}`;
  if (visEl) visEl.style.width = `${n.visible * 100}%`;
  if (dormEl) dormEl.style.width = `${n.dormant * 100}%`;
  nwInput.setAttribute(
    "aria-valuetext",
    `Stage ${n.label} — ${n.title}, ${Math.round(n.visible * 100)}% visible, ${Math.round(n.dormant * 100)}% dormant`,
  );
  if (copyEl) {
    copyEl.textContent = `Stage ${n.label}: about ${Math.round(n.visible * 100)}% of a young terminal field still looks present in this sketch, and about ${Math.round(n.dormant * 100)}% may still be a miniaturized organ rather than empty skin. Scarring alopecias are not this picture.`;
  }
}
const nwEl = document.getElementById("nw");
if (nwEl) nwEl.addEventListener("input", renderLab);
renderLab();

const dockTop = document.getElementById("dock-top");
if (dockTop) dockTop.addEventListener("click", scrollTopWithMotionPreference);

function applyTheme(theme, persist = false) {
  const normalized = theme === "light" ? "light" : "dark";
  document.documentElement.dataset.theme = normalized;
  const isLight = normalized === "light";
  const icon = document.getElementById("theme-icon");
  const text = document.getElementById("theme-text");
  const toggle = document.getElementById("theme-toggle");
  const themeColorMeta = document.querySelector('meta[name="theme-color"]');
  if (icon) icon.textContent = isLight ? "☀️" : "🌙";
  if (text) text.textContent = isLight ? "Light" : "Dark";
  if (toggle) {
    toggle.setAttribute(
      "aria-label",
      isLight ? "Light, switch to dark theme" : "Dark, switch to light theme",
    );
  }
  if (themeColorMeta) {
    themeColorMeta.setAttribute("content", isLight ? "#fafafa" : "#09090b");
  }
  if (persist) {
    try {
      localStorage.setItem("anagen_theme", normalized);
    } catch (err) {
      console.warn("Unable to persist theme preference:", err);
    }
  }
}

const themeToggle = document.getElementById("theme-toggle");
if (themeToggle) {
  themeToggle.addEventListener("click", () => {
    const currentTheme = document.documentElement.dataset.theme || "dark";
    applyTheme(currentTheme === "dark" ? "light" : "dark", true);
  });
}

(function initTheme() {
  let saved = null;
  try {
    saved = localStorage.getItem("anagen_theme");
  } catch (err) {
    console.warn("Unable to read saved theme preference:", err);
  }
  if (saved === "light" || saved === "dark") {
    applyTheme(saved, false);
  } else {
    const prefersLight =
      window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches;
    applyTheme(prefersLight ? "light" : "dark", false);
  }
})();

const SHARED_FETCH_TIMEOUT_MS = 8_000;

async function fetchJsonRecord(relPath) {
  const controller = typeof AbortController === "function" ? new AbortController() : null;
  const timer = controller ? setTimeout(() => controller.abort(), SHARED_FETCH_TIMEOUT_MS) : null;
  try {
    const response = await fetch(
      new URL(relPath, import.meta.url),
      controller ? { signal: controller.signal } : undefined,
    );
    if (!response.ok) {
      throw new Error(`HTTP ${response.status} loading ${relPath}`);
    }
    return await response.json();
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`${relPath}: ${detail}`);
  } finally {
    if (timer !== null) clearTimeout(timer);
  }
}

function hydrateTrialEntry(record, expectedId, pipelineItems, compareItems) {
  if (
    !record ||
    typeof record !== "object" ||
    Array.isArray(record) ||
    typeof record.id !== "string" ||
    !record.id.trim() ||
    record.id !== expectedId
  ) {
    return false;
  }

  const pipeItem = pipelineItems.find(
    (item) => typeof item.dataKey === "string" && item.dataKey === record.id,
  );
  const compareItem = compareItems.find(
    (item) => typeof item.dataKey === "string" && item.dataKey === record.id,
  );
  if (!pipeItem && !compareItem) {
    return false;
  }

  const review = record.review
    ? {
        date: record.review.date,
        sourceStatus: record.sourceStatus,
        registryIds: Array.isArray(record.registryIds) ? record.registryIds : undefined,
        sources: Array.isArray(record.review.sources) ? record.review.sources : [],
      }
    : null;

  if (pipeItem) {
    if (record.name) pipeItem.name = record.name;
    if (record.org) pipeItem.org = record.org;
    if (record.phase) pipeItem.phase = record.phase;
    if (record.year) pipeItem.year = record.year;
    if (record.mechanism) pipeItem.mechanism = record.mechanism;
    if (record.signal) pipeItem.signal = record.signal;
    if (record.why) pipeItem.why = record.why;
    if (review) pipeItem.review = review;
  }

  if (compareItem) {
    if (record.compareName || record.name) compareItem.name = record.compareName || record.name;
    if (record.sponsor || record.org) compareItem.sponsor = record.sponsor || record.org;
    if (record.phase) compareItem.phase = record.phase;
    if (record.comparison?.target) compareItem.target = record.comparison.target;
    if (record.mechanism) compareItem.mechanism = record.mechanism;
    if (record.comparison?.evidence || record.signal) {
      compareItem.evidence = record.comparison?.evidence || record.signal;
    }
    if (record.comparison?.limits) compareItem.limits = record.comparison.limits;
    if (record.comparison?.timeline) compareItem.timeline = record.comparison.timeline;
    if (review) compareItem.review = review;
  }
  return true;
}

const HAIR_DATA_RECORDS = [
  { id: "vdphl01", path: "./data/vdphl01.json" },
  { id: "clascoterone", path: "./data/clascoterone.json" },
  { id: "pp405", path: "./data/pp405.json" },
  { id: "hmi-115", path: "./data/hmi-115.json" },
  { id: "epi-001", path: "./data/epi-001.json" },
  { id: "ccca-wound-pilot", path: "./data/ccca-wound-pilot.json" },
  { id: "abs-201", path: "./data/abs-201.json" },
  { id: "kx-826", path: "./data/kx-826.json" },
  { id: "gt20029", path: "./data/gt20029.json" },
  { id: "olx72021", path: "./data/olx72021.json" },
  { id: "tdm-105795", path: "./data/tdm-105795.json" },
  { id: "organtech", path: "./programs/organtech.json" },
];

const TOOTH_DATA_RECORDS = [
  { id: "pdl-integrated-implant", path: "./data/pdl-integrated-implant.json" },
];

async function loadSharedData(records, containerId, pipelineItems, compareItems, compareController) {
  const failures = [];
  let currentNotice = null;

  const renderUpdated = () => {
    renderPipeline(containerId, pipelineItems, currentNotice);
    if (compareController) {
      compareController.setNotice(currentNotice);
      compareController.refresh();
    }
  };

  await Promise.allSettled(
    records.map(async ({ id, path }) => {
      try {
        const payload = await fetchJsonRecord(path);
        if (!hydrateTrialEntry(payload, id, pipelineItems, compareItems)) {
          failures.push({
            path,
            reason: `payload did not match expected record id '${id}'`,
          });
          return;
        }
        renderUpdated();
      } catch (err) {
        failures.push({
          path,
          reason: err instanceof Error ? err.message : String(err),
        });
      }
    }),
  );

  if (failures.length > 0) {
    const failedPaths = failures.map((f) => f.path);
    currentNotice = `Some shared JSON records (${failedPaths.join(", ")}) could not be loaded in this environment; showing bundled static summaries for unavailable entries.`;
    console.warn("Falling back to bundled static summaries for:", { failedPaths, failures });
    renderUpdated();
  }
}

void loadSharedData(
  HAIR_DATA_RECORDS, "hair-pipe", pipeline, hairCompareTrials, hairCompareController,
);
void loadSharedData(
  TOOTH_DATA_RECORDS, "tooth-pipe", toothPipe, toothCompareTrials, toothCompareController,
);
