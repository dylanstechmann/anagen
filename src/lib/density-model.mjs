/** @typedef {1 | 2 | 3 | 4 | 5 | 6 | 7} NorwoodStageNumber */

/**
 * @typedef {{
 *   stage: NorwoodStageNumber,
 *   label: string,
 *   title: string,
 *   visible: number,
 *   dormant: number,
 * }} NorwoodStage
 */

/**
 * @typedef {{
 *   stage?: NorwoodStageNumber,
 *   rescueNowShare?: number,
 *   pipelineRescueShare?: number,
 *   multiplyFactor?: number,
 *   inventFactor?: number,
 * }} DensityModelInput
 */

/**
 * @typedef {{
 *   row: NorwoodStage,
 *   original: number,
 *   visible: number,
 *   dormant: number,
 *   gone: number,
 *   rescueNow: number,
 *   rescuePipeline: number,
 *   multiply: number,
 *   invent: number,
 *   massInvent: number,
 *   rescueRange: readonly [number, number],
 *   multiplyRange: readonly [number, number],
 *   inventRange: readonly [number, number],
 * }} DensityModelResult
 */

export const YOUNG_DENSITY = 220;
export const ROI_CM2 = 100;

/** @type {readonly NorwoodStage[]} */
export const NORWOOD_STAGES = [
  { stage: 1, label: "I", title: "No recession", visible: 0.98, dormant: 0.02 },
  { stage: 2, label: "II", title: "Temporal recession", visible: 0.88, dormant: 0.08 },
  { stage: 3, label: "III", title: "Deep temples", visible: 0.7, dormant: 0.18 },
  { stage: 4, label: "IV", title: "Vertex opens", visible: 0.48, dormant: 0.28 },
  { stage: 5, label: "V", title: "Bridge thinning", visible: 0.32, dormant: 0.3 },
  { stage: 6, label: "VI", title: "Crown–frontal merge", visible: 0.16, dormant: 0.28 },
  { stage: 7, label: "VII", title: "Horseshoe", visible: 0.06, dormant: 0.18 },
];

/**
 * Clamp a number into [min, max].
 * @param {number} value
 * @param {number} min
 * @param {number} max
 * @returns {number}
 */
function clamp(value, min, max) {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

/**
 * Compute teaching density scenario metrics for a Norwood stage and slider inputs.
 * @param {DensityModelInput} [input]
 * @returns {DensityModelResult}
 */
export function computeDensityModel({
  stage = 5,
  rescueNowShare = 0.38,
  pipelineRescueShare = 0.62,
  multiplyFactor = 1.8,
  inventFactor = 1.35,
} = {}) {
  const row = NORWOOD_STAGES.find((n) => n.stage === stage) ?? NORWOOD_STAGES[4];
  const safeRescueNow = clamp(rescueNowShare, 0, 1);
  const safePipelineRescue = clamp(pipelineRescueShare, 0, 1);
  const safeMultiply = clamp(multiplyFactor, 1, 2);
  const safeInvent = clamp(inventFactor, 1, 1.5);

  const original = YOUNG_DENSITY;
  const visible = Math.round(original * row.visible);
  const dormant = Math.round(original * row.dormant);
  const gone = Math.max(0, original - visible - dormant);
  const rescueNow = Math.round(visible + dormant * safeRescueNow);
  const rescuePipeline = Math.round(visible + dormant * safePipelineRescue);
  const multiply = Math.round((visible + dormant) * safeMultiply);
  const invent = Math.round(original * safeInvent);

  return {
    row,
    original,
    visible,
    dormant,
    gone,
    rescueNow,
    rescuePipeline,
    multiply,
    invent,
    massInvent: Math.round((invent / original) * 100),
    rescueRange: [visible, visible + dormant],
    multiplyRange: [visible + dormant, Math.round((visible + dormant) * 2)],
    inventRange: [original, Math.round(original * 1.5)],
  };
}

/** @typedef {"throughput" | "take" | "patterning" | "maturation" | "cycling"} ParityTermKey */

/**
 * @typedef {{
 *   key: ParityTermKey,
 *   label: string,
 *   shortLabel: string,
 *   description: string,
 *   defaultMode: number,
 *   defaultHalfWidth: number,
 * }} ParityTermDefinition
 */

/**
 * @typedef {number | {
 *   mode?: number,
 *   value?: number,
 *   low?: number,
 *   high?: number,
 *   halfWidth?: number,
 * }} ParityTermInput
 */

/**
 * @typedef {{ low: number, mode: number, high: number }} NormalizedParityTerm
 */

/**
 * @typedef {Record<ParityTermKey, NormalizedParityTerm>} NormalizedParityTerms
 */

/**
 * @typedef {Partial<Record<ParityTermKey, ParityTermInput>>} ParityTermsInput
 */

/**
 * @typedef {{
 *   terms?: ParityTermsInput,
 *   halfWidth?: number,
 *   referenceDensity?: number,
 * }} NeogenesisParityInput
 */

/**
 * @typedef {{
 *   terms: NormalizedParityTerms,
 *   pointEstimate: number,
 *   effectiveDensity: number,
 *   referenceDensity: number,
 *   dominantBottlenecks: readonly ParityTermKey[],
 * }} NeogenesisParityResult
 */

/**
 * @typedef {{
 *   terms?: ParityTermsInput,
 *   halfWidth?: number,
 *   seed?: number,
 *   draws?: number,
 *   referenceDensity?: number,
 * }} NeogenesisParitySweepInput
 */

/**
 * @typedef {{
 *   key: ParityTermKey,
 *   label: string,
 *   shortLabel: string,
 *   low: number,
 *   mode: number,
 *   high: number,
 *   pointGainToOne: number,
 *   oneAtATimeSpan: number,
 *   correlation: number,
 *   varianceShare: number,
 *   isPointBottleneck: boolean,
 * }} ParityTermSensitivity
 */

/**
 * @typedef {{
 *   seed: number,
 *   draws: number,
 *   terms: NormalizedParityTerms,
 *   pointEstimate: number,
 *   effectiveDensity: number,
 *   referenceDensity: number,
 *   p10: number,
 *   p50: number,
 *   p90: number,
 *   mean: number,
 *   min: number,
 *   max: number,
 *   effectiveDensityEnvelope: { p10: number, p50: number, p90: number },
 *   dominantBottlenecks: readonly ParityTermKey[],
 *   dominantUncertaintyDrivers: readonly ParityTermKey[],
 *   sensitivity: readonly ParityTermSensitivity[],
 * }} NeogenesisParitySweepResult
 */

/** @type {readonly ParityTermKey[]} */
export const PARITY_TERM_KEYS = [
  "throughput",
  "take",
  "patterning",
  "maturation",
  "cycling",
];

/** @type {readonly ParityTermDefinition[]} */
export const PARITY_TERMS = [
  {
    key: "throughput",
    label: "Manufacturing throughput",
    shortLabel: "Throughput",
    description: "Share of target follicle-germ yield produced reliably per batch.",
    defaultMode: 0.65,
    defaultHalfWidth: 0.15,
  },
  {
    key: "take",
    label: "Engraftment take",
    shortLabel: "Take",
    description: "Share of grafted constructs surviving placement in scalp tissue.",
    defaultMode: 0.45,
    defaultHalfWidth: 0.15,
  },
  {
    key: "patterning",
    label: "Spatial patterning",
    shortLabel: "Patterning",
    description: "Share achieving outward growth angle, spacing, and natural geometry.",
    defaultMode: 0.4,
    defaultHalfWidth: 0.15,
  },
  {
    key: "maturation",
    label: "Follicle maturation",
    shortLabel: "Maturation",
    description: "Share maturing past early peg structures into full terminal follicles.",
    defaultMode: 0.3,
    defaultHalfWidth: 0.15,
  },
  {
    key: "cycling",
    label: "Repeated cycling",
    shortLabel: "Cycling",
    description: "Share completing repeated anagen–catagen–telogen growth cycles.",
    defaultMode: 0.25,
    defaultHalfWidth: 0.15,
  },
];

/** @type {Readonly<Record<ParityTermKey, number>>} */
export const DEFAULT_PARITY_TERMS = Object.freeze({
  throughput: 0.65,
  take: 0.45,
  patterning: 0.4,
  maturation: 0.3,
  cycling: 0.25,
});

export const DEFAULT_PARITY_SEED = 20270102;
export const DEFAULT_PARITY_DRAWS = 10000;
export const DEFAULT_PARITY_HALF_WIDTH = 0.15;

const MAX_PARITY_DRAWS = 200000;

/**
 * Deterministic 32-bit PRNG (Mulberry32) yielding floats in [0, 1).
 * @param {number} seed
 * @returns {() => number}
 */
export function createMulberry32(seed) {
  let state = (Number.isFinite(seed) ? Math.trunc(seed) : 0) >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Inverse-CDF triangular draw strictly bounded inside [low, high] ⊆ [0, 1].
 * @param {number} u Uniform draw in [0, 1)
 * @param {number} low Lower bound in [0, 1]
 * @param {number} mode Peak in [low, high]
 * @param {number} high Upper bound in [0, 1]
 * @returns {number}
 */
export function sampleTriangular(u, low, mode, high) {
  const safeU = clamp(u, 0, 1);
  const safeMode = clamp(mode, 0, 1);
  const safeLow = Math.min(clamp(low, 0, 1), safeMode, clamp(high, 0, 1));
  const safeHigh = Math.max(clamp(low, 0, 1), safeMode, clamp(high, 0, 1));
  const span = safeHigh - safeLow;
  if (span <= 0) return safeLow;
  const split = (safeMode - safeLow) / span;
  const draw =
    safeU < split
      ? safeLow + Math.sqrt(safeU * span * (safeMode - safeLow))
      : safeHigh - Math.sqrt((1 - safeU) * span * (safeHigh - safeMode));
  return clamp(draw, safeLow, safeHigh);
}

/**
 * Normalize one parity term input into bounded [low, mode, high] within [0, 1].
 * @param {ParityTermInput | undefined} spec
 * @param {ParityTermDefinition} def
 * @param {number | undefined} fallbackHalfWidth
 * @returns {NormalizedParityTerm}
 */
function normalizeParityTerm(spec, def, fallbackHalfWidth) {
  const defaultHw = clamp(
    fallbackHalfWidth !== undefined ? fallbackHalfWidth : def.defaultHalfWidth,
    0,
    1,
  );
  if (spec === undefined) {
    const mode = clamp(def.defaultMode, 0, 1);
    return {
      low: clamp(mode - defaultHw, 0, 1),
      mode,
      high: clamp(mode + defaultHw, 0, 1),
    };
  }
  if (typeof spec === "number") {
    const mode = clamp(spec, 0, 1);
    return {
      low: clamp(mode - defaultHw, 0, 1),
      mode,
      high: clamp(mode + defaultHw, 0, 1),
    };
  }
  const hw = clamp(spec.halfWidth !== undefined ? spec.halfWidth : defaultHw, 0, 1);
  let rawMode;
  if (spec.mode !== undefined) {
    rawMode = spec.mode;
  } else if (spec.value !== undefined) {
    rawMode = spec.value;
  } else if (spec.low !== undefined && spec.high !== undefined) {
    rawMode = (clamp(spec.low, 0, 1) + clamp(spec.high, 0, 1)) / 2;
  } else {
    rawMode = def.defaultMode;
  }
  const mode = clamp(rawMode, 0, 1);
  const rawLow = spec.low !== undefined ? clamp(spec.low, 0, 1) : clamp(mode - hw, 0, 1);
  const rawHigh = spec.high !== undefined ? clamp(spec.high, 0, 1) : clamp(mode + hw, 0, 1);
  return {
    low: Math.min(rawLow, mode, rawHigh),
    mode,
    high: Math.max(rawLow, mode, rawHigh),
  };
}

/**
 * Normalize all five neogenesis parity terms into [0, 1] bounds.
 * @param {ParityTermsInput} [terms]
 * @param {number} [halfWidth]
 * @returns {NormalizedParityTerms}
 */
function normalizeParityTerms(terms = {}, halfWidth) {
  return {
    throughput: normalizeParityTerm(terms.throughput, PARITY_TERMS[0], halfWidth),
    take: normalizeParityTerm(terms.take, PARITY_TERMS[1], halfWidth),
    patterning: normalizeParityTerm(terms.patterning, PARITY_TERMS[2], halfWidth),
    maturation: normalizeParityTerm(terms.maturation, PARITY_TERMS[3], halfWidth),
    cycling: normalizeParityTerm(terms.cycling, PARITY_TERMS[4], halfWidth),
  };
}

/**
 * Linearly interpolated quantile on a sorted Float64Array.
 * @param {Float64Array} sorted
 * @param {number} q
 * @returns {number}
 */
function quantileSorted(sorted, q) {
  const n = sorted.length;
  if (n === 0) return 0;
  if (n === 1) return sorted[0];
  const pos = clamp(q, 0, 1) * (n - 1);
  const lo = Math.floor(pos);
  const hi = Math.ceil(pos);
  if (lo === hi) return sorted[lo];
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo);
}

/**
 * Round an equivalent hair density readout to one decimal place.
 * @param {number} fraction
 * @param {number} referenceDensity
 * @returns {number}
 */
function roundDensity(fraction, referenceDensity) {
  return Math.round(fraction * referenceDensity * 10) / 10;
}

/**
 * Compute exact point-estimate 5-term neogenesis parity:
 * `throughput × take × patterning × maturation × cycling`.
 * Illustrative arithmetic model, not a clinical forecast.
 * @param {NeogenesisParityInput} [input]
 * @returns {NeogenesisParityResult}
 */
export function computeNeogenesisParity({
  terms = {},
  halfWidth = DEFAULT_PARITY_HALF_WIDTH,
  referenceDensity = YOUNG_DENSITY,
} = {}) {
  const safeRef = Number.isFinite(referenceDensity) && referenceDensity > 0
    ? referenceDensity
    : YOUNG_DENSITY;
  const normalized = normalizeParityTerms(terms, halfWidth);
  const pointEstimate = clamp(
    normalized.throughput.mode *
      normalized.take.mode *
      normalized.patterning.mode *
      normalized.maturation.mode *
      normalized.cycling.mode,
    0,
    1,
  );

  let minMode = Number.POSITIVE_INFINITY;
  for (const key of PARITY_TERM_KEYS) {
    if (normalized[key].mode < minMode) {
      minMode = normalized[key].mode;
    }
  }
  const dominantBottlenecks =
    minMode >= 1 - 1e-12
      ? []
      : PARITY_TERM_KEYS.filter((key) => Math.abs(normalized[key].mode - minMode) <= 1e-12);

  return {
    terms: normalized,
    pointEstimate,
    effectiveDensity: roundDensity(pointEstimate, safeRef),
    referenceDensity: safeRef,
    dominantBottlenecks,
  };
}

/**
 * Run a deterministic seeded Monte Carlo uncertainty & sensitivity sweep over the
 * 5-term neogenesis parity product (`throughput × take × patterning × maturation × cycling`).
 * Illustrative arithmetic model, not a clinical forecast.
 * @param {NeogenesisParitySweepInput} [input]
 * @returns {NeogenesisParitySweepResult}
 */
export function runNeogenesisParitySweep({
  terms = {},
  halfWidth = DEFAULT_PARITY_HALF_WIDTH,
  seed = DEFAULT_PARITY_SEED,
  draws = DEFAULT_PARITY_DRAWS,
  referenceDensity = YOUNG_DENSITY,
} = {}) {
  const base = computeNeogenesisParity({ terms, halfWidth, referenceDensity });
  const safeSeed = (Number.isFinite(seed) ? Math.trunc(seed) : DEFAULT_PARITY_SEED) >>> 0;
  const safeDraws = Math.max(
    1,
    Math.min(MAX_PARITY_DRAWS, Math.round(Number.isFinite(draws) ? draws : DEFAULT_PARITY_DRAWS)),
  );
  const rng = createMulberry32(safeSeed);

  const lows = new Float64Array(5);
  const modes = new Float64Array(5);
  const highs = new Float64Array(5);
  for (let i = 0; i < 5; i += 1) {
    const t = base.terms[PARITY_TERM_KEYS[i]];
    lows[i] = t.low;
    modes[i] = t.mode;
    highs[i] = t.high;
  }

  const samples = new Float64Array(safeDraws);
  const sumX = new Float64Array(5);
  const sumX2 = new Float64Array(5);
  const sumXP = new Float64Array(5);
  const drawX = new Float64Array(5);
  let sumP = 0;
  let sumP2 = 0;

  for (let d = 0; d < safeDraws; d += 1) {
    let prod = 1;
    for (let i = 0; i < 5; i += 1) {
      const x = sampleTriangular(rng(), lows[i], modes[i], highs[i]);
      drawX[i] = x;
      prod *= x;
    }
    const clampedProd = clamp(prod, 0, 1);
    samples[d] = clampedProd;
    sumP += clampedProd;
    sumP2 += clampedProd * clampedProd;
    for (let i = 0; i < 5; i += 1) {
      const x = drawX[i];
      sumX[i] += x;
      sumX2[i] += x * x;
      sumXP[i] += x * clampedProd;
    }
  }

  samples.sort();
  const p10 = clamp(quantileSorted(samples, 0.1), 0, 1);
  const p50 = clamp(quantileSorted(samples, 0.5), 0, 1);
  const p90 = clamp(quantileSorted(samples, 0.9), 0, 1);
  const mean = clamp(sumP / safeDraws, 0, 1);
  const min = clamp(samples[0], 0, 1);
  const max = clamp(samples[safeDraws - 1], 0, 1);

  const varP = Math.max(0, sumP2 / safeDraws - mean * mean);
  const correlations = new Float64Array(5);
  let totalR2 = 0;
  for (let i = 0; i < 5; i += 1) {
    const meanX = sumX[i] / safeDraws;
    const varX = Math.max(0, sumX2[i] / safeDraws - meanX * meanX);
    const covXP = sumXP[i] / safeDraws - meanX * mean;
    const denom = Math.sqrt(varX * varP);
    const corr = denom > 1e-15 ? clamp(covXP / denom, -1, 1) : 0;
    correlations[i] = corr;
    totalR2 += corr * corr;
  }

  const bottleneckSet = new Set(base.dominantBottlenecks);

  /** @type {ParityTermSensitivity[]} */
  const sensitivity = PARITY_TERMS.map((def, i) => {
    let otherProd = 1;
    for (let j = 0; j < 5; j += 1) {
      if (j !== i) otherProd *= modes[j];
    }
    const pointGainToOne = clamp(otherProd - base.pointEstimate, 0, 1);
    const oneAtATimeSpan = clamp((highs[i] - lows[i]) * otherProd, 0, 1);
    const corr = correlations[i];
    const varianceShare = totalR2 > 1e-15 ? (corr * corr) / totalR2 : 0;
    return {
      key: def.key,
      label: def.label,
      shortLabel: def.shortLabel,
      low: lows[i],
      mode: modes[i],
      high: highs[i],
      pointGainToOne,
      oneAtATimeSpan,
      correlation: corr,
      varianceShare,
      isPointBottleneck: bottleneckSet.has(def.key),
    };
  });

  const orderIndex = new Map(PARITY_TERM_KEYS.map((k, idx) => [k, idx]));
  sensitivity.sort((a, b) => {
    if (Math.abs(b.varianceShare - a.varianceShare) > 1e-9) {
      return b.varianceShare - a.varianceShare;
    }
    if (Math.abs(b.oneAtATimeSpan - a.oneAtATimeSpan) > 1e-9) {
      return b.oneAtATimeSpan - a.oneAtATimeSpan;
    }
    if (Math.abs(b.pointGainToOne - a.pointGainToOne) > 1e-9) {
      return b.pointGainToOne - a.pointGainToOne;
    }
    if (Math.abs(a.mode - b.mode) > 1e-9) {
      return a.mode - b.mode;
    }
    return (orderIndex.get(a.key) ?? 0) - (orderIndex.get(b.key) ?? 0);
  });

  const topShare = sensitivity[0]?.varianceShare ?? 0;
  const topSpan = sensitivity[0]?.oneAtATimeSpan ?? 0;
  /** @type {ParityTermKey[]} */
  let dominantUncertaintyDrivers;
  if (topShare > 1e-9) {
    dominantUncertaintyDrivers = sensitivity
      .filter((item) => Math.abs(item.varianceShare - topShare) <= 1e-6)
      .map((item) => item.key);
  } else if (topSpan > 1e-9) {
    dominantUncertaintyDrivers = sensitivity
      .filter((item) => Math.abs(item.oneAtATimeSpan - topSpan) <= 1e-6)
      .map((item) => item.key);
  } else {
    dominantUncertaintyDrivers = [...base.dominantBottlenecks];
  }

  return {
    seed: safeSeed,
    draws: safeDraws,
    terms: base.terms,
    pointEstimate: base.pointEstimate,
    effectiveDensity: base.effectiveDensity,
    referenceDensity: base.referenceDensity,
    p10,
    p50,
    p90,
    mean,
    min,
    max,
    effectiveDensityEnvelope: {
      p10: roundDensity(p10, base.referenceDensity),
      p50: roundDensity(p50, base.referenceDensity),
      p90: roundDensity(p90, base.referenceDensity),
    },
    dominantBottlenecks: base.dominantBottlenecks,
    dominantUncertaintyDrivers,
    sensitivity,
  };
}
