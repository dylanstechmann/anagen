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
const organtechText = readFileSync(join(root, "docs/programs/organtech.json"), "utf8");

const regenBlock = extractConstArrayBlock(js, "regenScope");
const regenCards = parseConstArrayBlock(regenBlock, "regenScope");
const baldBlock = extractConstArrayBlock(js, "baldScope");
const regenPanel =
  html.match(/<section\b[^>]*\bid="hair-panel-regen"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
// The full stop matters: the review must not claim a research route that was not used.
const REVIEW_LINE = /Reviewed \d{4}-\d{2}-\d{2} with sources opened this session\./;

test("regen section wires into index.html", () => {
  assert.ok(html.includes('data-panel="regen"'));
  assert.ok(html.includes('id="hair-regen"'));
  assert.ok(html.includes("The real goal"));
  assert.ok(html.includes("Regenerate."));
  assert.ok(html.includes("throughput × take × patterning × maturation × cycling"));
  assert.match(regenPanel, REVIEW_LINE);
});

test("regen scope registers in atlas.js", () => {
  assert.equal(regenCards.length, 10);
  assert.ok(/renderScopePanels\(\s*['"]hair-regen['"]\s*,\s*regenScope\s*\)/.test(js));
  assert.ok(/\[['"]regen['"]\s*,\s*['"]Regenerate['"]\]/.test(js));
  assert.ok(
    js.indexOf('"Regenerate"') > js.indexOf("hair-tabs") ||
      js.indexOf("'Regenerate'") > js.indexOf("hair-tabs"),
  );
});

test("every regen card carries an opened-source stamp", () => {
  assert.equal(regenCards.length, 10);
  for (const card of regenCards) {
    assert.match(card.review?.date ?? "", /^\d{4}-\d{2}-\d{2}$/);
    assert.ok(Array.isArray(card.review?.sources) && card.review.sources.length > 0);
    for (const src of card.review.sources) {
      assert.equal(new URL(src.url).protocol, "https:");
      assert.ok(typeof src.label === "string" && src.label.trim().length > 0);
    }
  }
});

test("all forty-five opened sources are cited", () => {
  const allUrls = regenCards.flatMap((card) => card.review.sources.map((src) => src.url));
  assert.equal(allUrls.length, 45);
  const citedUrls = new Set(allUrls);
  assert.equal(citedUrls.size, 45);
  [
    "https://doi.org/10.1097/dss.0000000000004707",
    "https://jcasonline.com/hair-transplant-practice-guidelines/",
    "https://www.thno.org/v15p2933.htm",
    "https://pubmed.ncbi.nlm.nih.gov/40083946/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12021125/",
    "https://pubmed.ncbi.nlm.nih.gov/40042061/",
    "https://pubmed.ncbi.nlm.nih.gov/41762869/",
    "https://www.organ-tech.jp/en/business/hair_regeneration.html",
    "https://anagen.xyz/blog/hair-cloning-when-will-it-be-a-reality-an-exclusive-interview-with-dr",
    "https://www.biospace.com/press-releases/swiss-bioscience-and-organtech-sign-mou-to-explore-strategic-collaboration-in-hair-regeneration-in-europe",
    "https://prtimes.jp/main/html/rd/p/000000021.000116188.html",
    "https://pubmed.ncbi.nlm.nih.gov/41664452/",
    "https://pubmed.ncbi.nlm.nih.gov/42501773/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC11725629/",
    "https://pubmed.ncbi.nlm.nih.gov/32147390/",
    "https://pubmed.ncbi.nlm.nih.gov/37752738/",
    "https://acrjournals.onlinelibrary.wiley.com/doi/10.1111/1346-8138.70587",
    "https://jrct.mhlw.go.jp/en-latest-detail/jRCTb032200148",
    "https://corp.shiseido.com/en/rd/development/hair.html",
    "https://clinicaltrials.gov/study/NCT07618195",
    "https://hairclone.me/newlook/hairclone-begins-clinical-testing/",
    "https://www.hairlosscure2020.com/hairclone-autologous-follicle-cell-therapy/",
    "https://clinicaltrials.gov/study/NCT01286649",
    "https://www.accessnewswire.com/newsroom/en/biotechnology/replicel-terminates-license-agreement-with-shiseido-678894",
    "https://www.stockwatch.com/News/Item/Z-C!RP-3652041/C/RP",
    "https://www.dnovobio.com/",
    "https://clinicaltrials.gov/study/NCT03491267?tab=results",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12277064/",
    "https://pubmed.ncbi.nlm.nih.gov/39970235/",
    "https://clinmedjournals.org/articles/ijdrt/journal-of-dermatology-research-and-therapy-ijdrt-11-131.php",
    "https://pubmed.ncbi.nlm.nih.gov/42698274/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC11709086/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12266755/",
    "https://clinicaltrials.gov/study/NCT07984119",
    "https://recorderonline.marketminute.com/article/bizwire-2026-12-7-rubedo-life-sciences-doses-first-patient-in-phase-2a-pattern-hair-loss-study-following-confirmatory-human-ex-vivo-results",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12960685/",
    "https://pubmed.ncbi.nlm.nih.gov/37118377/",
    "https://www.mdpi.com/1420-3049/29/4/798",
    "https://pubmed.ncbi.nlm.nih.gov/40570815/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC6925069/",
    "https://pubmed.ncbi.nlm.nih.gov/41001936/",
    "https://clinicaltrials.gov/study/NCT07327359",
    "https://pubmed.ncbi.nlm.nih.gov/42969371/",
    "https://pmc.ncbi.nlm.nih.gov/articles/PMC12913381/",
    "https://pubmed.ncbi.nlm.nih.gov/42903992/",
  ].forEach((url) => assert.ok(citedUrls.has(url), url));
});

test("regeneration numbers match the opened studies", () => {
  [
    "171.3±33.5",
    "1,450 spheres",
    "one-thirteenth",
    "5% GelMA",
    "92.95%",
    "100–150 spheroids",
    "2.6 hairs (SD 5.89)",
    "67.0%",
    "41.78%",
    "75.16%",
    "57,181",
  ].forEach((fragment) => assert.ok(regenBlock.includes(fragment), fragment));
});

test("claims corrected against their sources stay corrected", () => {
  const card = (meta) => {
    const matches = regenCards.filter((item) => item.meta.startsWith(meta));
    assert.equal(matches.length, 1, meta);
    return matches[0];
  };

  // People have been dosed, and the larger S-DSC trial fell short of its planned rate.
  const therapy = card("Cell-therapy scorecard");
  assert.match(therapy.body, /30\.0% at the main endpoint, short of the 50% the trial had planned/);
  assert.match(therapy.body, /peaked at 37\.1% at 15 months and fell to 24\.3% at 18/);
  assert.match(therapy.body, /None of these reports shows new follicles forming/);
  assert.doesNotMatch(regenBlock, /not dosed|programs, not results/);

  // "50–100 follicles from one" is the founder's interview claim wherever it appears.
  for (const [file, text] of Object.entries({ js, dataTs, organtechText })) {
    const mentions = text.match(/[^."]*50[-–]100[^."]*/g) ?? [];
    assert.ok(mentions.length > 0, file);
    for (const mention of mentions) assert.match(mention, /interview/, `${file}: ${mention}`);
  }

  assert.match(card("Senescence").body, /open-label study aims to enroll eight men/);
  assert.match(card("Senescence").body, /combines RLS-1496 cream with microneedling/);
  assert.match(card("Senescence").body, /no posted hair-loss results/);
  assert.match(card("Rejuvenation levers").body, /neither is human data/);
  assert.doesNotMatch(
    regenBlock,
    /JCASTF|opened this session|lone human rapamycin|The best cell-resolved/,
  );
});

test("honest framing stays pinned", () => {
  [
    "maturation into fully developed hair follicles remains to be achieved",
    "no confirmed first-in-human date",
    "limited and fragmented",
  ].forEach((fragment) => assert.ok(regenBlock.includes(fragment), fragment));
  assert.match(regenPanel, REVIEW_LINE);
});

test("pipeline and transplant corrections land", () => {
  assert.ok(js.includes("Preclinical; preparing for clinical research"));
  assert.ok(!js.includes("First-in-human aimed late 2026"));
  assert.ok(!js.includes("First-in-human aimed around late 2026"));
  assert.ok(js.includes("OrganTech pipeline page"));
  assert.ok(baldBlock.includes("relocation is not restoration"));
});

test("existing fixtures are untouched", () => {
  assert.ok(readme.includes("Regenerate tab"));
  assert.ok(readme.includes("Bald scalps"));
  assert.ok(js.includes('"Bald means the follicles are gone."'));
  assert.ok(js.includes("./data/vdphl01.json"));
  assert.ok(js.includes("const hairCompareTrials"));
  assert.ok(js.includes("no primary source URL is attached to this record."));
  assert.ok(js.includes("4,000-6,500 grafts"));
  assert.ok(js.includes("82.7% at 7–12 months and 39.6% at 49–72 months"));
});
