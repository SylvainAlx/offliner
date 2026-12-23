import type { Notable } from "../models/notable";
import { createRandom, hashSeed } from "./planetSprite";
import { surfaceY } from "./surfaceScene";

/**
 * The inhabitants walking in front of the buildings: how many, who they are
 * and where each one paces.
 */

export const INHABITANTS_PER_WALKER = 25;
export const MAX_WALKERS = 6;

/** Middle of each walker's beat; the first one walks in the middle. */
const BEAT_CENTERS = [68, 30, 106, 49, 87, 122];
/** How far a walker goes on each side of the middle of its beat. */
export const BEAT_HALF_WIDTH = 8;
/** Depth of the walkers' feet below the horizon: under the front buildings. */
export const WALKER_DEPTH = 63;

export interface Position {
  x: number;
  y: number;
}

export interface SurfaceWalker {
  id: string;
  /** Drives the walker's look (utils/walkerSprite). */
  seed: string;
  /** Set for a leader or a notable inhabitant; null for anyone else. */
  notable: Notable | null;
  /** The bottom center of the walker at both ends of its beat. */
  from: Position;
  to: Position;
  /** Where it stands when animations are turned off. */
  rest: Position;
  /** One crossing of the beat, and where in it the walker starts. */
  durationS: number;
  delayS: number;
}

/** One walker for 25 inhabitants: at least one on an inhabited planet. */
export function getWalkerCount(population: number): number {
  const inhabitants = Math.floor(population);
  if (inhabitants < 1) return 0;
  return Math.min(MAX_WALKERS, Math.max(1, Math.floor(inhabitants / INHABITANTS_PER_WALKER)));
}

function standAt(x: number, depth: number): Position {
  return { x, y: Math.round(surfaceY(x)) + depth };
}

/**
 * The walkers of a colony: its leader first, then its notable inhabitants from
 * the newest, then anonymous ones drawn from the planet's seed. They walk at
 * `depth` below the horizon: further down on the capital.
 */
export function getSurfaceWalkers(
  colony: { id: string; population: number; planetSeed: string },
  notables: readonly Notable[],
  depth = WALKER_DEPTH,
): SurfaceWalker[] {
  const residents = notables
    .filter((notable) => notable.colonyId === colony.id)
    .sort(
      (a, b) =>
        Number(b.role === "leader") - Number(a.role === "leader") || b.featuredAt - a.featuredAt,
    );

  return Array.from({ length: getWalkerCount(colony.population) }, (_, index) => {
    const notable = residents[index] ?? null;
    const seed = notable?.seed ?? `${colony.planetSeed}:walker-${index}`;
    const random = createRandom(hashSeed(`${seed}:beat`));
    const center = BEAT_CENTERS[index];
    const durationS = 5 + Math.round(random() * 3);
    return {
      id: notable?.id ?? seed,
      seed,
      notable,
      from: standAt(center - BEAT_HALF_WIDTH, depth),
      to: standAt(center + BEAT_HALF_WIDTH, depth),
      rest: standAt(center, depth),
      durationS,
      // Negative: already on its way, and not in step with the others.
      delayS: -Math.round(random() * durationS * 20) / 10,
    };
  });
}
