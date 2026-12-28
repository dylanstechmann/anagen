import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import { extractConstArrayBlock, parseConstArrayBlock } from "./audit-catalog-freshness.mjs";

const root = process.cwd();
const html = readFileSync(join(root, "docs/index.html"), "utf8");
const js = readFileSync(join(root, "docs/atlas.js"), "utf8");
const readme = readFileSync(join(root, "README.md"), "utf8");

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

test("all twenty opened sources are cited", () => {
  const citedUrls = new Set(
    baldCards.flatMap((card) => card.review.sources.map((src) => src.url)),
  );
  assert.equal(citedUrls.size, 20);
  [
    "https://jci.org/articles/view/44478",
    "https://www.frontiersin.org/articles/10.3389/fmed.2021.790597/full",
    "https://pubmed.ncbi.nlm.nih.gov/8496421/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC6371726/",
    "https://jcasonline.com/hair-transplant-practice-guidelines/",
    "https://web.archive.org/web/20220614051142/https://www.fda.gov/news-events/press-announcements/fda-approves-first-systemic-treatment-alopecia-areata",
    "https://www.nejm.org/doi/full/10.1056/nejmoa2110343",
    "https://www.jaad.org/article/S0190-9622(24)02550-7/fulltext",
    "https://www.fda.gov/drugs/development-approval-process-drugs/drug-trials-snapshots/litfulo",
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
    "https://folliclethought.com/updates/stemson-therapeutics-shuts-down/",
  ].forEach((url) => assert.ok(citedUrls.has(url), url));
});

test("immune-route numbers match the opened trials", () => {
  [
    "20.1% (8 mg) to 29.5% (12 mg)",
    "59.6%",
    "36.1%",
    "SALT ≤20",
    "80% by week 152",
    "boxed warning",
  ].forEach((fragment) => assert.ok(baldBlock.includes(fragment), fragment));
});

test("pattern and transplant numbers match the opened studies", () => {
  [
    "25% below controls",
    "86%",
    "4,000-6,500 grafts",
    "82.7% in the first year, decaying to 39.6%",
  ].forEach((fragment) => assert.ok(baldBlock.includes(fragment), fragment));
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
