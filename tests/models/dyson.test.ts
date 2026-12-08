import { describe, expect, it } from "vitest";
import { Colony } from "../../src/models/colony";
import {
  DYSON_TOTAL_COST,
  getDysonCost,
  getDysonProgress,
  getDysonStageCost,
} from "../../src/models/dyson";
import { Planet } from "../../src/models/planet";
import { getEmpireValue } from "../../src/models/score";
import { User } from "../../src/models/user";
import { generateDysonSprite } from "../../src/utils/dysonSprite";

const T0 = new Date("2026-12-01T10:00:00Z").getTime();

/** A player whose spaceport opens the site, with plenty of metal. */
function builder(metal = 100_000): User {
  const user = new User("Joueur", T0);
  user.homeColony.planet.levels.spaceport = 5;
  user.homeColony.planet.levels.reactor = 5;
  user.homeColony.resources.metal = metal;
  return user;
}

function addColony(user: User, systemPlanetId: string): Colony {
  const planet = new Planet("Lointaine", "far");
  planet.levels.reactor = 5;
  const colony = new Colony({ foundedAt: T0, systemPlanetId, planet });
  user.addColony(colony);
  return colony;
}

describe("Dyson sphere stages", () => {
  it("costs 20 000 metal, then half as much again for each stage", () => {
    expect(getDysonStageCost(1)).toBe(20_000);
    expect(getDysonStageCost(2)).toBe(30_000);
    expect(getDysonStageCost(3)).toBe(45_000);
    expect(DYSON_TOTAL_COST).toBe(2_266_602);
  });

  it("follows from the metal given, up to the complete sphere", () => {
    expect(getDysonProgress(0)).toMatchObject({ stage: 0, stageMetal: 0, stageCost: 20_000 });
    expect(getDysonProgress(19_999).stage).toBe(0);
    expect(getDysonProgress(60_000)).toMatchObject({ stage: 2, stageMetal: 10_000, stageCost: 45_000 });
    expect(getDysonProgress(getDysonCost(9)).stage).toBe(9);
    expect(getDysonProgress(DYSON_TOTAL_COST + 5)).toEqual({
      stage: 10,
      stageMetal: 0,
      stageCost: 0,
      remaining: 0,
    });
  });
});

describe("giving metal to the sphere", () => {
  it("needs a level 5 spaceport, and stays open once started", () => {
    const user = builder();
    user.homeColony.planet.levels.spaceport = 4;
    expect(user.isDysonOpen).toBe(false);
    expect(user.contributeToDyson(1000)).toBe(0);

    user.homeColony.planet.levels.spaceport = 5;
    expect(user.contributeToDyson(1000)).toBe(1000);
    user.homeColony.planet.levels.spaceport = 0;
    expect(user.isDysonOpen).toBe(true);
  });

  it("takes the metal of the planet, never more than it has or than is needed", () => {
    const user = builder(5000);
    expect(user.contributeToDyson(5001)).toBe(0);
    expect(user.contributeToDyson(0)).toBe(0);
    expect(user.contributeToDyson(10.5)).toBe(0);
    expect(user.contributeToDyson(5000)).toBe(5000);
    expect(user.homeColony.resources.metal).toBe(0);
    expect(user.dysonMetal).toBe(5000);

    user.dysonMetal = DYSON_TOTAL_COST - 10;
    user.homeColony.resources.metal = 100;
    expect(user.contributeToDyson(11)).toBe(0);
    expect(user.contributeToDyson(10)).toBe(10);
    expect(user.dyson.stage).toBe(10);
  });

  it("boosts the energy of the planets of the starting system only", () => {
    const user = builder();
    const neighbor = addColony(user, "orbit-5");
    const far = addColony(user, "n1-orbit-0");
    expect(user.isInHomeSystem(far)).toBe(false);
    const before = user.homeColony.economy.energyProduced;
    const farBefore = far.economy.energyProduced;

    user.contributeToDyson(50_000);

    expect(user.dyson.stage).toBe(2);
    expect(user.homeColony.economy.energyProduced).toBeCloseTo(before * 1.2);
    expect(neighbor.energyBoost).toBeCloseTo(1.2);
    expect(far.economy.energyProduced).toBeCloseTo(farBefore);
    // A copy, as the store makes before every change, keeps the bonus.
    expect(user.clone().homeColony.energyBoost).toBeCloseTo(1.2);
  });

  it("is saved, restored with its bonus and counted in the score", () => {
    const user = builder();
    const value = getEmpireValue(user);
    user.contributeToDyson(20_000);
    expect(getEmpireValue(user)).toBe(value + 20_000);

    const restored = new User();
    restored.loadFromSnapshot(JSON.parse(JSON.stringify(user)));
    expect(restored.dysonMetal).toBe(20_000);
    expect(restored.homeColony.energyBoost).toBeCloseTo(1.1);

    const older = JSON.parse(JSON.stringify(user));
    delete older.dysonMetal;
    const fromOlder = new User();
    fromOlder.loadFromSnapshot(older);
    expect(fromOlder.dysonMetal).toBe(0);
    expect(fromOlder.homeColony.energyBoost).toBe(1);
  });
});

describe("Dyson sphere drawing", () => {
  it("grows with the stages and has no building site once complete", () => {
    const pixels = (stage: number) =>
      generateDysonSprite(stage).runs.reduce((count, run) => count + run.width, 0);
    expect(pixels(0)).toBe(0);
    for (let stage = 1; stage <= 10; stage += 1) {
      expect(pixels(stage)).toBeGreaterThan(pixels(stage - 1));
    }
    expect(generateDysonSprite(0).site).not.toBeNull();
    expect(generateDysonSprite(10).site).toBeNull();
  });
});
