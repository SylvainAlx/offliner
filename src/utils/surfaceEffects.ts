import type { BuildingType } from "../models/buildings";
import type { Economy } from "../models/economy";

/** How the buildings of the surface view move, and when. */

export type BuildingPace = "full" | "slow" | "stopped";

/**
 * Only three paces: a pace following the exact factor would restart the
 * animations every second, as the population grows. The reactor only lacks
 * staff: it is the one that makes the energy.
 */
export function getBuildingPace(
  type: BuildingType,
  economy: Pick<Economy, "staffFactor" | "productionFactor">,
): BuildingPace {
  const factor = type === "reactor" ? economy.staffFactor : economy.productionFactor;
  if (factor <= 0) return "stopped";
  return factor < 1 ? "slow" : "full";
}

/** A ship that left longer ago than this is not seen taking off any more. */
export const RECENT_DEPARTURE_MS = 5 * 60 * 1000;

export type PadAnimation = "liftoff" | "landing";

/**
 * What the spaceport's pad has to show, from the ships away the last time it
 * was looked at (null: never) and the ships away now.
 */
export function getPadAnimation(
  previousIds: readonly string[] | null,
  away: ReadonlyArray<{ id: string; departAt: number }>,
  now: number,
): PadAnimation | null {
  if (away.length === 0) return previousIds?.length ? "landing" : null;
  const hasJustLeft = away.some(
    (ship) => !previousIds?.includes(ship.id) && now - ship.departAt <= RECENT_DEPARTURE_MS,
  );
  return hasJustLeft ? "liftoff" : null;
}
