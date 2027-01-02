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
    "Topical finasteride spray",
    "Finjuve / Alocare",
    "Approved in Canada and Spain",
    "Rescue",
    "Inhibits DHT production. The studied spray lowered serum DHT as well as acting on the scalp.",
    "Increase crown hair counts over vehicle in randomized studies.",
    "Establish efficacy equivalence to oral finasteride or compare long-term safety from the 24-week trial.",
  ],
  [
    "Oral dutasteride",
    "Avodart",
    "Off-label US",
    "Rescue",
    "Blocks both types of 5-alpha reductase and lowers DHT. Specific formulations are approved for male pattern hair loss in Japan and South Korea.",
    "At 24 weeks, the 0.5 mg study arm gained more crown hairs than finasteride in a randomized trial.",
    "Resolve long-term safety or show that the doses studied have the same benefit and risk.",
  ],
  [
    "Low-dose oral minoxidil",
    "",
    "Off-label",
    "Rescue",
    "Swallowed minoxidil produces systemic exposure. U.S. tablets are labeled for severe hypertension.",
    "Increase hair density in some people. See the comparison for the 24-week randomized studies.",
    "Establish a benefit over topical minoxidil from the available trials.",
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
    "Small punctures trigger a local wound-healing response. Studies of microneedling alone have reported mixed short-term results.",
    "Increase hair counts when added to minoxidil in some trials. A 2026 trial of 245 women found no added benefit at 24 weeks with the schedules tested.",
    "Count as a proven stand-alone way to slow long-term pattern hair loss.",
    {
      date: "2026-12-31",
      sources: [
        { label: "Stand-alone studies review", url: "https://pubmed.ncbi.nlm.nih.gov/42522488/" },
        {
          label: "Minoxidil combination review",
          url: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11890238/",
        },
        { label: "2026 randomized trial", url: "https://pubmed.ncbi.nlm.nih.gov/42190753/" },
      ],
    },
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
    id: "rls-1496",
    dataKey: "rls-1496",
    name: "RLS-1496",
    org: "Rubedo Life Sciences",
    phase: "Clinical study",
    mechanism: "Investigational topical cream designed to modulate GPX4.",
    signal: "See the shared trial record for study design and status.",
    review: null,
  },
  {
    id: "amp-303",
    dataKey: "amp-303",
    name: "AMP-303",
    org: "Amplifica Holdings Group",
    phase: "First-in-human study",
    year: "2023–2026",
    mechanism: "Investigational intradermal injectable for androgenetic alopecia.",
    signal: "The shared AMP-303 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "et-02",
    dataKey: "et-02",
    name: "ET-02",
    org: "Eirion Therapeutics",
    phase: "First-in-human study",
    year: "2025–2027",
    mechanism: "Investigational topical small molecule for androgenetic alopecia.",
    signal: "The shared ET-02 trial record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
  },
  {
    id: "wihn",
    dataKey: "wihn",
    name: "Wound-induced hair follicle neogenesis (WIHN)",
    org: "Academic research groups (Ito / Cotsarelis) and Follica, Inc. (inactive)",
    phase: "Preclinical murine mechanism and early human AGA studies",
    year: "2007–2026",
    mechanism: "Wound-induced signaling pathways studied for de novo hair follicle formation in mice and skin disruption in human AGA.",
    signal: "The shared WIHN record must load before results can be shown.",
    why: "Primary-source links and the review date appear once the shared record loads.",
    review: null,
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
    dataKey: "ipsc-organoid",
    name: "iPSC follicle organoids",
    org: "Academic research teams",
    phase: "Preclinical laboratory and mouse studies",
    mechanism: "Organoids model how skin cells organize into tissue.",
    signal: "Study findings are in the shared program record.",
    review: null,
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
    id: "rls-1496",
    dataKey: "rls-1496",
    name: "RLS-1496",
    sponsor: "Rubedo Life Sciences",
    phase: "Clinical study",
    target: "Glutathione peroxidase 4 (GPX4)",
    horizon: "I · Rescue",
    mechanism: "Investigational topical cream designed to modulate GPX4.",
    evidence: "See the shared trial record for study design and status.",
    limits: "The study follows one group receiving a combined intervention.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "oral-minoxidil",
    dataKey: "oral-minoxidil",
    name: "Conventional oral minoxidil",
    sponsor: "Published randomized studies",
    phase: "U.S. off-label for hair loss",
    target: "Oral versus topical minoxidil",
    horizon: "I · Rescue",
    mechanism: "Conventional swallowed minoxidil.",
    evidence: "Head-to-head trial results appear once the shared record loads.",
    limits: "The studies compared conventional oral and topical formulations.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "dutasteride",
    dataKey: "dutasteride",
    name: "Oral dutasteride",
    sponsor: "Published randomized studies",
    phase: "U.S. off-label for male pattern hair loss",
    target: "Type 1 and type 2 5-alpha reductase",
    horizon: "I · Rescue",
    mechanism: "Inhibits conversion of testosterone to DHT.",
    evidence: "The reviewed comparison with finasteride and placebo appears once the shared record loads.",
    limits: "The head-to-head study measured 24 weeks of treatment.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "topical-finasteride",
    dataKey: "topical-finasteride",
    name: "Topical finasteride spray",
    sponsor: "Published Phase 3 studies",
    phase: "Approved in Canada and Spain",
    target: "Type 2 5-alpha reductase",
    horizon: "I · Rescue",
    mechanism: "Inhibits conversion of testosterone to DHT.",
    evidence: "Read the shared trial record for hair counts, systemic measurements, and local approvals.",
    limits: "The studies evaluated a specific metered spray.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "topical-minoxidil",
    dataKey: "topical-minoxidil",
    name: "Topical minoxidil",
    sponsor: "FDA pivotal reviews and published randomized trials",
    phase: "FDA approved over-the-counter",
    target: "KATP channel opening and anagen prolongation in existing follicles",
    horizon: "I · Rescue",
    mechanism: "Topical minoxidil opens ATP-sensitive potassium channels and prolongs anagen growth in surviving follicles.",
    evidence: "FDA pivotal trial results appear once the shared record loads.",
    limits: "Acts on surviving follicles and does not create new follicles.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "oral-finasteride",
    dataKey: "oral-finasteride",
    name: "Oral finasteride 1 mg",
    sponsor: "FDA pivotal reviews, U.S. labeling, and EU safety review",
    phase: "FDA approved prescription for male pattern hair loss (1997)",
    target: "Type II 5-alpha reductase and systemic/scalp DHT reduction",
    horizon: "I · Rescue",
    mechanism: "Competitive, selective inhibitor of type II 5-alpha reductase lowering DHT.",
    evidence: "Pivotal vertex hair counts and regulatory safety findings appear once the shared record loads.",
    limits: "Approved for men only; hair-count gains reverse after stopping.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "microneedling",
    dataKey: "microneedling",
    name: "Microneedling",
    sponsor: "Published randomized studies and reviews",
    phase: "Off-label clinical use · randomized studies and active split-scalp trial",
    target: "Controlled cutaneous micro-injury and local wound-healing response in existing follicles",
    horizon: "I · Rescue",
    mechanism: "Shallow scalp punctures trigger a local wound-healing response and are often tested alongside topical minoxidil.",
    evidence: "Systematic reviews and the 2026 randomized trial appear once the shared record loads.",
    limits: "Stand-alone evidence is small and conflicting; adjunctive trials show high heterogeneity.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "hair-transplant",
    dataKey: "hair-transplant",
    name: "Follicular Unit Transplant (FUE / FUT)",
    sponsor: "Published surgical cohorts and dermatology guidelines",
    phase: "Standard surgical option for selected cases",
    target: "Surgical redistribution of androgen-resistant donor follicular units",
    horizon: "I · Rescue",
    mechanism: "Relocates androgen-resistant follicular units from the permanent occipital donor zone into thinning or bare scalp.",
    evidence: "Donor-supply math and four-year follow-up appear once the shared record loads.",
    limits: "Cannot create new follicles or exceed safe occipital donor supply.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "amp-303",
    dataKey: "amp-303",
    name: "AMP-303",
    sponsor: "Amplifica Holdings Group",
    phase: "First-in-human study",
    target: "Dormant hair-follicle reactivation (intradermal polysaccharide)",
    horizon: "I · Rescue",
    mechanism: "Investigational intradermal injectable for androgenetic alopecia.",
    evidence: "The shared AMP-303 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "et-02",
    dataKey: "et-02",
    name: "ET-02",
    sponsor: "Eirion Therapeutics",
    phase: "First-in-human study",
    target: "Non-hormonal hair-follicle stem-cell reactivation",
    horizon: "I · Rescue",
    mechanism: "Investigational topical small molecule for androgenetic alopecia.",
    evidence: "The shared ET-02 trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "sdsc-cell-therapy",
    dataKey: "sdsc-cell-therapy",
    name: "Autologous Dermal Sheath Cup Cells (S-DSC)",
    sponsor: "Tokyo Medical University, Toho University, Kyorin University & Shiseido",
    phase: "Published human trials · Japan Class II regenerative medicine offering",
    target: "Autologous dermal sheath cup cell support for existing scalp follicles",
    horizon: "I · Rescue",
    mechanism: "Autologous dermal sheath cup cells expanded from occipital scalp follicles and injected into thinning areas.",
    evidence: "The shared S-DSC trial record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "wihn",
    dataKey: "wihn",
    name: "Wound-Induced Hair Neogenesis (WIHN)",
    sponsor: "Academic mechanistic research & Follica, Inc. (inactive)",
    phase: "Preclinical murine mechanism and early human AGA studies",
    target: "Epidermal Wnt/beta-catenin, Fgf9, and dsRNA/TLR3 morphogenetic programs",
    horizon: "III · Invent",
    mechanism: "Wound-induced signaling pathways studied for de novo hair follicle formation in mice and skin disruption in human AGA.",
    evidence: "The shared WIHN record must load before results can be shown.",
    limits: "This fallback does not verify trial results or approval.",
    timeline: "Review date unavailable.",
    review: null,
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
    dataKey: "ipsc-organoid",
    name: "iPSC Follicle Organoids",
    sponsor: "Academic research teams",
    phase: "Preclinical laboratory and mouse studies",
    target: "Skin and follicle development from pluripotent stem cells",
    horizon: "III · Invent",
    mechanism: "Organoids model how skin cells organize into tissue.",
    evidence: "Study findings are in the shared program record.",
    limits: "Long-term graft performance remains under study.",
    timeline: "Review date unavailable.",
    review: null,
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
  [
    "Edit the follicle DNA and balding stops.",
    "Not with anything reviewed here. Pattern loss is many loci plus DHT acting on papillae that are still there. A local edit would have to hit those papillae, spare the rest of the body, and still would not rebuild a scarred scalp. No such therapy is on this map.",
  ],
  [
    "Edit a color gene and the hair changes.",
    "Only a later fiber, and only if melanocyte stem cells took the edit. The shaft already grown is dead keratin. Gray is mostly missing pigment cells, not a switch stuck on the wrong color. This atlas has no sourced human color-edit trial.",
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
    title: "Early follicle structures and hair shafts in mouse grafts",
    body: "Kageyama and colleagues combined human iPSC-derived epithelial cells with embryonic mouse support cells and saw hair shafts in mouse grafts. Their separate all-human experiment produced early hair peg-like structures in culture. Siegfried and colleagues observed peg-like structures in patterned human skin constructs and write that 'maturation into fully developed hair follicles remains to be achieved'. In another study, 50–70 µm human dermal papilla spheroids held 92.95% viability at day 3 and formed shafts in mice at 100–150 spheroids per site (Kang et al).",
    can: "build the spatial-patterning and cell-sourcing blocks the five-term checklist needs",
    cannot:
      "claim a mature, pigmented, innervated, repeatedly cycling human follicle from any of these",
    review: {
      date: "2026-12-29",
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
      date: "2027-01-02",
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
    title: "Follicle senescence research reaches an early human study",
    body: "Huang and colleagues linked androgen exposure to senescence in dermal papilla cells through SFRP2 and FSTL1. Pappalardo and colleagues found that depleting senescent human dermal papilla cells improved their ability to induce hair formation in a mouse assay. Wang and colleagues linked the IGF-1–p53 pathway to changes in cycling and pigment in mice. Rubedo's open-label study aims to enroll eight men and combines RLS-1496 cream with microneedling. The registry lists change in non-vellus hair count at day 29 as the primary endpoint and has no posted hair-loss results.",
    can: "track which markers change in cells, in animals, and in the clinical pilot",
    cannot: "estimate the separate effects of the cream and microneedling from a single study group",
    review: {
      date: "2026-12-31",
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
          url: "https://recorderonline.marketminute.com/article/bizwire-2026-12-7-rubedo-life-sciences-doses-first-patient-in-phase-2a-pattern-hair-loss-study-following-confirmatory-human-ex-vivo-results",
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
    "Investigational",
    "Develop a congenitally missing tooth",
    "TRG035 targets USAG-1. The pediatric trial looks for early growth of a tooth germ. Later follow-up would need to establish eruption and function.",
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
    "Investigational",
    "Rescue",
    "Human studies tested cell sheets alongside surgery to repair defects around existing roots.",
    "Researchers can measure attachment and bone healing after the combined treatment.",
    "Replace a missing tooth.",
  ],
  [
    "Autotransplantation",
    "Clinical",
    "Replace",
    "Move a suitable donor tooth from another site in the same person's mouth.",
    "Replace a missing tooth with a root and a periodontal ligament. Some healed transplants can be moved orthodontically.",
    "Provide a replacement when there is no suitable donor tooth.",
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
    dataKey: "trg035",
    name: "TRG035 — anti-USAG-1 antibody",
    org: "Toregem BioPharma",
    phase: "Investigational",
    mechanism: "TRG035 targets USAG-1 to study tooth development in congenital tooth agenesis.",
    signal: "See the shared trial record for the adult safety and pediatric dose-finding studies.",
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
    dataKey: "bioengineered-tooth-germ",
    name: "Bioengineered tooth germ",
    org: "Academic research",
    phase: "Preclinical animal studies",
    mechanism: "A tooth germ is a developing tooth bud.",
    signal: "Study findings are in the shared program record.",
    review: null,
  },
  {
    id: "pdl-cell-sheets",
    dataKey: "pdl-cell-sheets",
    name: "Periodontal ligament cell sheets",
    org: "Academic research teams",
    phase: "Early human studies",
    mechanism: "Researchers studied cell sheets for defects around existing roots.",
    signal: "Read the shared trial record for study findings.",
    review: null,
  },
  {
    id: "regroth",
    dataKey: "regroth",
    name: "FGF-2 (trafermin, REGROTH)",
    org: "Kaken Pharmaceutical",
    phase: "Approved in Japan (2016) · not U.S.-approved for dental use",
    mechanism: "Topical 0.3% recombinant human basic fibroblast growth factor (trafermin) applied into an alveolar bone defect during periodontal flap surgery.",
    signal: "See the shared trial record for Japanese Phase 3 bone-fill outcomes, PMDA review boundaries, and 3-year follow-up.",
    verdict: "Frame, not the painting.",
    review: null,
  },
  {
    id: "ipsc-tooth-organoid",
    dataKey: "ipsc-tooth-organoid",
    name: "iPSC tooth organoids",
    org: "Academic research teams",
    phase: "Preclinical laboratory and mouse studies",
    mechanism: "Organoids model how tooth-forming cells develop.",
    signal: "Study findings are in the shared program record.",
    review: null,
  },
];

const toothCompareTrials = [
  {
    id: "trg035",
    dataKey: "trg035",
    name: "TRG035 — anti-USAG-1 antibody",
    sponsor: "Toregem BioPharma",
    phase: "Investigational",
    target: "Congenital tooth agenesis",
    horizon: "III · Reconstitute",
    mechanism: "TRG035 targets USAG-1.",
    evidence: "See the shared trial record for study endpoints and status.",
    limits: "Use for acquired tooth loss remains unproven.",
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
    dataKey: "bioengineered-tooth-germ",
    name: "Bioengineered Tooth Germ",
    sponsor: "Academic research",
    phase: "Preclinical animal studies",
    target: "Development of an epithelial–mesenchymal tooth germ",
    horizon: "III · Reconstitute",
    mechanism: "A tooth germ is a developing tooth bud.",
    evidence: "Study findings are in the shared program record.",
    limits: "An adult human replacement would need reliable eruption and a stable bite.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "pdl-cell-sheets",
    dataKey: "pdl-cell-sheets",
    name: "Periodontal Ligament Cell Sheets",
    sponsor: "Academic research teams",
    phase: "Early human studies",
    target: "Supporting tissue around an existing tooth root",
    horizon: "I · Rescue",
    mechanism: "Researchers studied cell sheets for defects around existing roots.",
    evidence: "Read the shared trial record for study findings.",
    limits: "The added benefit of cell sheets remains uncertain.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "regroth",
    dataKey: "regroth",
    name: "REGROTH (0.3% rhFGF-2 / trafermin)",
    sponsor: "Kaken Pharmaceutical",
    phase: "Approved in Japan (2016) · not U.S.-approved for dental use",
    target: "Alveolar bone regeneration around an existing tooth root via FGFR signaling",
    horizon: "I · Rescue",
    mechanism:
      "Topical 0.3% recombinant human basic fibroblast growth factor (trafermin) applied into an alveolar bone defect during periodontal flap surgery.",
    evidence: "See the shared trial record for Japanese Phase 3 trials, PMDA label limits, and 3-year follow-up.",
    limits:
      "Rebuilds alveolar bone around existing natural roots; does not create crowns or replace missing teeth.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "periodontal-regeneration",
    dataKey: "periodontal-regeneration",
    name: "Periodontal Regenerative Surgery (EFP S3)",
    sponsor: "Published randomized trial meta-analyses (EFP S3 guideline)",
    phase: "Clinical guideline standard (Grade A)",
    target: "Residual deep pockets with intrabony periodontal defects ≥3 mm around existing tooth roots",
    horizon: "I · Rescue",
    mechanism:
      "Papilla-preservation surgical flaps paired with barrier membranes (GTR) or enamel matrix derivative (EMD) to rebuild attachment around existing roots.",
    evidence: "See the shared program record for the EFP S3 recommendation and 79-RCT meta-analysis.",
    limits: "Applies only to salvageable natural teeth with deep intrabony defects; cannot replace missing teeth.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "conventional-dental-implant",
    dataKey: "conventional-dental-implant",
    name: "Conventional Dental Implant",
    sponsor: "Established dental device class (published meta-analyses & RCTs)",
    phase: "Standard clinical option (FDA-regulated medical device class)",
    target: "Osseointegrated root-and-crown replacement of one or more missing teeth",
    horizon: "II · Replace",
    mechanism:
      "Titanium or zirconium-oxide implant body surgically placed to fuse directly to jawbone (osseointegration) without a periodontal ligament.",
    evidence: "See the shared program record for 10-year survival meta-analyses, peri-implantitis prevalence, and immediate-vs-delayed RCT outcomes.",
    limits: "Ankylosis by design: lacks a periodontal ligament, physiological mobility, and orthodontic movement.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "tooth-autotransplantation",
    dataKey: "tooth-autotransplantation",
    name: "Tooth autotransplantation",
    sponsor: "Published human dental cohorts",
    phase: "Clinical option for selected cases",
    target: "Adult tooth replacement",
    horizon: "II · Replace",
    mechanism: "Moves a suitable donor tooth from another site in the same person's mouth.",
    evidence: "See the shared program record for long-term retention and healing outcomes.",
    limits: "Requires a suitable donor tooth and recipient site.",
    timeline: "Used in selected clinical cases.",
    review: null,
  },
  {
    id: "orthodontic-retention",
    dataKey: "orthodontic-retention",
    name: "Orthodontic Movement & Retention",
    sponsor: "Established dental specialty benchmark (COS, Cochrane 2023, RCT & NHS overview)",
    phase: "Standard clinical benchmark (active orthodontic movement and post-treatment retention)",
    target: "Controlled mechanical displacement and long-term stabilization of natural teeth via a living periodontal ligament",
    horizon: "I · Rescue",
    mechanism: "Controlled mechanical forces move natural teeth through alveolar bone around a living periodontal ligament, followed by fixed or removable retainers to limit relapse.",
    evidence: "See the shared program record for the Orthodontic Core Outcome Set, 2023 Cochrane review, and 12-month retainer RCT.",
    limits: "Applies to natural teeth with intact periodontal ligaments; comparative retention certainty is low to very low.",
    timeline: "Review date unavailable.",
    review: null,
  },
  {
    id: "ipsc-tooth-organoid",
    dataKey: "ipsc-tooth-organoid",
    name: "iPSC Tooth Organoids",
    sponsor: "Academic research teams",
    phase: "Preclinical laboratory and mouse studies",
    target: "Enamel-forming cells and early tooth development",
    horizon: "III · Reconstitute",
    mechanism: "Organoids model how tooth-forming cells develop.",
    evidence: "Study findings are in the shared program record.",
    limits: "Performance in a human jaw remains an open question.",
    timeline: "Review date unavailable.",
    review: null,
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

function safeLocalDocHref(rawPath) {
  if (typeof rawPath !== "string") return null;
  const trimmed = rawPath.trim();
  if (!/^\.\/[a-zA-Z0-9._/-]+$/.test(trimmed) || trimmed.includes("..")) {
    return null;
  }
  return trimmed;
}

function renderValidatedLinks(entries) {
  const fragments = [];
  entries.forEach((entry, idx) => {
    if (idx > 0) fragments.push(textNode(", "));
    fragments.push(
      el("a", { href: entry.href, target: "_blank", rel: "noopener noreferrer" }, entry.label),
    );
    if (typeof entry.sourceDate === "string" && entry.sourceDate.trim()) {
      fragments.push(textNode(` (${entry.sourceDate.trim()})`));
    }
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
        validSources.push({
          href,
          label: src.label,
          sourceDate: typeof src.sourceDate === "string" ? src.sourceDate : "",
        });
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

function renderMilestonesList(milestones) {
  if (!Array.isArray(milestones) || milestones.length === 0) return null;
  const rows = [];
  for (const ms of milestones) {
    if (!ms || typeof ms !== "object") continue;
    const outcome = typeof ms.outcome === "string" ? ms.outcome.trim() : "";
    if (!outcome) continue;
    const header = [ms.sourceDate, ms.study, ms.phase, ms.status]
      .filter((part) => typeof part === "string" && part.trim())
      .join(" · ");
    rows.push(
      el("li", null, [
        header ? el("span", { className: "milestone-head" }, header) : null,
        textNode(outcome),
      ]),
    );
  }
  return rows.length > 0 ? el("ul", { className: "milestones" }, rows) : null;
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
        item.why || item.verdict ? el("p", { className: "faint" }, item.why ?? item.verdict) : null,
        renderMilestonesList(item.milestones),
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

const HAIR_STACK_DATA_KEYS = {
  "Topical minoxidil": "topical-minoxidil",
  "Oral finasteride 1 mg": "oral-finasteride",
  "Topical finasteride spray": "topical-finasteride",
  "Oral dutasteride": "dutasteride",
  "Low-dose oral minoxidil": "oral-minoxidil",
  "Follicular unit transplant": "hair-transplant",
  Microneedling: "microneedling",
};

const TOOTH_STACK_DATA_KEYS = {
  "Periodontal regeneration": "periodontal-regeneration",
  "PDL cell sheets": "pdl-cell-sheets",
  Autotransplantation: "tooth-autotransplantation",
  "Osseointegrated implant": "conventional-dental-implant",
  "Orthodontics / orthognathic": "orthodontic-retention",
};

const hairStackItems = treatments.map(([name, aka, ev, horizon, mechanism, can, cannot, review]) => ({
  name,
  aka,
  ev,
  horizon,
  mechanism,
  can,
  cannot,
  review: review || null,
  dataKey: HAIR_STACK_DATA_KEYS[name] || null,
  evidenceSummary: null,
}));

const toothStackItems = toothTreatments.map(([name, ev, horizon, mechanism, can, cannot]) => ({
  name,
  aka: "",
  ev,
  horizon,
  mechanism,
  can,
  cannot,
  review: null,
  dataKey: TOOTH_STACK_DATA_KEYS[name] || null,
  evidenceSummary: null,
}));

function renderStackItems(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  setChildren(
    container,
    items.map((item) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, `${item.ev} · ${item.horizon}`),
        el("h2", null, item.name),
        item.aka ? el("p", { className: "faint" }, item.aka) : null,
        el("p", { className: "muted" }, item.mechanism),
        item.evidenceSummary ? el("p", { className: "muted" }, item.evidenceSummary) : null,
        el("p", { className: "can" }, `Can: ${item.can}`),
        el("p", { className: "cannot" }, `Cannot: ${item.cannot}`),
        item.review ? renderReviewNode(item.review) : null,
      ]),
    ),
  );
}

renderCards(document.getElementById("hair-horizons"), hairHorizons);
renderStackItems("hair-stack", hairStackItems);
renderPipeline("hair-pipe", pipeline);
setChildren(
  document.getElementById("hair-bio"),
  [].concat(
    [el("h2", { className: "bio-group-head" }, "Follicle anatomy")],
    anatomy.map(([n, f]) =>
      el("article", { className: "panel" }, [
        el("h3", null, n),
        el("p", { className: "muted" }, f),
      ]),
    ),
    [el("h2", { className: "bio-group-head" }, "The cycle is the product")],
    cycle.map(([n, s, b]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, s),
        el("h3", null, n),
        el("p", { className: "muted" }, b),
      ]),
    ),
    [el("h2", { className: "bio-group-head" }, "Mechanisms & limits")],
    [
      [
        "Miniaturization",
        "Testosterone is converted by 5-alpha-reductase to DHT. In follicles that express enough androgen receptor — typically frontal and vertex — DHT shortens anagen and shrinks the papilla. The next hair is thinner and paler. Repeat for a decade and you have a 'bald' zone full of vellus organs. Occipital follicles are relatively deaf to this signal. That is donor dominance, not magic.",
        "Mechanism",
      ],
      [
        "The embryonic cap",
        "Placodes form in waves between roughly weeks 9 and 14 of gestation under Wnt, EDA/EDAR, and Shh. After birth, humans do not add follicles under ordinary conditions. You can thicken shafts, prolong anagen, and move units around. You cannot, today, stamp new placodes onto a bald crown. That limit is the entire reason the Invent horizon exists.",
        "Developmental ceiling",
      ],
    ].map(([n, r, meta]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, meta),
        el("h3", null, n),
        el("p", { className: "muted" }, r),
      ]),
    ),
    [el("h2", { className: "bio-group-head" }, "Key pathways & genes")],
    genes.map(([n, r, meta]) =>
      el("article", { className: "panel" }, [
        el("p", { className: "meta" }, meta || "Gene"),
        el("h3", null, n),
        el("p", { className: "muted" }, r),
      ]),
    ),
    [el("h2", { className: "bio-group-head" }, "Follicle DNA edits (theoretical limits)")],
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
        el("h3", null, n),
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
renderStackItems("tooth-stack", toothStackItems);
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

function wireHorizontalScrollCue(node) {
  if (!node || typeof node.addEventListener !== "function") return;
  const syncCue = () => {
    if (typeof node.scrollWidth !== "number" || typeof node.clientWidth !== "number") return;
    const hasOverflow = node.scrollWidth > node.clientWidth + 2;
    const atEnd = !hasOverflow || node.scrollLeft + node.clientWidth >= node.scrollWidth - 4;
    node.classList.toggle("has-overflow", hasOverflow);
    node.classList.toggle("at-end", atEnd);
  };
  node.addEventListener("scroll", syncCue);
  if (typeof window !== "undefined" && typeof window.addEventListener === "function") {
    window.addEventListener("resize", syncCue);
  }
  syncCue();
}

function setupComparison(containerId, trialList, presets, onPairChange = null) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  let trialAId = presets.length ? presets[0].a : trialList[0].id;
  let trialBId = presets.length ? presets[0].b : trialList[1] ? trialList[1].id : trialList[0].id;

  const noticeSlot = el("div", { id: `${containerId}-notice` });
  const sameNoticeSlot = el("div", { id: `${containerId}-same-notice` });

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
  wireHorizontalScrollCue(presetsBar);

  const selA = el("select", { id: `${containerId}-sel-a` });
  const selB = el("select", { id: `${containerId}-sel-b` });
  const swapBtn = el(
    "button",
    {
      type: "button",
      id: `${containerId}-swap`,
      className: "swap-btn",
      "aria-label": "Swap Option A and Option B",
    },
    "⇄ Swap A / B",
  );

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
      el("label", { for: `${containerId}-sel-a` }, "Option A"),
      selA,
    ]),
    swapBtn,
    el("div", { className: "select-group" }, [
      el("label", { for: `${containerId}-sel-b` }, "Option B"),
      selB,
    ]),
  ]);

  const grid = el("div", { className: "compare-grid", id: `${containerId}-grid` });
  setChildren(container, [noticeSlot, presetsBar, selectors, sameNoticeSlot, grid]);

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

  function update(notify = false) {
    const tA = trialList.find((x) => x.id === trialAId) || trialList[0];
    const tB = trialList.find((x) => x.id === trialBId) || trialList[1] || trialList[0];
    trialAId = tA.id;
    trialBId = tB.id;
    selA.value = tA.id;
    selB.value = tB.id;
    presetButtons.forEach((b) => {
      const isMatch =
        (b.dataset.a === tA.id && b.dataset.b === tB.id) ||
        (b.dataset.a === tB.id && b.dataset.b === tA.id);
      b.classList.toggle("active", isMatch);
      b.setAttribute("aria-pressed", String(isMatch));
      if (isMatch && typeof b.scrollIntoView === "function") {
        b.scrollIntoView({ block: "nearest", inline: "center" });
      }
    });
    if (typeof presetsBar.dispatchEvent === "function") {
      presetsBar.dispatchEvent(
        typeof Event === "function" ? new Event("scroll") : { type: "scroll" },
      );
    }
    setChildren(
      sameNoticeSlot,
      tA.id === tB.id
        ? [
            el(
              "p",
              { className: "notice", role: "status" },
              "Option A and Option B currently show the same record. Select a different option or a Quick Pair to compare two programs side by side.",
            ),
          ]
        : [],
    );
    setChildren(grid, [renderCard(tA), renderCard(tB)]);
    if (notify && typeof onPairChange === "function") {
      onPairChange(tA.id, tB.id);
    }
  }

  selA.addEventListener("change", (e) => {
    trialAId = e.target.value;
    update(true);
  });

  selB.addEventListener("change", (e) => {
    trialBId = e.target.value;
    update(true);
  });

  swapBtn.addEventListener("click", () => {
    const prevA = trialAId;
    trialAId = trialBId;
    trialBId = prevA;
    update(true);
  });

  presetButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      trialAId = btn.dataset.a;
      trialBId = btn.dataset.b;
      update(true);
    });
  });

  update(false);

  return {
    refresh() {
      populateSelectOptions();
      update(false);
    },
    setPair(nextA, nextB, notify = false) {
      if (nextA && trialList.some((x) => x.id === nextA)) trialAId = nextA;
      if (nextB && trialList.some((x) => x.id === nextB)) trialBId = nextB;
      update(notify);
    },
    getPair() {
      return { a: trialAId, b: trialBId };
    },
    setNotice(message) {
      setChildren(
        noticeSlot,
        message ? [el("p", { className: "notice", role: "status" }, message)] : [],
      );
    },
  };
}

let activeOrgan = "hair";
let syncHashForCurrentState = () => {};

const hairCompareController = setupComparison(
  "hair-compare",
  hairCompareTrials,
  [
    { label: "Clascoterone vs PP405", a: "clascoterone", b: "pp405" },
    { label: "Rescue vs Multiply (PP405 vs Tsuji)", a: "pp405", b: "tsuji-germ" },
    { label: "Clascoterone vs VDPHL01", a: "clascoterone", b: "vdphl01" },
    { label: "Conventional Oral Minoxidil vs VDPHL01", a: "oral-minoxidil", b: "vdphl01" },
    { label: "VDPHL01 vs Topical Minoxidil", a: "vdphl01", b: "topical-minoxidil" },
    { label: "Dutasteride vs Oral Finasteride", a: "dutasteride", b: "oral-finasteride" },
    { label: "Clascoterone vs KX-826", a: "clascoterone", b: "kx-826" },
    { label: "HMI-115 vs ABS-201", a: "hmi-115", b: "abs-201" },
    { label: "Topical Finasteride vs Clascoterone", a: "topical-finasteride", b: "clascoterone" },
    { label: "Tsuji Germ vs iPSC Organoids", a: "tsuji-germ", b: "ipsc-organoid" },
    { label: "EPI-001 vs Follicle Germs", a: "epi-001", b: "tsuji-germ" },
    { label: "EPI-001 vs S-DSC Cells", a: "epi-001", b: "sdsc-cell-therapy" },
    { label: "Mouse Neogenesis vs CCCA Pilot", a: "wihn", b: "ccca-wound-pilot" },
  ],
  () => {
    if (activeOrgan === "hair" && hairTabsController?.getActiveKey() === "compare") {
      syncHashForCurrentState();
    }
  },
);

const toothCompareController = setupComparison(
  "tooth-compare",
  toothCompareTrials,
  [
    { label: "TRG035 vs Bioengineered Germ", a: "trg035", b: "bioengineered-tooth-germ" },
    {
      label: "Ligament-integrated Implant vs Conventional Implant",
      a: "pdl-integrated-implant",
      b: "conventional-dental-implant",
    },
    {
      label: "PDL Sheets vs Periodontal Regeneration",
      a: "pdl-cell-sheets",
      b: "periodontal-regeneration",
    },
    {
      label: "REGROTH vs Periodontal Regeneration",
      a: "regroth",
      b: "periodontal-regeneration",
    },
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
    {
      label: "Donor Tooth vs Bioengineered Germ",
      a: "tooth-autotransplantation",
      b: "bioengineered-tooth-germ",
    },
    {
      label: "Ligament-integrated Implant vs Orthodontic Retention",
      a: "pdl-integrated-implant",
      b: "orthodontic-retention",
    },
  ],
  () => {
    if (activeOrgan === "tooth" && toothTabsController?.getActiveKey() === "compare") {
      syncHashForCurrentState();
    }
  },
);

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

function makeTabs(id, prefix, items, onTabChange = null) {
  const tablist = document.getElementById(id);
  if (!tablist) return null;

  let activeKey = items[0][0];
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
  wireHorizontalScrollCue(tablist);

  function activateTab(btn, shouldScroll, notify = true) {
    if (!btn) return;
    activeKey = btn.dataset.key;
    buttons.forEach((x) => {
      const isSelected = x === btn;
      x.classList.toggle("on", isSelected);
      x.setAttribute("aria-selected", String(isSelected));
      x.setAttribute("tabindex", isSelected ? "0" : "-1");
    });
    if (typeof btn.scrollIntoView === "function") {
      btn.scrollIntoView({ block: "nearest", inline: "center" });
    }
    if (typeof tablist.dispatchEvent === "function") {
      tablist.dispatchEvent(
        typeof Event === "function" ? new Event("scroll") : { type: "scroll" },
      );
    }
    const root = tablist.parentElement;
    if (root) {
      root.querySelectorAll("[data-panel]").forEach((p) => {
        p.classList.toggle("hidden", p.dataset.panel !== activeKey);
      });
    }
    if (shouldScroll) scrollTopWithMotionPreference();
    if (notify && typeof onTabChange === "function") {
      onTabChange(activeKey);
    }
  }

  tablist.addEventListener("click", (e) => {
    const b = e.target.closest('[role="tab"]');
    if (!b) return;
    activateTab(b, true, true);
  });

  wireTablistKeyboard(tablist, (btn) => activateTab(btn, false, true));

  return {
    activateKey(key, shouldScroll = false, notify = false) {
      const btn = buttons.find((b) => b.dataset.key === key) || buttons[0];
      activateTab(btn, shouldScroll, notify);
    },
    getActiveKey() {
      return activeKey;
    },
  };
}

const hairTabsController = makeTabs(
  "hair-tabs",
  "hair",
  [
    ["home", "Atlas"],
    ["stack", "Stack"],
    ["pipeline", "Pipeline"],
    ["compare", "Compare"],
    ["biology", "Biology"],
    ["lab", "Lab"],
    ["myths", "Myths"],
    ["bald", "Bald scalps"],
    ["regen", "Regenerate"],
  ],
  () => {
    if (activeOrgan === "hair") syncHashForCurrentState();
  },
);
const toothTabsController = makeTabs(
  "tooth-tabs",
  "tooth",
  [
    ["home", "Atlas"],
    ["methods", "Methods"],
    ["stack", "Stack"],
    ["pipeline", "Pipeline"],
    ["compare", "Compare"],
    ["organ", "Organ"],
    ["lab", "Lab"],
    ["trauma", "Trauma"],
  ],
  () => {
    if (activeOrgan === "tooth") syncHashForCurrentState();
  },
);

const hair = document.getElementById("hair");
const tooth = document.getElementById("tooth");
const orgHairBtn = document.getElementById("org-hair");
const orgToothBtn = document.getElementById("org-tooth");
const organTablist = document.getElementById("organ-tabs");

function buildHashForState(organ) {
  const tabsCtrl = organ === "tooth" ? toothTabsController : hairTabsController;
  const compareCtrl = organ === "tooth" ? toothCompareController : hairCompareController;
  const tabKey = tabsCtrl ? tabsCtrl.getActiveKey() : "home";
  if (!tabKey || tabKey === "home") {
    return `#${organ}`;
  }
  if (tabKey === "compare" && compareCtrl) {
    const { a, b } = compareCtrl.getPair();
    return `#${organ}/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`;
  }
  return `#${organ}/${tabKey}`;
}

syncHashForCurrentState = () => {
  const nextHash = buildHashForState(activeOrgan);
  if (location.hash !== nextHash) location.hash = nextHash;
};

function parseAtlasHash(rawHash) {
  const cleaned = String(rawHash || "").replace(/^#/, "").trim();
  if (!cleaned) return { organ: "hair", tab: null, a: null, b: null };
  const qIndex = cleaned.indexOf("?");
  const pathPart = qIndex === -1 ? cleaned : cleaned.slice(0, qIndex);
  const queryPart = qIndex === -1 ? "" : cleaned.slice(qIndex + 1);
  const segments = pathPart.split("/").filter(Boolean);
  const organ = segments[0] && segments[0].toLowerCase() === "tooth" ? "tooth" : "hair";
  const tab = segments[1] ? segments[1].toLowerCase() : null;
  let a = null;
  let b = null;
  if (queryPart) {
    for (const pair of queryPart.split("&")) {
      if (!pair) continue;
      const eq = pair.indexOf("=");
      if (eq === -1) continue;
      const key = pair.slice(0, eq);
      let val = "";
      try {
        val = decodeURIComponent(pair.slice(eq + 1));
      } catch {
        continue;
      }
      if (key === "a" && val) a = val;
      else if (key === "b" && val) b = val;
    }
  }
  return { organ, tab, a, b };
}

function selectOrgan(organ, updateHash = true) {
  const isTooth = organ === "tooth";
  activeOrgan = isTooth ? "tooth" : "hair";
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
    syncHashForCurrentState();
  }
}

function syncOrganFromHash() {
  const parsed = parseAtlasHash(location.hash);
  selectOrgan(parsed.organ, false);
  const tabsCtrl = parsed.organ === "tooth" ? toothTabsController : hairTabsController;
  const compareCtrl = parsed.organ === "tooth" ? toothCompareController : hairCompareController;
  if (parsed.tab && tabsCtrl) {
    tabsCtrl.activateKey(parsed.tab, false, false);
  }
  if ((parsed.a || parsed.b) && compareCtrl) {
    compareCtrl.setPair(parsed.a, parsed.b, false);
  }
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

const TOOTH_TISSUE_LABELS = {
  enamel: "Enamel",
  pulp: "Pulp",
  pdl: "Periodontal ligament (PDL)",
  bone: "Alveolar bone",
  gingiva: "Gingiva",
};

const TOOTH_TISSUE_OPTIONS = {
  enamel: [
    { id: "ok", label: "Intact" },
    { id: "crazed", label: "Crazed / laser" },
    { id: "gone", label: "Crown gone" },
  ],
  pulp: [
    { id: "vital", label: "Vital" },
    { id: "dead", label: "Necrotic" },
    { id: "na", label: "No tooth" },
  ],
  pdl: [
    { id: "ok", label: "Alive" },
    { id: "dry", label: "Avulsed / dried" },
    { id: "gone", label: "Destroyed" },
  ],
  bone: [
    { id: "ok", label: "Socket intact" },
    { id: "fracture", label: "Fractured" },
    { id: "necrotic", label: "Thermal necrosis" },
  ],
  gingiva: [
    { id: "ok", label: "Healthy" },
    { id: "recede", label: "Receded" },
    { id: "scar", label: "Burn scar" },
  ],
};

const TOOTH_LAB_PRESETS = [
  {
    id: "thermal-scar",
    label: "Thermal injury + burn scar",
    state: { enamel: "crazed", pulp: "dead", pdl: "dry", bone: "ok", gingiva: "scar" },
  },
  {
    id: "intact",
    label: "Intact tooth",
    state: { enamel: "ok", pulp: "vital", pdl: "ok", bone: "ok", gingiva: "ok" },
  },
  {
    id: "rescue-endo",
    label: "Cracked crown + dead pulp",
    state: { enamel: "crazed", pulp: "dead", pdl: "ok", bone: "ok", gingiva: "ok" },
  },
  {
    id: "avulsed-dry",
    label: "Avulsed / dried PDL",
    state: { enamel: "ok", pulp: "dead", pdl: "dry", bone: "ok", gingiva: "ok" },
  },
  {
    id: "empty-socket",
    label: "Empty live socket",
    state: { enamel: "gone", pulp: "na", pdl: "gone", bone: "ok", gingiva: "ok" },
  },
  {
    id: "necrotic-bone",
    label: "Necrotic alveolar bone",
    state: { enamel: "gone", pulp: "na", pdl: "gone", bone: "necrotic", gingiva: "scar" },
  },
];

function adviseTooth(s) {
  if (s.bone === "necrotic") {
    return {
      title: "Rebuild the nest first",
      body: "Thermal necrosis of alveolar bone is a contraindication for a germ, an implant, and a daydream. Debride, wait for living bone, regenerate the ridge, then talk about organs. A germ in dead bone does not erupt. It sequesters.",
      path: "Bone → gingiva → germ or implant",
      germ: "Blocked",
      original: s.pulp === "na" ? "None" : "Unlikely",
    };
  }

  if (s.bone === "fracture" || s.gingiva === "scar") {
    const frameIssues = [];
    if (s.bone === "fracture") {
      frameIssues.push("fractured sockets need reduction, stabilization, and healing time");
    }
    if (s.gingiva === "scar") {
      frameIssues.push("a gingival burn scar needs assessment of blood supply and the soft-tissue seal");
    }
    const toothIntact = s.enamel === "ok" && s.pulp === "vital" && s.pdl === "ok";
    const organNote =
      s.pulp === "na"
        ? "With the tooth absent, germ reconstitution or an implant waits until the bone and soft-tissue bed is viable."
        : toothIntact
          ? "The tooth organ itself is intact; stabilizing and restoring the surrounding bone and gingival frame protects the original tooth without needing replacement."
          : s.pdl === "ok"
            ? "Stabilizing the frame preserves a chance to rescue the remaining root and living PDL."
            : "Once the frame is rebuilt, damaged PDL or root structure moves the organ plan toward autotransplant, germ reconstitution, or implant.";

    return {
      title: "Sequence the frame first",
      body: `Gingiva and bone set the order: ${frameIssues.join("; ")}. ${organNote} Alignment is orthodontics after whatever sits in the socket has stable roots.`,
      path:
        s.pulp === "na"
          ? "Frame (bone, gingiva) → replacement (autotransplant, germ, implant) → bite"
          : toothIntact
            ? "Frame (bone, gingiva) → protect original tooth → ortho only if the bite drifted"
            : "Frame (bone, gingiva) → organ (rescue, autotransplant, germ, implant) → bite",
      germ: toothIntact ? "Not indicated" : "After the nest",
      original:
        s.pulp === "na"
          ? "None"
          : toothIntact
            ? "Intact (protect after frame care)"
            : "Partial",
    };
  }

  if (s.pulp === "na") {
    const notes = [];
    if (s.pdl === "ok" || s.enamel !== "gone") {
      notes.push(
        "Contradictory inputs flagged: 'No tooth' was selected alongside an existing crown or living PDL; treating this scenario as an empty socket.",
      );
    }
    notes.push(
      "The nest is empty and the bone is alive. An implant will chew. Whole-tooth germ research aims to produce a tooth with a periodontal ligament. The TRG035 clinical program is studying congenital tooth absence. Its effect on human tooth loss after trauma remains unknown.",
    );
    if (s.gingiva === "recede") {
      notes.push("Receded gingiva still requires soft-tissue augmentation to seal the socket margin.");
    }
    return {
      title: "Germ, not a finished tooth",
      body: notes.join(" "),
      path:
        s.gingiva === "recede"
          ? "Soft-tissue graft → germ transplant (research) or implant (clinic) or autotransplant if a donor molar exists"
          : "Soft-tissue frame → germ transplant (research) or implant (clinic) or autotransplant if a donor molar exists",
      germ: "The research path",
      original: "None (tooth absent)",
    };
  }

  const qualifiers = [];
  if (s.enamel === "gone") {
    qualifiers.push("With the crown gone, post/core and prosthetic coverage are needed if sound root structure remains.");
  }
  if (s.gingiva === "recede") {
    qualifiers.push("Gingival recession needs root-coverage grafting or periodontal attachment therapy alongside organ care.");
  }
  const qualifierSuffix = qualifiers.length ? ` ${qualifiers.join(" ")}` : "";

  if (s.pdl === "ok") {
    if (s.pulp === "vital" && s.enamel === "ok") {
      return {
        title: "Keep and protect the original organ",
        body: `Enamel, vital pulp, living periodontal ligament, and alveolar bone are intact. No endodontic treatment, crown replacement, or bioengineered germ is indicated; focus on conservative protection and monitoring.${qualifierSuffix}`,
        path:
          s.gingiva === "recede"
            ? "Periodontal care / root-coverage graft → conservative monitoring → ortho only if the bite drifted"
            : "Conservative protection and monitoring → ortho only if the bite drifted",
        germ: "Not indicated",
        original: "Intact",
      };
    }
    const needsEndo = s.pulp === "dead";
    const needsCrown = s.enamel !== "ok";
    const steps = [];
    if (needsEndo) steps.push("Endo / regenerative pulp");
    else steps.push("Vital pulp protection");
    if (s.gingiva === "recede") steps.push("periodontal graft");
    if (needsCrown) steps.push("crown / restoration");
    steps.push("ortho if the bite drifted");
    return {
      title: "Rescue the original organ",
      body: `The tooth is still an organ. If the pulp is vital, protect it. If not, endodontics or regenerative pulp keeps the root and the ligament. Crowns and composites fake enamel. That is not failure — enamel never was alive.${qualifierSuffix}`,
      path: steps.join(" → "),
      germ: "Not indicated",
      original: needsCrown ? "Possible, minus enamel" : "Possible, intact crown",
    };
  }

  if (s.pdl === "dry") {
    return {
      title: "Ligament is the clock",
      body: `Avulsion with a dried PDL often ends in ankylosis and replacement resorption. Reimplantation can still be tried. Do not confuse a fused root with a restored organ. If the root is lost later, you are in the reconstitution queue — with a socket that may still be usable.${qualifierSuffix}`,
      path: "Urgent replant if the extra-oral time was short → watch for ankylosis → germ or autotransplant if the root fails",
      germ: "Later, if the socket lives",
      original: "Time-limited",
    };
  }

  return {
    title: "Ligament destroyed — plan replacement or reconstitution",
    body: `The socket bone is intact. With a destroyed PDL, a dentist can assess whether any remaining attachment can support the root. Studies of PDL cell sheets have focused on periodontal defects around existing roots. If the root is lost, autotransplantation and an osseointegrated implant are replacement options in suitable cases. Bioengineered tooth germs remain research.${qualifierSuffix}`,
    path: "Assess residual attachment → evaluate whether the root can be preserved or needs replacement",
    germ: "Candidate if root is lost",
    original: "Unlikely without PDL",
  };
}

function setupToothLab(containerId) {
  const container = document.getElementById(containerId);
  if (!container) return null;

  const state = { ...TOOTH_LAB_PRESETS[0].state };
  const tissueKeys = Object.keys(TOOTH_TISSUE_OPTIONS);

  const presetButtons = TOOTH_LAB_PRESETS.map((preset) =>
    el(
      "button",
      {
        type: "button",
        className: "preset-btn",
        dataset: { preset: preset.id },
        "aria-pressed": "false",
      },
      preset.label,
    ),
  );
  const presetsBar = el("div", { className: "tooth-lab-presets" }, [
    el("span", { className: "preset-label" }, "Scenarios:"),
    ...presetButtons,
  ]);
  wireHorizontalScrollCue(presetsBar);

  const buttonsByKey = new Map();
  const fieldsets = tissueKeys.map((key) => {
    const btns = TOOTH_TISSUE_OPTIONS[key].map((opt) =>
      el(
        "button",
        {
          type: "button",
          className: "tooth-opt-btn",
          dataset: { tissue: key, option: opt.id },
          "aria-pressed": "false",
        },
        opt.label,
      ),
    );
    buttonsByKey.set(key, btns);
    return el("fieldset", { className: "tooth-fieldset" }, [
      el("legend", { className: "tooth-legend" }, TOOTH_TISSUE_LABELS[key]),
      el("div", { className: "tooth-btn-row" }, btns),
    ]);
  });

  const controlsCard = el("div", { className: "tooth-lab-card" }, [
    el("p", { className: "meta" }, "Tissue status (5 tissues × 3 states)"),
    ...fieldsets,
  ]);

  const titleEl = el("h2", { id: `${containerId}-title` });
  const bodyEl = el("p", { className: "muted tooth-lab-body", id: `${containerId}-body` });
  const pathValEl = el("dd", { id: `${containerId}-path` });
  const germValEl = el("dd", { id: `${containerId}-germ` });
  const originalValEl = el("dd", { id: `${containerId}-original` });

  const liveRegion = el("div", { "aria-live": "polite", "aria-atomic": "true" }, [
    titleEl,
    bodyEl,
    el("dl", { className: "tooth-lab-notes" }, [
      el("div", { className: "tooth-note" }, [el("dt", null, "Sequence"), pathValEl]),
      el("div", { className: "tooth-note" }, [el("dt", null, "Germ"), germValEl]),
      el("div", { className: "tooth-note" }, [el("dt", null, "Original organ"), originalValEl]),
    ]),
  ]);

  const outputCard = el("div", { className: "tooth-lab-card tooth-lab-output" }, [
    el("p", { className: "meta" }, "What the model would do"),
    liveRegion,
    el(
      "p",
      { className: "tooth-lab-disclaimer" },
      "Teaching tool. Not a diagnosis, not a surgical plan, not a reason to delay emergency care after avulsion.",
    ),
  ]);

  const layout = el("div", { className: "tooth-lab" }, [controlsCard, outputCard]);
  setChildren(container, [presetsBar, layout]);

  function statesMatch(a, b) {
    return tissueKeys.every((k) => a[k] === b[k]);
  }

  function sync() {
    for (const key of tissueKeys) {
      for (const btn of buttonsByKey.get(key) || []) {
        const isSelected = btn.dataset.option === state[key];
        btn.classList.toggle("on", isSelected);
        btn.setAttribute("aria-pressed", String(isSelected));
      }
    }
    presetButtons.forEach((btn, idx) => {
      const isMatch = statesMatch(state, TOOTH_LAB_PRESETS[idx].state);
      btn.classList.toggle("active", isMatch);
      btn.setAttribute("aria-pressed", String(isMatch));
    });
    const rec = adviseTooth(state);
    titleEl.textContent = rec.title;
    bodyEl.textContent = rec.body;
    pathValEl.textContent = rec.path;
    germValEl.textContent = rec.germ;
    originalValEl.textContent = rec.original;
  }

  for (const key of tissueKeys) {
    for (const btn of buttonsByKey.get(key) || []) {
      btn.addEventListener("click", () => {
        state[key] = btn.dataset.option;
        sync();
      });
    }
  }

  presetButtons.forEach((btn, idx) => {
    btn.addEventListener("click", () => {
      Object.assign(state, TOOTH_LAB_PRESETS[idx].state);
      sync();
    });
  });

  sync();

  return {
    setState(next) {
      for (const key of tissueKeys) {
        if (next && TOOTH_TISSUE_OPTIONS[key].some((o) => o.id === next[key])) {
          state[key] = next[key];
        }
      }
      sync();
    },
    getState() {
      return { ...state };
    },
  };
}

setupToothLab("tooth-lab");

if (typeof globalThis === "object" && globalThis) {
  globalThis.__anagenTestHooks = {
    adviseTooth,
    toothTissueOptions: TOOTH_TISSUE_OPTIONS,
    toothLabPresets: TOOTH_LAB_PRESETS,
  };
}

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

const EVIDENCE_GUIDES = [
  {
    meta: "Synthesis · Hair & Tooth",
    title: "Research frontier 2027",
    summary:
      "Cross-organ engineering bottlenecks, five-term follicle parity checklist, whole-tooth benchmarks, and open public-data tracks.",
    links: [{ label: "Guide (MD)", href: "./research-frontier-2027.md" }],
  },
  {
    meta: "Hair · Clinical benchmarks",
    title: "Hair-loss evidence 2027",
    summary:
      "FDA-approved benchmarks (topical minoxidil, oral finasteride), off-label comparators, surgical supply limits, and active trials with opened primary sources.",
    links: [{ label: "Guide (MD)", href: "./hair-loss-evidence-2027.md" }],
  },
  {
    meta: "Tooth · Clinical benchmarks",
    title: "Dental evidence plan 2027",
    summary:
      "EFP S3 periodontal regeneration, Japan-approved REGROTH, donor tooth autotransplantation, conventional implants, and active dental regeneration studies.",
    links: [{ label: "Guide (MD)", href: "./dental-evidence-plan-2027.md" }],
  },
];

const PUBLIC_DATA_ANALYSES = [
  {
    meta: "Hair · GSE212301 · 2027-01-01",
    title: "Paired AGA vertex vs. occipital follicle RNA (10 donors)",
    summary:
      "Fixed 8-gene panel on deposited bulk counts: LDHA was higher in vertex in 10/10 pairs (median log₂ ratio +0.348); MPC2 split 5/10 with leave-one-out range crossing zero.",
    links: [
      { label: "Report (MD)", href: "./analyses/gse212301/README.md" },
      { label: "Figure (SVG)", href: "./analyses/gse212301/paired-expression.svg" },
      { label: "Data (JSON)", href: "./analyses/gse212301/paired-expression.json" },
    ],
  },
  {
    meta: "Hair · 4 GEO cohorts · 2027-01-01",
    title: "Scalp marker direction cross-check (LDHA, MPC1, MPC2)",
    summary:
      "Compares GSE78722 plucked roots, GSE101451 bulb/bulge, GSE36169 paired scalp, and GSE90594 case-control: LDHA rose in whole-scalp biopsies but was lower or near zero in plucked roots and bulb/bulge.",
    links: [
      { label: "Report (MD)", href: "./analyses/scalp-marker-check/README.md" },
      { label: "Data (JSON)", href: "./analyses/scalp-marker-check/results.json" },
    ],
  },
  {
    meta: "Hair · GSE129611 / HCA mirror · 2027-01-02",
    title: "Adult human scalp single-cell compartments (5,555 QC cells)",
    summary:
      "4,605 10x 3' v2 and 950 Drop-seq cells: LDHA is higher in interfollicular epidermis (2.24 mean log1p CP10K) than bulge (1.52) or matrix (1.58), offering a compositional explanation for bulk biopsy shifts; SRD5A2 is absent from all 5 matrices.",
    links: [
      { label: "Report (MD)", href: "./analyses/gse129611/README.md" },
      { label: "Figure (SVG)", href: "./analyses/gse129611/follicle-states.svg" },
      { label: "Data (JSON)", href: "./analyses/gse129611/follicle-states.json" },
    ],
  },
  {
    meta: "Tooth · GSE327337 · 2027-01-02",
    title: "Human PDL orthodontic scRNA-seq QC & 18-gene marker check (77,638 barcodes)",
    summary:
      "Archive QC and compartment/18-gene descriptive check across 5 periodontal ligament libraries (62,409 QC cells; 43,167 at ≥1,000 UMIs; n = 1 library per condition without donor IDs); Tension day 7 had the lowest median depth (585 genes, 954 UMIs).",
    links: [
      { label: "Report (MD)", href: "./analyses/gse327337/README.md" },
      { label: "QC figure (SVG)", href: "./analyses/gse327337/genes-per-barcode.svg" },
      { label: "QC data (JSON)", href: "./analyses/gse327337/library-qc.json" },
      { label: "Markers figure (SVG)", href: "./analyses/gse327337/pdl-markers.svg" },
      { label: "Markers data (JSON)", href: "./analyses/gse327337/pdl-markers.json" },
    ],
  },
  {
    meta: "Tooth · GSE184749 · 2027-01-02",
    title: "Human fetal tooth & iPSC ameloblast markers (17-gene panel)",
    summary:
      "8,232 fetal epithelial and 17,510 mesenchymal cells plus Day 0 vs. Day 16 iPSC bulk counts: Day 16 induces AMBN (+8.37 log₂FC), WNT10A (+6.84), and SOSTDC1 (+4.75), while secretory enamel genes AMELX, ENAM, and MMP20 stay near zero.",
    links: [
      { label: "Report (MD)", href: "./analyses/gse184749/README.md" },
      { label: "Figure (SVG)", href: "./analyses/gse184749/tooth-markers.svg" },
      { label: "Data (JSON)", href: "./analyses/gse184749/tooth-markers.json" },
    ],
  },
];

function renderHubCards(containerId, items) {
  const container = document.getElementById(containerId);
  if (!container) return;
  setChildren(
    container,
    items.map((item) => {
      const linkNodes = [];
      for (const link of item.links || []) {
        const href = safeLocalDocHref(link.href);
        if (!href) continue;
        linkNodes.push(
          el("a", { className: "hub-link", href, rel: "noopener noreferrer" }, link.label),
        );
      }
      return el("article", { className: "hub-card" }, [
        el("p", { className: "meta" }, item.meta),
        el("h3", null, item.title),
        el("p", { className: "muted" }, item.summary),
        linkNodes.length > 0 ? el("div", { className: "hub-links" }, linkNodes) : null,
      ]);
    }),
  );
}

renderHubCards("evidence-hub-guides", EVIDENCE_GUIDES);
renderHubCards("evidence-hub-analyses", PUBLIC_DATA_ANALYSES);

function collectIsoDates(lists) {
  const dates = [];
  for (const list of lists) {
    for (const item of list) {
      const d = item?.review?.date;
      if (typeof d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
        dates.push(d);
      }
    }
  }
  dates.sort();
  return dates;
}

function updateReviewDateBanners() {
  const hairDates = collectIsoDates([pipeline, hairCompareTrials, hairStackItems, baldScope, regenScope]);
  const toothDates = collectIsoDates([toothPipe, toothCompareTrials, toothStackItems]);
  const allDates = [...hairDates, ...toothDates].sort();

  const latestAll = allDates[allDates.length - 1];
  const latestTooth = toothDates[toothDates.length - 1] || latestAll;

  const hairKicker = document.getElementById("hair-hero-kicker");
  if (hairKicker && latestAll) {
    hairKicker.textContent = `Research atlas · August 2026 baseline · records reviewed through ${latestAll}`;
  }
  const toothKicker = document.getElementById("tooth-hero-kicker");
  if (toothKicker && latestTooth) {
    toothKicker.textContent = `Second organ · teeth and periodontium · records reviewed through ${latestTooth}`;
  }

  const regenDates = collectIsoDates([regenScope]);
  const regenCopy = document.getElementById("regen-review-copy");
  if (regenCopy && regenDates.length > 0) {
    const first = regenDates[0];
    const last = regenDates[regenDates.length - 1];
    regenCopy.textContent =
      first === last
        ? `Reviewed ${first} with sources opened in-session.`
        : `Cards reviewed ${first}–${last} with sources opened in-session.`;
  }
}

updateReviewDateBanners();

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

function hydrateTrialEntry(record, expectedId, pipelineItems, compareItems, stackItems = []) {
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
  const stackItem = stackItems.find(
    (item) => typeof item.dataKey === "string" && item.dataKey === record.id,
  );
  if (!pipeItem && !compareItem && !stackItem) {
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
    if (Array.isArray(record.milestones)) pipeItem.milestones = record.milestones;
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

  if (stackItem) {
    if (record.signal) stackItem.evidenceSummary = record.signal;
    if (review) stackItem.review = review;
  }
  return true;
}

const HAIR_DATA_RECORDS = [
  { id: "vdphl01", path: "./data/vdphl01.json" },
  { id: "topical-minoxidil", path: "./data/topical-minoxidil.json" },
  { id: "oral-finasteride", path: "./data/oral-finasteride.json" },
  { id: "oral-minoxidil", path: "./data/oral-minoxidil.json" },
  { id: "dutasteride", path: "./data/dutasteride.json" },
  { id: "topical-finasteride", path: "./data/topical-finasteride.json" },
  { id: "microneedling", path: "./data/microneedling.json" },
  { id: "hair-transplant", path: "./programs/hair-transplant.json" },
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
  { id: "rls-1496", path: "./data/rls-1496.json" },
  { id: "amp-303", path: "./data/amp-303.json" },
  { id: "et-02", path: "./data/et-02.json" },
  { id: "sdsc-cell-therapy", path: "./data/sdsc-cell-therapy.json" },
  { id: "wihn", path: "./data/wihn.json" },
  { id: "organtech", path: "./programs/organtech.json" },
  { id: "ipsc-organoid", path: "./programs/ipsc-organoid.json" },
];

const TOOTH_DATA_RECORDS = [
  { id: "trg035", path: "./data/trg035.json" },
  { id: "regroth", path: "./data/regroth.json" },
  { id: "pdl-integrated-implant", path: "./data/pdl-integrated-implant.json" },
  { id: "pdl-cell-sheets", path: "./data/pdl-cell-sheets.json" },
  { id: "bioengineered-tooth-germ", path: "./programs/bioengineered-tooth-germ.json" },
  { id: "tooth-autotransplantation", path: "./programs/tooth-autotransplantation.json" },
  { id: "periodontal-regeneration", path: "./programs/periodontal-regeneration.json" },
  { id: "conventional-dental-implant", path: "./programs/conventional-dental-implant.json" },
  { id: "orthodontic-retention", path: "./programs/orthodontic-retention.json" },
  { id: "ipsc-tooth-organoid", path: "./programs/ipsc-tooth-organoid.json" },
];

async function loadSharedData(
  records,
  containerId,
  pipelineItems,
  compareItems,
  compareController,
  stackContainerId,
  stackItems,
) {
  const failures = [];
  let currentNotice = null;

  const renderUpdated = () => {
    renderPipeline(containerId, pipelineItems, currentNotice);
    if (stackContainerId && stackItems) {
      renderStackItems(stackContainerId, stackItems);
    }
    if (compareController) {
      compareController.setNotice(currentNotice);
      compareController.refresh();
    }
    updateReviewDateBanners();
  };

  await Promise.allSettled(
    records.map(async ({ id, path }) => {
      try {
        const payload = await fetchJsonRecord(path);
        if (!hydrateTrialEntry(payload, id, pipelineItems, compareItems, stackItems)) {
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
  HAIR_DATA_RECORDS,
  "hair-pipe",
  pipeline,
  hairCompareTrials,
  hairCompareController,
  "hair-stack",
  hairStackItems,
);
void loadSharedData(
  TOOTH_DATA_RECORDS,
  "tooth-pipe",
  toothPipe,
  toothCompareTrials,
  toothCompareController,
  "tooth-stack",
  toothStackItems,
);
