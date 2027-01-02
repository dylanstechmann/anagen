import assert from "node:assert/strict";
import { test } from "node:test";
import {
  HAIR_COMPARE_ITEMS,
  HAIR_COMPARE_PRESETS,
  TOOTH_COMPARE_ITEMS,
  TOOTH_COMPARE_PRESETS,
  findMatchingPreset,
  formatCompareStatus,
  resolveCompareSelection,
  safeHttpsUrl,
  swapSelection,
  validateCompareSearch,
} from "../src/lib/compare-data.ts";

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function assertValidCatalog(label, items, presets, expectedMinCount) {
  assert.ok(
    items.length >= expectedMinCount,
    `${label}: expected at least ${expectedMinCount} compare items, got ${items.length}`,
  );

  const seenIds = new Set();
  for (const item of items) {
    assert.ok(item.id.length > 0, `${label}: item missing id`);
    assert.equal(seenIds.has(item.id), false, `${label}: duplicate compare item id '${item.id}'`);
    seenIds.add(item.id);

    assert.ok(item.name.length > 0, `${label}:${item.id} missing name`);
    assert.ok(item.sponsor.length > 0, `${label}:${item.id} missing sponsor`);
    assert.ok(item.phase.length > 0, `${label}:${item.id} missing phase`);
    assert.ok(item.horizonLabel.length > 0, `${label}:${item.id} missing horizonLabel`);
    assert.ok(item.target.length > 0, `${label}:${item.id} missing target`);
    assert.ok(item.mechanism.length > 0, `${label}:${item.id} missing mechanism`);
    assert.ok(item.evidence.length > 0, `${label}:${item.id} missing evidence`);
    assert.ok(item.limits.length > 0, `${label}:${item.id} missing limits`);
    assert.ok(item.timeline.length > 0, `${label}:${item.id} missing timeline`);

    assert.match(
      item.review.date,
      ISO_DATE_RE,
      `${label}:${item.id} review date '${item.review.date}' must be YYYY-MM-DD`,
    );
    assert.ok(
      item.review.sources.length >= 1,
      `${label}:${item.id} must have at least one primary source`,
    );
    for (const source of item.review.sources) {
      assert.ok(source.label.trim().length > 0, `${label}:${item.id} source missing label`);
      assert.ok(
        safeHttpsUrl(source.url),
        `${label}:${item.id} source url '${source.url}' must be valid https://`,
      );
    }
    for (const trial of item.registryIds) {
      assert.ok(trial.study.trim().length > 0, `${label}:${item.id} registry study missing`);
      assert.ok(trial.id.trim().length > 0, `${label}:${item.id} registry id missing`);
      assert.ok(
        safeHttpsUrl(trial.url),
        `${label}:${item.id} registry url '${trial.url}' must be valid https://`,
      );
    }
    for (const milestone of item.milestones) {
      assert.ok(milestone.outcome.trim().length > 0, `${label}:${item.id} milestone outcome missing`);
      assert.match(
        milestone.sourceDate,
        ISO_DATE_RE,
        `${label}:${item.id} milestone sourceDate '${milestone.sourceDate}' must be YYYY-MM-DD`,
      );
    }
  }

  assert.ok(presets.length >= 1, `${label}: expected at least one preset`);
  const seenPresetIds = new Set();
  for (const preset of presets) {
    assert.ok(preset.id.length > 0, `${label}: preset missing id`);
    assert.equal(
      seenPresetIds.has(preset.id),
      false,
      `${label}: duplicate preset id '${preset.id}'`,
    );
    seenPresetIds.add(preset.id);
    assert.ok(preset.label.trim().length > 0, `${label}: preset '${preset.id}' missing label`);
    assert.ok(
      seenIds.has(preset.a),
      `${label}: preset '${preset.id}' references unknown item a='${preset.a}'`,
    );
    assert.ok(
      seenIds.has(preset.b),
      `${label}: preset '${preset.id}' references unknown item b='${preset.b}'`,
    );
    assert.notEqual(
      preset.a,
      preset.b,
      `${label}: preset '${preset.id}' must compare two distinct items`,
    );
  }
}

test("all Hair and Tooth compare items have valid review dates, primary sources, and metadata", () => {
  assertValidCatalog("hair", HAIR_COMPARE_ITEMS, HAIR_COMPARE_PRESETS, 25);
  assertValidCatalog("tooth", TOOTH_COMPARE_ITEMS, TOOTH_COMPARE_PRESETS, 10);

  const hairIds = new Set(HAIR_COMPARE_ITEMS.map((item) => item.id));
  for (const expectedId of [
    "clascoterone",
    "pp405",
    "vdphl01",
    "kx-826",
    "organtech",
    "hmi-115",
    "epi-001",
    "abs-201",
    "gt20029",
    "olx72021",
    "tdm-105795",
    "rls-1496",
    "oral-minoxidil",
    "dutasteride",
    "topical-finasteride",
    "topical-minoxidil",
    "oral-finasteride",
    "microneedling",
    "hair-transplant",
    "sdsc-cell-therapy",
    "amp-303",
    "et-02",
    "wihn",
    "ccca-wound-pilot",
    "ipsc-organoid",
  ]) {
    assert.ok(hairIds.has(expectedId), `expected Hair compare catalog to include '${expectedId}'`);
  }

  const toothIds = new Set(TOOTH_COMPARE_ITEMS.map((item) => item.id));
  for (const expectedId of [
    "trg035",
    "pdl-integrated-implant",
    "bioengineered-tooth-germ",
    "pdl-cell-sheets",
    "regroth",
    "periodontal-regeneration",
    "conventional-dental-implant",
    "tooth-autotransplantation",
    "orthodontic-retention",
    "ipsc-tooth-organoid",
  ]) {
    assert.ok(toothIds.has(expectedId), `expected Tooth compare catalog to include '${expectedId}'`);
  }

  assert.equal(
    findMatchingPreset(HAIR_COMPARE_PRESETS, "sdsc-cell-therapy", "epi-001")?.label,
    "EPI-001 vs S-DSC Cells",
  );
  assert.equal(
    findMatchingPreset(HAIR_COMPARE_PRESETS, "ccca-wound-pilot", "wihn")?.label,
    "Mouse Neogenesis vs CCCA Pilot",
  );
  assert.equal(
    findMatchingPreset(TOOTH_COMPARE_PRESETS, "orthodontic-retention", "pdl-integrated-implant")
      ?.label,
    "Ligament-integrated Implant vs Orthodontic Retention",
  );
});

test("findMatchingPreset is order-insensitive and returns null for unmatched or same-item pairs", () => {
  const firstHair = HAIR_COMPARE_PRESETS[0];
  assert.equal(findMatchingPreset(HAIR_COMPARE_PRESETS, firstHair.a, firstHair.b)?.id, firstHair.id);
  assert.equal(findMatchingPreset(HAIR_COMPARE_PRESETS, firstHair.b, firstHair.a)?.id, firstHair.id);
  assert.equal(findMatchingPreset(HAIR_COMPARE_PRESETS, firstHair.a, firstHair.a), null);
  assert.equal(findMatchingPreset(HAIR_COMPARE_PRESETS, "microneedling", "rls-1496"), null);
  assert.equal(findMatchingPreset(HAIR_COMPARE_PRESETS, "", "pp405"), null);

  const secondTooth = TOOTH_COMPARE_PRESETS[1];
  assert.equal(
    findMatchingPreset(TOOTH_COMPARE_PRESETS, secondTooth.b, secondTooth.a)?.id,
    secondTooth.id,
  );
});

test("resolveCompareSelection handles defaults, invalid IDs, single-sided params, and same-item guard", () => {
  // Default preset when params are omitted
  const hairDefault = resolveCompareSelection(HAIR_COMPARE_ITEMS, HAIR_COMPARE_PRESETS);
  assert.equal(hairDefault.a, HAIR_COMPARE_PRESETS[0].a);
  assert.equal(hairDefault.b, HAIR_COMPARE_PRESETS[0].b);
  assert.equal(hairDefault.isSameItem, false);
  assert.equal(hairDefault.activePreset?.id, HAIR_COMPARE_PRESETS[0].id);
  assert.equal(hairDefault.fellBackA, false);
  assert.equal(hairDefault.fellBackB, false);

  // Invalid IDs fall back gracefully to default preset
  const hairInvalid = resolveCompareSelection(
    HAIR_COMPARE_ITEMS,
    HAIR_COMPARE_PRESETS,
    "nonexistent-a",
    "nonexistent-b",
  );
  assert.equal(hairInvalid.a, HAIR_COMPARE_PRESETS[0].a);
  assert.equal(hairInvalid.b, HAIR_COMPARE_PRESETS[0].b);
  assert.equal(hairInvalid.isSameItem, false);
  assert.equal(hairInvalid.fellBackA, true);
  assert.equal(hairInvalid.fellBackB, true);

  // Single valid param matching defaultB picks a distinct fallback for B
  const onlyDefaultBAsA = resolveCompareSelection(
    HAIR_COMPARE_ITEMS,
    HAIR_COMPARE_PRESETS,
    HAIR_COMPARE_PRESETS[0].b,
    undefined,
  );
  assert.equal(onlyDefaultBAsA.a, HAIR_COMPARE_PRESETS[0].b);
  assert.notEqual(onlyDefaultBAsA.b, onlyDefaultBAsA.a);
  assert.equal(onlyDefaultBAsA.isSameItem, false);
  assert.equal(onlyDefaultBAsA.activePreset?.id, HAIR_COMPARE_PRESETS[0].id);

  // Single valid B with invalid A picks distinct fallback for A and flags fellBackA
  const validBInvalidA = resolveCompareSelection(
    TOOTH_COMPARE_ITEMS,
    TOOTH_COMPARE_PRESETS,
    "bogus-tooth",
    "trg035",
  );
  assert.equal(validBInvalidA.b, "trg035");
  assert.notEqual(validBInvalidA.a, "trg035");
  assert.equal(validBInvalidA.isSameItem, false);
  assert.equal(validBInvalidA.fellBackA, true);
  assert.equal(validBInvalidA.fellBackB, false);

  // Explicit same-item selection preserves both IDs and sets isSameItem = true
  const sameItem = resolveCompareSelection(
    HAIR_COMPARE_ITEMS,
    HAIR_COMPARE_PRESETS,
    "pp405",
    "pp405",
  );
  assert.equal(sameItem.a, "pp405");
  assert.equal(sameItem.b, "pp405");
  assert.equal(sameItem.itemA.id, "pp405");
  assert.equal(sameItem.itemB.id, "pp405");
  assert.equal(sameItem.isSameItem, true);
  assert.equal(sameItem.activePreset, null);
});

test("swapSelection swaps A and B cleanly without mutating the input", () => {
  const pair = { a: "clascoterone", b: "pp405" };
  const swapped = swapSelection(pair);
  assert.deepEqual(swapped, { a: "pp405", b: "clascoterone" });
  assert.deepEqual(pair, { a: "clascoterone", b: "pp405" });
  assert.deepEqual(swapSelection(swapped), pair);
});

test("validateCompareSearch keeps valid IDs and drops invalid or non-string query values", () => {
  assert.deepEqual(
    validateCompareSearch({ a: "vdphl01", b: "topical-minoxidil" }, HAIR_COMPARE_ITEMS),
    { a: "vdphl01", b: "topical-minoxidil" },
  );
  assert.deepEqual(
    validateCompareSearch({ a: "  pp405 ", b: "unknown-drug" }, HAIR_COMPARE_ITEMS),
    { a: "pp405" },
  );
  assert.deepEqual(
    validateCompareSearch({ a: 42, b: null }, TOOTH_COMPARE_ITEMS),
    {},
  );
  assert.deepEqual(
    validateCompareSearch({ a: "trg035", b: "trg035" }, TOOTH_COMPARE_ITEMS),
    { a: "trg035", b: "trg035" },
  );
});

test("safeHttpsUrl rejects non-https URLs and formatCompareStatus formats known statuses", () => {
  assert.equal(safeHttpsUrl("https://clinicaltrials.gov/study/NCT05910450"), "https://clinicaltrials.gov/study/NCT05910450");
  assert.equal(safeHttpsUrl("javascript:alert(1)"), null);
  assert.equal(safeHttpsUrl("http://example.com"), null);
  assert.equal(safeHttpsUrl(""), null);
  assert.equal(safeHttpsUrl(undefined), null);

  assert.equal(formatCompareStatus("results-reported"), "Results reported");
  assert.equal(formatCompareStatus("approved"), "Approved");
  assert.equal(formatCompareStatus("preclinical"), "Preclinical");
  assert.equal(formatCompareStatus(undefined), null);
});
