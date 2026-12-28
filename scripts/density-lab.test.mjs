import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  NORWOOD_STAGES,
  ROI_CM2,
  YOUNG_DENSITY,
  computeDensityModel,
} from "../src/lib/density-model.mjs";

const root = process.cwd();

test("NORWOOD_STAGES covers all 7 stages with valid density conservation and Stage I <= 100%", () => {
  assert.equal(NORWOOD_STAGES.length, 7);
  assert.deepEqual(
    NORWOOD_STAGES.map((s) => s.stage),
    [1, 2, 3, 4, 5, 6, 7],
  );
  assert.equal(YOUNG_DENSITY, 220);
  assert.equal(ROI_CM2, 100);

  const stage1 = NORWOOD_STAGES[0];
  assert.equal(stage1.label, "I");
  assert.ok(stage1.visible + stage1.dormant <= 1, "Stage I visible + dormant must not exceed 100%");

  for (const s of NORWOOD_STAGES) {
    assert.ok(s.visible >= 0 && s.visible <= 1, `stage ${s.stage} visible in [0,1]`);
    assert.ok(s.dormant >= 0 && s.dormant <= 1, `stage ${s.stage} dormant in [0,1]`);
    assert.ok(
      s.visible + s.dormant <= 1 + 1e-12,
      `stage ${s.stage} visible + dormant must be <= 1`,
    );

    const maxRescue = computeDensityModel({
      stage: s.stage,
      rescueNowShare: 1,
      pipelineRescueShare: 1,
    });
    assert.equal(maxRescue.original, 220);
    assert.equal(maxRescue.visible + maxRescue.dormant + maxRescue.gone, maxRescue.original);
    assert.ok(
      maxRescue.rescueNow <= maxRescue.original,
      `stage ${s.stage} rescueNow (${maxRescue.rescueNow}) must never exceed youth (${maxRescue.original})`,
    );
    assert.ok(maxRescue.rescuePipeline <= maxRescue.original);
  }
});

test("computeDensityModel clamps slider bounds and produces valid sensitivity spans", () => {
  const low = computeDensityModel({
    stage: 5,
    rescueNowShare: -0.5,
    pipelineRescueShare: Number.NaN,
    multiplyFactor: 0.2,
    inventFactor: 0.5,
  });
  assert.equal(low.rescueNow, low.visible);
  assert.equal(low.rescuePipeline, low.visible);
  assert.equal(low.multiply, low.visible + low.dormant);
  assert.equal(low.invent, low.original);
  assert.equal(low.massInvent, 100);

  const high = computeDensityModel({
    stage: 5,
    rescueNowShare: 2.5,
    pipelineRescueShare: 5,
    multiplyFactor: 9,
    inventFactor: 9,
  });
  assert.equal(high.rescueNow, high.visible + high.dormant);
  assert.equal(high.rescuePipeline, high.visible + high.dormant);
  assert.equal(high.multiply, Math.round((high.visible + high.dormant) * 2));
  assert.equal(high.invent, Math.round(high.original * 1.5));
  assert.equal(high.massInvent, 150);

  assert.deepEqual(low.rescueRange, [low.visible, low.visible + low.dormant]);
  assert.deepEqual(low.multiplyRange, [
    low.visible + low.dormant,
    Math.round((low.visible + low.dormant) * 2),
  ]);
  assert.deepEqual(low.inventRange, [220, 330]);
});

test("DensityLab component preserves 'and 220–330' spacing and imports density-model.mjs", () => {
  const tsx = readFileSync(join(root, "src/components/density-lab.tsx"), "utf8");
  assert.match(tsx, /from "@\/lib\/density-model\.mjs"/);
  assert.match(tsx, /and(?:\{" "\}\s*|\s+)\{model\.inventRange\[0\]\}–\{model\.inventRange\[1\]\}/);
  assert.equal(/and\{model\.inventRange/.test(tsx), false);
});
