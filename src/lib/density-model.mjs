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
