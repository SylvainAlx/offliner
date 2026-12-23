import type { Colony } from "./colony";
import {
  FEAST_DURATION_MS,
  FEAST_MEAL_HOURS,
  FEAST_METAL_BONUS,
  FOOD_PER_INHABITANT_PER_HOUR,
} from "../utils/constants";

/**
 * The feast: a planet spends several hours of its inhabitants' meals at once,
 * and its mines work harder for a day. One at a time per planet. All that is
 * saved is when it ends (Colony.feastEndsAt).
 */

/** Why a feast cannot be given right now. */
export type FeastBlocker = "feasting" | "noInhabitants" | "depot" | "food" | null;

export interface FeastPlan {
  /** Food paid at once by the planet. */
  cost: number;
  /** Metal per hour the feast adds, at the planet's current pace. */
  metalPerHour: number;
  blocker: FeastBlocker;
}

/** What the metal produced is multiplied by. */
export function getFeastFactor(isFeasting: boolean): number {
  return isFeasting ? 1 + FEAST_METAL_BONUS : 1;
}

export function getFeastCost(population: number): number {
  return Math.ceil(Math.floor(population) * FOOD_PER_INHABITANT_PER_HOUR * FEAST_MEAL_HOURS);
}

export function planFeast(colony: Colony): FeastPlan {
  const economy = colony.economy;
  const cost = getFeastCost(colony.population);
  let blocker: FeastBlocker = null;
  if (colony.feastEndsAt !== null) blocker = "feasting";
  else if (cost <= 0) blocker = "noInhabitants";
  else if (Math.floor(colony.resources.food) < cost) {
    // Waiting is no use when the depot cannot hold that much.
    blocker = cost > economy.storageCapacity.food ? "depot" : "food";
  }
  return {
    cost,
    metalPerHour: (economy.metalPerHour / economy.feastFactor) * FEAST_METAL_BONUS,
    blocker,
  };
}

/** Pays for a feast and starts it. Returns false when it cannot be given. */
export function giveFeast(colony: Colony, now: number): boolean {
  const plan = planFeast(colony);
  if (plan.blocker !== null) return false;
  colony.resources.food -= plan.cost;
  colony.feastEndsAt = now + FEAST_DURATION_MS;
  return true;
}
