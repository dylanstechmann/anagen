import cellSheetRecord from "../../docs/data/pdl-cell-sheets.json";
import ligamentImplantRecord from "../../docs/data/pdl-integrated-implant.json";
import regrothRecord from "../../docs/data/regroth.json";
import trg035Record from "../../docs/data/trg035.json";
import toothGermRecord from "../../docs/programs/bioengineered-tooth-germ.json";
import conventionalImplantRecord from "../../docs/programs/conventional-dental-implant.json";
import toothOrganoidRecord from "../../docs/programs/ipsc-tooth-organoid.json";
import orthodonticRetentionRecord from "../../docs/programs/orthodontic-retention.json";
import periodontalRegenRecord from "../../docs/programs/periodontal-regeneration.json";
import autotransplantRecord from "../../docs/programs/tooth-autotransplantation.json";

const TOOTH_REVIEW_DATES = [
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
  .sort();

export const TOOTH_EARLIEST_REVIEW_DATE = TOOTH_REVIEW_DATES[0]!;
export const TOOTH_LATEST_REVIEW_DATE = TOOTH_REVIEW_DATES.at(-1)!;
export const TOOTH_AS_OF = `Core map · August 2026; records reviewed ${
  TOOTH_EARLIEST_REVIEW_DATE === TOOTH_LATEST_REVIEW_DATE
    ? TOOTH_LATEST_REVIEW_DATE
    : `${TOOTH_EARLIEST_REVIEW_DATE} to ${TOOTH_LATEST_REVIEW_DATE}`
}`;
export const TOOTH_AS_OF_SHORT = `Updated ${TOOTH_LATEST_REVIEW_DATE}`;

export type ToothSource = { label: string; url: string; sourceDate?: string };
export type ToothRegistryId = { study: string; id: string; url: string };
export type ToothMilestone = {
  study: string;
  phase: string;
  status: string;
  sourceDate: string;
  outcome: string;
};

export type ToothBenchmarkRecord = {
  id: string;
  name: string;
  signal: string;
  why: string;
  sourceStatus?: string;
  registryIds?: readonly ToothRegistryId[];
  comparison?: { limits?: string };
  review: { date: string; sources: readonly ToothSource[] };
};

export type ToothTreatment = {
  id: string;
  name: string;
  evidence: string;
  horizon: string;
  mechanism: string;
  can: string;
  cannot: string;
  benchmark?: ToothBenchmarkRecord;
};

export type ToothPipelineItem = {
  id: string;
  name: string;
  org: string;
  phase: string;
  year: string;
  mechanism: string;
  signal: string;
  why: string;
  verdict: string;
  status?: string;
  statusLabel?: string;
  sourceStatus?: string;
  registryIds?: readonly ToothRegistryId[];
  milestones?: readonly ToothMilestone[];
  review?: { date: string; sources: readonly ToothSource[] };
};

export const toothHorizons = [
  {
    id: "rescue",
    roman: "I",
    title: "Rescue",
    kicker: "Keep the organ if the organ is still there",
    body: "A punched or burned tooth is not automatically gone. Pulp can be vital. Periodontal ligament can be salvageable for minutes to hours after avulsion. Gingiva scars instead of vanishing. Rescue is endodontics, reimplantation, regenerative pulp protocols, and periodontal regeneration of what remains.",
    limit:
      "Enamel does not remodel. A necrotic socket and a dead jawbone will not host a new germ.",
  },
  {
    id: "replace",
    roman: "II",
    title: "Replace",
    kicker: "A screw is not a tooth",
    body: "The titanium implant is one of medicine’s better prostheses. It osseointegrates — fuses to bone. That fusion is the opposite of a periodontal ligament. No proprioception, no shock absorption, no orthodontic movement, different load on the neighbor. Autotransplantation of a wisdom tooth is the closer cousin: a real organ, with a real ligament, moved.",
    limit: "Does not restore the original tooth. Does not restore the original bite by itself.",
  },
  {
    id: "reconstitute",
    roman: "III",
    title: "Reconstitute",
    kicker: "A germ, not a finished tooth in a vat",
    body: "The good version of ‘grow me a tooth’ is epithelial plus mesenchymal cells assembled into a tooth germ, briefly cultured, then transplanted into a prepared socket so it erupts in situ. Ligament, cementum, bone, vessels, and nerves form because development is allowed to finish in the jaw. A fully mineralized tooth built on a bench and screwed in is a decorative implant.",
    limit:
      "Crown shape, size, and cusp pattern are still poorly controlled. Adult human odontogenic epithelium is scarce. Thermal injury to the alveolus must be rebuilt first.",
  },
] as const;

export const toothAnatomy = [
  {
    id: "enamel",
    name: "Enamel",
    fact: "The hardest tissue in the body, and the least alive. Ameloblasts die after eruption. There is no biological remodel. Fire and lasers crack it, cook the proteins in the rods, and leave a glassy shell that does not heal. Biomimetic remineralization can patch early lesions. It cannot reprint a crown.",
  },
  {
    id: "dentin",
    name: "Dentin",
    fact: "Living, tubular, connected to pulp. Odontoblasts can lay tertiary dentin after insult. That is repair, not a new tooth. Deep thermal injury kills those cells and the pulp they serve.",
  },
  {
    id: "pulp",
    name: "Pulp",
    fact: "The vascular and neural core. A punch can transect it. Heat can cook it. Immature teeth can sometimes revascularize. Mature teeth usually get a root canal or they abscess. Regenerative endodontics tries to refill the canal with living tissue. It does not grow a new crown.",
  },
  {
    id: "pdl",
    name: "Periodontal ligament",
    fact: "The reason a tooth is not an implant. A thin, innervated, vascular sling from cementum to alveolar bone. It senses load, remodels bone, and lets a tooth move. Dry it for an hour after avulsion and it dies. Ankylosis follows: bone fuses to root, then resorbs it. This is the tissue you actually want synthesized — but it has to form in a socket, not in a dish.",
  },
  {
    id: "cementum",
    name: "Cementum",
    fact: "A thin calcified layer covering the root surface, anchoring the periodontal ligament fibers to the tooth. Destroyed root cementum does not regenerate reliably without rebuilding the developmental attachment apparatus.",
  },
  {
    id: "bone",
    name: "Alveolar bone",
    fact: "The socket is the nest. Extract a tooth and it resorbs. Burn it and osteocytes die. A germ transplanted into necrotic bone does not erupt; it sits in a grave. Guided bone regeneration, sometimes BMP, is the unglamorous prerequisite.",
  },
  {
    id: "gingiva",
    name: "Gingiva",
    fact: "Gingiva forms a soft-tissue seal. Thermal injury can leave scars, and recession can expose the root. Studies of PDL cell sheets have focused on periodontal defects around existing teeth.",
  },
] as const;

export const toothTreatments: readonly ToothTreatment[] = [
  {
    id: "reimplant",
    name: "Reimplantation after avulsion",
    evidence: "Standard of care",
    horizon: "Rescue",
    mechanism:
      "The original tooth, replaced in its original socket, with the original PDL if the extra-oral dry time was short. Milk, saline, or a specialized medium — not a napkin.",
    can: "Give the original organ a second chance. Best in children with open apices.",
    cannot: "Undo a cooked PDL. Undo a shattered root. Undo hours of drying.",
  },
  {
    id: "endo",
    name: "Endodontics / regenerative endodontics",
    evidence: "Standard / emerging",
    horizon: "Rescue",
    mechanism:
      "Remove or revascularize the pulp. Apexification, revascularization of immature teeth, and cell-based pulp engineering all assume the shell is worth keeping.",
    can: "Keep a rooted tooth in the arch for decades.",
    cannot: "Restore enamel. Restore a ligament that is already gone.",
  },
  {
    id: "gtr",
    name: periodontalRegenRecord.name,
    evidence: periodontalRegenRecord.phase,
    horizon: "Rescue",
    mechanism: periodontalRegenRecord.mechanism,
    can: "Regain clinical attachment and reduce pocket depth on remaining roots with deep (≥3 mm) intrabony defects.",
    cannot: "Grow a missing tooth. Reverse a scarred, avascular burn of the whole ridge.",
    benchmark: periodontalRegenRecord,
  },
  {
    id: "pdl-sheet",
    name: "PDL cell sheets",
    evidence: "Investigational",
    horizon: "Rescue",
    mechanism: cellSheetRecord.mechanism,
    can: "Researchers can measure attachment and bone healing after surgery with cell sheets.",
    cannot: "Replace a missing tooth or yet establish added bone gain over surgery and graft alone.",
    benchmark: cellSheetRecord,
  },
  {
    id: "autotransplant",
    name: autotransplantRecord.name,
    evidence: autotransplantRecord.phase,
    horizon: "Replace",
    mechanism: autotransplantRecord.mechanism,
    can: "Replace a missing tooth with a root and a periodontal ligament. Some healed transplants can be moved orthodontically.",
    cannot: "Provide a replacement when there is no suitable donor tooth.",
    benchmark: autotransplantRecord,
  },
  {
    id: "implant",
    name: conventionalImplantRecord.name,
    evidence: conventionalImplantRecord.phase,
    horizon: "Replace",
    mechanism: conventionalImplantRecord.mechanism,
    can: "Restore chewing and appearance with high 10-year implant survival in clinical studies.",
    cannot:
      "Feel like a tooth. Move like a tooth. Remodel like a tooth. Replace the periodontal ligament.",
    benchmark: conventionalImplantRecord,
  },
  {
    id: "ortho",
    name: orthodonticRetentionRecord.name,
    evidence: orthodonticRetentionRecord.phase,
    horizon: "Rescue",
    mechanism: orthodonticRetentionRecord.mechanism,
    can: "Restore alignment and occlusion among natural teeth with intact periodontal ligaments, and stabilize positions with ongoing retention.",
    cannot:
      "Move ankylosed osseointegrated implants or be skipped just because a bioengineered tooth has pretty cusps.",
    benchmark: orthodonticRetentionRecord,
  },
];

export const orthodonticRetentionBenchmark: ToothBenchmarkRecord = orthodonticRetentionRecord;

export const toothPipeline: readonly ToothPipelineItem[] = [
  {
    ...trg035Record,
    verdict: "Investigational for congenital tooth agenesis",
  },
  {
    ...ligamentImplantRecord,
    verdict: "Investigational implant",
  },
  {
    ...toothGermRecord,
    verdict: "Whole-tooth engineering",
  },
  {
    ...cellSheetRecord,
    verdict: "Investigational periodontal repair",
  },
  {
    ...regrothRecord,
    verdict: "Approved in Japan for periodontal alveolar bone defects",
  },
  {
    ...toothOrganoidRecord,
    verdict: "Enamel development",
  },
];

export const methods = [
  {
    id: "vat",
    title: "Finished tooth, grown in a vat, then inserted",
    rank: "Worse",
    body: "A fully formed crown and root built outside the body looks like the science-fiction object. It is the wrong object. Enamel made without an ameloblast lifecycle is not enamel. A ligament wrapped around a root in a bioreactor does not know your socket, does not insert into your cementum and bone as a developing follicle would, and does not erupt. You have built a custom implant with extra failure modes.",
  },
  {
    id: "germ",
    title: "Tooth germ, assembled ex vivo, erupted in situ",
    rank: "The method",
    body: "Take odontogenic epithelium and mesenchyme. Let them make a germ. Culture it to early bell. Plant it, oriented, in a living bony hole. The organ finishes itself: cusp, root, PDL, nerve, vessel. That is Ikeda/Tsuji. It is synthesizing the instruction, not the mineral. Ligaments belong to this method because they are a developmental outcome, not a spare part.",
  },
  {
    id: "usag",
    title: "Develop a congenitally missing tooth",
    rank: "Investigational",
    body: trg035Record.why,
  },
  {
    id: "hybrid",
    title: "Rebuild the nest, then choose the organ",
    rank: "Required after fire",
    body: "Thermal and laser injury kill osteocytes, scar gingiva, and can necrose the ridge. A germ in dead bone is a sequestered curiosity. Sequence: debride, revascularize, regenerate bone and soft tissue (GBR, FGF-2, grafts), restore vertical dimension, then germ or implant or autotransplant. Alignment is a later orthodontic problem, not a property the germ invents.",
  },
] as const;

export const traumaNotes = [
  {
    q: "Punched in the teeth",
    a: "Luxation, fracture, avulsion, pulp hemorrhage, alveolar fracture. Time-to-replant decides whether the original PDL lives. A fractured crown with a living root is a rescue problem. A missing tooth with a living socket is a reconstitution candidate. A shattered ridge is a bone problem first.",
  },
  {
    q: "Fire and lasers",
    a: "Enamel crazes. Pulp proteins coagulate. Gingiva scars. Bone can undergo thermal necrosis that does not declare itself on day one. Lasers at surgical wavelengths can be precise; at assault energies they are just heat. Heat does not respect the organ boundaries the atlas likes to draw.",
  },
  {
    q: "Perfect as when I was born",
    a: "You were born with primary teeth. They were supposed to leave. The permanent set is the second map, laid down in childhood, not at birth. ‘Perfect alignment’ is also jaws and lips and time. A reconstituted germ will not automatically reprint a childhood photograph. Shape control is the unsolved part of Tsuji’s own papers. Orthodontics remains.",
  },
] as const;

export const tissueOptions = {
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
} as const;

export const toothDeskPrompts = [
  "Is growing a whole tooth in a lab then implanting it a good idea?",
  "Why does a bioengineered germ make a periodontal ligament when an implant does not?",
  "Can USAG-1 antibody replace tooth transplantation after trauma?",
  "How do you rebuild a socket after thermal injury before placing a germ?",
  "Can a reconstituted tooth be as straight as the original?",
];
