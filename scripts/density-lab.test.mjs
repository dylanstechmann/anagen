import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";
import {
  DEFAULT_PARITY_DRAWS,
  DEFAULT_PARITY_SEED,
  NORWOOD_STAGES,
  PARITY_TERM_KEYS,
  PARITY_TERMS,
  ROI_CM2,
  YOUNG_DENSITY,
  computeDensityModel,
  computeNeogenesisParity,
  createMulberry32,
  runNeogenesisParitySweep,
  sampleTriangular,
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
  assert.match(tsx, /5-term neogenesis parity &amp; uncertainty envelope/);
  assert.match(tsx, /Illustrative arithmetic model, not a clinical forecast/);
});

test("computeNeogenesisParity computes exact 5-term product, bottleneck ties, and [0, 1] clamping", () => {
  assert.deepEqual(PARITY_TERM_KEYS, [
    "throughput",
    "take",
    "patterning",
    "maturation",
    "cycling",
  ]);
  assert.equal(PARITY_TERMS.length, 5);

  const baseline = computeNeogenesisParity();
  const expectedBaseline = 0.65 * 0.45 * 0.4 * 0.3 * 0.25;
  assert.ok(
    Math.abs(baseline.pointEstimate - expectedBaseline) < 1e-12,
    `expected ${expectedBaseline}, got ${baseline.pointEstimate}`,
  );
  assert.deepEqual(baseline.dominantBottlenecks, ["cycling"]);
  assert.equal(baseline.effectiveDensity, Math.round(expectedBaseline * YOUNG_DENSITY * 10) / 10);

  // Exact product with tied bottlenecks
  const tied = computeNeogenesisParity({
    terms: {
      throughput: 0.8,
      take: 0.5,
      patterning: 0.25,
      maturation: 0.6,
      cycling: 0.25,
    },
  });
  assert.ok(Math.abs(tied.pointEstimate - 0.8 * 0.5 * 0.25 * 0.6 * 0.25) < 1e-12);
  assert.deepEqual(tied.dominantBottlenecks, ["patterning", "cycling"]);

  // Boundary clamping: out-of-range, NaN, and inverted low/high bounds clamp strictly into [0, 1]
  const clamped = computeNeogenesisParity({
    terms: {
      throughput: 2.4,
      take: -0.5,
      patterning: Number.NaN,
      maturation: { low: 0.9, mode: 0.5, high: 0.2 },
      cycling: { low: -1, high: 3 },
    },
  });
  assert.equal(clamped.terms.throughput.mode, 1);
  assert.equal(clamped.terms.throughput.high, 1);
  assert.equal(clamped.terms.take.mode, 0);
  assert.equal(clamped.terms.take.low, 0);
  assert.equal(clamped.terms.patterning.mode, 0);
  assert.equal(clamped.terms.maturation.low, 0.2);
  assert.equal(clamped.terms.maturation.mode, 0.5);
  assert.equal(clamped.terms.maturation.high, 0.9);
  assert.equal(clamped.terms.cycling.low, 0);
  assert.equal(clamped.terms.cycling.mode, 0.5);
  assert.equal(clamped.terms.cycling.high, 1);
  assert.equal(clamped.pointEstimate, 0);
  assert.deepEqual(clamped.dominantBottlenecks, ["take", "patterning"]);

  // All 1.0 reaches full parity with no bottleneck
  const unity = computeNeogenesisParity({
    terms: { throughput: 1, take: 1, patterning: 1, maturation: 1, cycling: 1 },
  });
  assert.equal(unity.pointEstimate, 1);
  assert.equal(unity.effectiveDensity, YOUNG_DENSITY);
  assert.deepEqual(unity.dominantBottlenecks, []);
});

test("createMulberry32 and sampleTriangular are deterministic and stay strictly bounded", () => {
  const a = createMulberry32(123456);
  const b = createMulberry32(123456);
  for (let i = 0; i < 50; i += 1) {
    const va = a();
    const vb = b();
    assert.equal(va, vb);
    assert.ok(va >= 0 && va < 1);
  }
  const c = createMulberry32(654321);
  assert.notEqual(createMulberry32(123456)(), c());

  // Degenerate interval returns exact point
  assert.equal(sampleTriangular(0.37, 0.4, 0.4, 0.4), 0.4);
  // Bounded draws never escape [low, high] or [0, 1]
  for (const u of [-1, 0, 0.0001, 0.5, 0.9999, 1, 2]) {
    const v = sampleTriangular(u, 0.2, 0.35, 0.7);
    assert.ok(v >= 0.2 && v <= 0.7, `draw ${v} escaped [0.2, 0.7]`);
  }
});

test("runNeogenesisParitySweep is bit-for-bit reproducible, monotonic (P10 <= P50 <= P90), bounded, and fast", () => {
  const t0 = performance.now();
  const run1 = runNeogenesisParitySweep({ seed: DEFAULT_PARITY_SEED, draws: DEFAULT_PARITY_DRAWS });
  const elapsedMs = performance.now() - t0;
  const run2 = runNeogenesisParitySweep({ seed: DEFAULT_PARITY_SEED, draws: DEFAULT_PARITY_DRAWS });

  assert.deepEqual(run1, run2);
  assert.equal(run1.seed, DEFAULT_PARITY_SEED);
  assert.equal(run1.draws, 10000);
  assert.ok(elapsedMs < 250, `expected fast sweep (<250ms), took ${elapsedMs.toFixed(1)}ms`);

  // Envelope monotonicity and [0, 1] bounds
  assert.ok(run1.min >= 0 && run1.min <= run1.p10);
  assert.ok(run1.p10 <= run1.p50);
  assert.ok(run1.p50 <= run1.p90);
  assert.ok(run1.p90 <= run1.max && run1.max <= 1);
  assert.ok(run1.mean >= run1.min && run1.mean <= run1.max);
  assert.ok(run1.effectiveDensityEnvelope.p10 <= run1.effectiveDensityEnvelope.p50);
  assert.ok(run1.effectiveDensityEnvelope.p50 <= run1.effectiveDensityEnvelope.p90);

  // Different seed produces a different draw trajectory while keeping the same point estimate
  const altSeed = runNeogenesisParitySweep({ seed: 99, draws: 2000 });
  assert.equal(altSeed.pointEstimate, run1.pointEstimate);
  assert.notEqual(altSeed.p50, run1.p50);

  // Zero half-width collapses P10 === P50 === P90 === pointEstimate exactly
  const collapsed = runNeogenesisParitySweep({ halfWidth: 0, draws: 500 });
  assert.equal(collapsed.p10, collapsed.pointEstimate);
  assert.equal(collapsed.p50, collapsed.pointEstimate);
  assert.equal(collapsed.p90, collapsed.pointEstimate);
  assert.equal(collapsed.min, collapsed.pointEstimate);
  assert.equal(collapsed.max, collapsed.pointEstimate);
});

test("runNeogenesisParitySweep orders sensitivity accurately under equal and asymmetric uncertainty", () => {
  // Equal absolute half-width across distinct modes: lowest mode has highest relative variance -> #1 sensitivity
  const equalSpread = runNeogenesisParitySweep({
    terms: {
      throughput: 0.85,
      take: 0.7,
      patterning: 0.55,
      maturation: 0.4,
      cycling: 0.25,
    },
    halfWidth: 0.12,
    seed: 20270102,
    draws: 10000,
  });
  assert.deepEqual(equalSpread.dominantBottlenecks, ["cycling"]);
  assert.deepEqual(
    equalSpread.sensitivity.map((s) => s.key),
    ["cycling", "maturation", "patterning", "take", "throughput"],
  );
  // Variance shares are non-negative, monotonic descending, and sum to ~1
  const shareSum = equalSpread.sensitivity.reduce((acc, s) => acc + s.varianceShare, 0);
  assert.ok(Math.abs(shareSum - 1) < 1e-9, `varianceShare sum=${shareSum}`);
  for (let i = 1; i < equalSpread.sensitivity.length; i += 1) {
    assert.ok(
      equalSpread.sensitivity[i - 1].varianceShare >= equalSpread.sensitivity[i].varianceShare,
    );
  }

  // Asymmetric uncertainty: one term has wide bounds while others are tightly pinned -> wide term leads sensitivity
  const asymmetric = runNeogenesisParitySweep({
    terms: {
      throughput: { low: 0.79, mode: 0.8, high: 0.81 },
      take: { low: 0.15, mode: 0.5, high: 0.9 },
      patterning: { low: 0.59, mode: 0.6, high: 0.61 },
      maturation: { low: 0.49, mode: 0.5, high: 0.51 },
      cycling: { low: 0.34, mode: 0.35, high: 0.36 },
    },
    seed: 777,
    draws: 10000,
  });
  assert.deepEqual(asymmetric.dominantBottlenecks, ["cycling"]);
  assert.equal(asymmetric.sensitivity[0].key, "take");
  assert.deepEqual(asymmetric.dominantUncertaintyDrivers, ["take"]);
  assert.ok(asymmetric.sensitivity[0].varianceShare > 0.9);
});
