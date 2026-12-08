import {
  DYSON_BASE_COST,
  DYSON_COST_FACTOR,
  DYSON_ENERGY_PER_STAGE,
  DYSON_STAGES,
} from "../utils/constants";

/**
 * The Dyson sphere: a building site of the whole empire around the star of the
 * starting planet, paid in metal only. All that is saved is the metal given;
 * the stages follow from it.
 */

/** Metal of stage `stage` (1 to DYSON_STAGES). */
export function getDysonStageCost(stage: number): number {
  return Math.round(DYSON_BASE_COST * DYSON_COST_FACTOR ** (stage - 1));
}

/** Metal of the first `stages` stages, added up. */
export function getDysonCost(stages: number): number {
  let total = 0;
  for (let stage = 1; stage <= stages; stage += 1) total += getDysonStageCost(stage);
  return total;
}

export const DYSON_TOTAL_COST = getDysonCost(DYSON_STAGES);

export interface DysonProgress {
  /** Stages completed. */
  stage: number;
  /** Metal already given to the stage being built, and what it costs. */
  stageMetal: number;
  /** 0 once the sphere is complete. */
  stageCost: number;
  /** Metal still needed to complete the sphere. */
  remaining: number;
}

export function getDysonProgress(metal: number): DysonProgress {
  const given = Math.min(DYSON_TOTAL_COST, Math.max(0, metal));
  let stage = 0;
  let paid = 0;
  while (stage < DYSON_STAGES && given >= paid + getDysonStageCost(stage + 1)) {
    stage += 1;
    paid += getDysonStageCost(stage);
  }
  return {
    stage,
    stageMetal: given - paid,
    stageCost: stage < DYSON_STAGES ? getDysonStageCost(stage + 1) : 0,
    remaining: DYSON_TOTAL_COST - given,
  };
}

/** What the energy produced is multiplied by, with `stage` stages built. */
export function getDysonEnergyFactor(stage: number): number {
  return 1 + DYSON_ENERGY_PER_STAGE * stage;
}
