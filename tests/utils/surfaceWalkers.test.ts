import { describe, expect, it } from "vitest";
import { createLeader, createWeeklyNotable } from "../../src/models/notable";
import { getCompanionPalette } from "../../src/utils/companionSprite";
import { SCENE_WIDTH, SURFACE_SCENE_HEIGHT, getBuildingAnchor, surfaceY } from "../../src/utils/surfaceScene";
import {
  MAX_WALKERS,
  getSurfaceWalkers,
  getWalkerCount,
} from "../../src/utils/surfaceWalkers";
import { WALKER_HEIGHT, WALKER_WIDTH, generateWalkerSprite } from "../../src/utils/walkerSprite";

const colony = { id: "home", population: 1000, planetSeed: "seed" };

describe("surface walkers", () => {
  it("shows one walker for 25 inhabitants, from one to six", () => {
    expect(getWalkerCount(0)).toBe(0);
    expect(getWalkerCount(0.9)).toBe(0);
    expect(getWalkerCount(1)).toBe(1);
    expect(getWalkerCount(49)).toBe(1);
    expect(getWalkerCount(50)).toBe(2);
    expect(getWalkerCount(100000)).toBe(MAX_WALKERS);
  });

  it("puts the leader first, then the newest notables of the colony, then anyone", () => {
    const leader = createLeader("Velora", 5000, "home");
    const older = createWeeklyNotable("seed", 0, 1, "home");
    const newer = createWeeklyNotable("seed", 0, 2, "home");
    const elsewhere = createWeeklyNotable("seed", 0, 3, "other");

    const walkers = getSurfaceWalkers(colony, [older, elsewhere, newer, leader]);

    expect(walkers).toHaveLength(MAX_WALKERS);
    expect(walkers.slice(0, 3).map((walker) => walker.notable?.id)).toEqual([
      leader.id,
      newer.id,
      older.id,
    ]);
    expect(walkers.slice(3).every((walker) => walker.notable === null)).toBe(true);
    expect(new Set(walkers.map((walker) => walker.id)).size).toBe(MAX_WALKERS);
  });

  it("paces below the front buildings, inside the scene, without crossing beats", () => {
    const walkers = getSurfaceWalkers(colony, []);
    // The level label of a front building ends 8 pixels below its anchor.
    const front = getBuildingAnchor("farm");
    const labelDepth = front.y + 8 - surfaceY(front.x);

    for (const walker of walkers) {
      for (const point of [walker.from, walker.rest, walker.to]) {
        expect(point.x - WALKER_WIDTH / 2).toBeGreaterThanOrEqual(0);
        expect(point.x + WALKER_WIDTH / 2).toBeLessThanOrEqual(SCENE_WIDTH);
        expect(point.y).toBeLessThanOrEqual(SURFACE_SCENE_HEIGHT);
        expect(point.y - WALKER_HEIGHT - surfaceY(point.x)).toBeGreaterThanOrEqual(labelDepth - 1);
      }
    }
    const beats = [...walkers].sort((a, b) => a.from.x - b.from.x);
    beats.slice(1).forEach((beat, index) => {
      expect(beat.from.x).toBeGreaterThanOrEqual(beats[index].to.x);
    });
  });
});

describe("walker sprite", () => {
  it("is stable, small and in the colors of the portrait", () => {
    for (const seed of ["a", "b", "c", "d", "e", "f"]) {
      const runs = generateWalkerSprite(seed);
      expect(generateWalkerSprite(seed)).toEqual(runs);
      expect(runs.every((run) => run.x >= 0 && run.x + run.width <= WALKER_WIDTH)).toBe(true);
      expect(runs.every((run) => run.y >= 0 && run.y < WALKER_HEIGHT)).toBe(true);
      expect(runs.some((run) => run.color === getCompanionPalette(seed).body)).toBe(true);
    }
  });
});
