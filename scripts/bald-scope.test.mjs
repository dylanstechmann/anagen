import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { extractConstArrayBlock, parseConstArrayBlock } from "./audit-catalog-freshness.mjs";

const root = process.cwd();
const html = readFileSync(join(root, "docs/index.html"), "utf8");
const js = readFileSync(join(root, "docs/atlas.js"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");
const dataTs = readFileSync(join(root, "src/lib/data.ts"), "utf8");

const baldBlock = extractConstArrayBlock(js, "baldScope");
const baldCards = parseConstArrayBlock(baldBlock, "baldScope");

test("bald section wires into index.html", () => {
  assert.ok(html.includes('data-panel="bald"'));
  assert.ok(html.includes('id="hair-bald"'));
  assert.ok(html.includes("The zero-hair question"));
  assert.ok(html.includes("Completely bald."));
  assert.ok(html.includes("immune totalis, advanced pattern loss, scarring"));
  assert.ok(html.includes("Only one has an approved drug route back today"));
  const panel = html.match(/<section\b[^>]*\bid="hair-panel-bald"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(panel, "Expected the Bald scalps panel in the static reader");
  assert.match(panel, /Reviewed \d{4}-\d{2}-\d{2} with sources opened this session/);
});

test("bald scope registers in atlas.js", () => {
  assert.ok(baldCards.length === 7);
  assert.ok(/renderScopePanels\(\s*['"]hair-bald['"]\s*,\s*baldScope\s*\)/.test(js));
  assert.ok(/\[['"]bald['"]\s*,\s*['"]Bald scalps['"]\]/.test(js));
  assert.ok(js.indexOf("Bald scalps") > js.indexOf("hair-tabs"));
});

test("every bald card carries an opened-source stamp", () => {
  assert.equal(baldCards.length, 7);
  for (const card of baldCards) {
    assert.match(card.review?.date ?? "", /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Array.isArray(card.review?.sources) && card.review.sources.length > 0);
    for (const src of card.review.sources) {
      assert.equal(new URL(src.url).protocol, "https:");
      assert.ok(typeof src.label === "string" && src.label.trim().length > 0);
    }
  }
});

test("all twenty-eight opened sources are cited", () => {
  const citedUrls = new Set(
    baldCards.flatMap((card) => card.review.sources.map((src) => src.url)),
  );
  assert.equal(citedUrls.size, 28);
  [
    "https://jci.org/articles/view/44478",
    "https://www.frontiersin.org/articles/10.3389/fmed.2021.790597/full",
    "https://pubmed.ncbi.nlm.nih.gov/8496421/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC6371726/",
    "https://jcasonline.com/hair-transplant-practice-guidelines/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC13077225/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC8061642/",
    "https://web.archive.org/web/20220614051142/https://www.fda.gov/news-events/press-announcements/fda-approves-first-systemic-treatment-alopecia-areata",
    "https://www.nejm.org/doi/full/10.1056/nejmoa2110343",
    "https://www.accessdata.fda.gov/drugsatfda_docs/appletter/2026/207924Orig1s009ltr.pdf",
    "https://www.ema.europa.eu/en/medicines/human/EPAR/rinvoq",
    "https://news.abbvie.com/2026-07-29-AbbVie-Announces-European-Commission-Approval-of-RINVOQ-R-upadacitinib-for-the-Treatment-of-Adults-and-Adolescents-with-Severe-Alopecia-Areata",
    "https://www.accessdata.fda.gov/drugsatfda_docs/label/2026/211675s032lbl.pdf",
    "https://www.jaad.org/article/S0190-9622(24)02550-7/fulltext",
    "https://dailymed.nlm.nih.gov/dailymed/drugInfo.cfm?setid=6b2f9446-fb23-4741-b73a-5a2f993733c3",
    "https://doi.org/10.1093/bjd/ljae365",
    "https://www.fda.gov/drugs/drug-trials-snapshots/drug-trials-snapshots-leqselvi",
    "https://jamanetwork.com/journals/jamadermatology/fullarticle/2822460",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC3855115/",
    "https://doi.org/10.1097/dss.0000000000004707",
    "https://pubmed.ncbi.nlm.nih.gov/17507982/",
    "https://www.nature.com/articles/s41586-020-2352-3",
    "https://pelagepharma.com/press-releases/pp405-awaken-trial-first-patient-dosed/",
    "https://clinicaltrials.gov/study/NCT07819435",
    "https://hairclone.me/newlook/hairclone-begins-clinical-testing/",
    "https://www.hairlosscure2020.com/hairclone-autologous-follicle-cell-therapy/",
    "https://jrct.mhlw.go.jp/en-latest-detail/jRCTb032200148",
    "https://folliclethought.com/updates/stemson-therapeutics-shuts-down/",
  ].forEach((url) => assert.ok(citedUrls.has(url), url));
});

test("immune-route numbers match the opened trials", () => {
  [
    "20.1% (8 mg) to 29.5% (12 mg)",
    "59.6%",
    "36.1%",
    "SALT ≤20",
    "80% within 100 weeks",
    "boxed warning",
  ].forEach((fragment) => assert.ok(baldBlock.includes(fragment), fragment));
});

test("pattern and transplant numbers match the opened studies", () => {
  [
    "about 25% fewer follicles",
    "86%",
    "4,000-6,500 grafts",
    "82.7% at 7–12 months and 39.6% at 49–72 months",
  ].forEach((fragment) => assert.ok(baldBlock.includes(fragment), fragment));
});

test("claims corrected against their sources stay corrected", () => {
  const card = (meta) => {
    const matches = baldCards.filter((item) => item.meta.startsWith(meta));
    assert.equal(matches.length, 1, meta);
    return matches[0];
  };
  const totalis = card("Alopecia totalis or universalis").body;
  const pattern = card("Advanced pattern loss").body;
  const transplant = card("Surgical redistribution").body;
  const scarring = card("Cicatricial alopecia").body;
  const neogenesis = card("Neogenesis frontier").body;
  const gaps = card("Honest gaps").body;

  // Trials required at least 50% loss; 12 mg deuruxolitinib was never approved.
  assert.match(totalis, /at least half the scalp to be bare/);
  assert.match(totalis, /only the 8 mg strength was approved/);
  // Trial week 152 is 100 weeks after stopping, in 40 people on one drug.
  assert.match(totalis, /When 40 people .* baricitinib were switched to placebo/);
  assert.doesNotMatch(totalis, /week 152/);
  // Upadacitinib: EU approval must not read as a US one.
  assert.match(totalis, /EU approved a fourth, upadacitinib/);
  assert.match(totalis, /US label does not list alopecia areata/);

  // Khunkhet biopsied the back of the scalp, not the bald crown.
  assert.match(pattern, /biopsies from the back of the scalp/);
  assert.match(gaps, /measured at the back of the scalp, not on the bald crown/);

  // 82.7% falling to 39.6% was measured in scarring alopecia only.
  assert.match(scarring, /123 patients, survival was 82\.7%/);
  assert.match(gaps, /does not describe transplants for pattern loss/);
  assert.doesNotMatch(transplant, /82\.7%|39\.6%/);
  assert.match(transplant, /112 men at one and four years/);
  assert.doesNotMatch(dataTs, /Permanent in the transplanted units/);

  // 36.1% carries the last score forward; it does not count dropouts as failures.
  assert.match(gaps, /carrying each missing person's last score forward yields 36\.1%/);
  assert.match(neogenesis, /Our own estimate, not a sourced forecast/);
  assert.match(neogenesis, /no control group, no published paper/);
  assert.doesNotMatch(baldBlock, /Semin Cutan Med Surg|JCASTF|best-funded/);
});

test("honest framing stays pinned", () => {
  [
    "no clinical-stage program has demonstrated regrowth on a follicle-absent pattern-bald scalp",
    "absence of evidence, not proof of impossibility",
    "2030s",
  ].forEach((fragment) => assert.ok(baldBlock.includes(fragment), fragment));
  assert.ok(/Reviewed \d{4}-\d{2}-\d{2} with sources opened this session/.test(html));
});

test("existing fixtures are untouched", () => {
  assert.ok(readme.includes("Bald scalps"));
  assert.ok(js.includes('"Bald means the follicles are gone."'));
  assert.ok(js.includes("./data/vdphl01.json"));
  assert.ok(js.includes("const hairCompareTrials"));
  assert.ok(js.includes("no primary source URL is attached to this record."));
});
