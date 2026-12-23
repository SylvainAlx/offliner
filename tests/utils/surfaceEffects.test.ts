import { describe, expect, it } from "vitest";
import { BUILDING_TYPES } from "../../src/models/buildings";
import { generateBuildingSprite, type BuildingPart } from "../../src/utils/buildingSprite";
import {
  RECENT_DEPARTURE_MS,
  getBuildingPace,
  getPadAnimation,
} from "../../src/utils/surfaceEffects";

describe("building pace", () => {
  it("slows down on any shortage and stops without anything to run on", () => {
    expect(getBuildingPace("farm", { staffFactor: 1, productionFactor: 1 })).toBe("full");
    expect(getBuildingPace("farm", { staffFactor: 1, productionFactor: 0.6 })).toBe("slow");
    expect(getBuildingPace("farm", { staffFactor: 1, productionFactor: 0 })).toBe("stopped");
  });

  it("only slows the reactor for lack of staff", () => {
    expect(getBuildingPace("reactor", { staffFactor: 1, productionFactor: 0.4 })).toBe("full");
    expect(getBuildingPace("reactor", { staffFactor: 0.5, productionFactor: 0.4 })).toBe("slow");
  });
});

describe("spaceport pad", () => {
  const now = 10 * RECENT_DEPARTURE_MS;
  const ship = (id: string, age = 0) => ({ id, departAt: now - age });

  it("shows a ship that just left take off, once", () => {
    expect(getPadAnimation(null, [ship("a")], now)).toBe("liftoff");
    expect(getPadAnimation([], [ship("a")], now)).toBe("liftoff");
    expect(getPadAnimation(["a"], [ship("a"), ship("b")], now)).toBe("liftoff");
    expect(getPadAnimation(["a"], [ship("a")], now)).toBeNull();
  });

  it("skips the takeoff of a ship gone for long", () => {
    expect(getPadAnimation(null, [ship("a", RECENT_DEPARTURE_MS + 1)], now)).toBeNull();
  });

  it("lands a ship once the pad had been seen empty and every ship is done", () => {
    expect(getPadAnimation(["a"], [], now)).toBe("landing");
    expect(getPadAnimation([], [], now)).toBeNull();
    expect(getPadAnimation(null, [], now)).toBeNull();
  });
});

describe("animated building sprites", () => {
  const parts = (type: Parameters<typeof generateBuildingSprite>[0], level: number) =>
    (generateBuildingSprite(type, level, "ice", { withGround: false, animated: true }).parts ?? [])
      .map((item) => item.part)
      .sort();

  it("draws apart what moves, according to the level", () => {
    const expected: Array<[Parameters<typeof parts>[0], number, BuildingPart[]]> = [
      ["metalMine", 1, ["glow"]],
      ["metalMine", 5, ["cart", "glow"]],
      ["reactor", 1, ["glow"]],
      ["reactor", 5, ["glow", "smoke", "smokeLate"]],
      ["laboratory", 1, ["glow"]],
      ["radar", 1, ["glow"]],
      ["spaceport", 1, ["rocket"]],
      ["palace", 1, ["glow"]],
      ["farm", 11, []],
    ];
    for (const [type, level, names] of expected) expect(parts(type, level)).toEqual(names);
  });

  it("takes the rocket off the still part of the spaceport", () => {
    const still = generateBuildingSprite("spaceport", 1, "ice", { withGround: false });
    const moving = generateBuildingSprite("spaceport", 1, "ice", { withGround: false, animated: true });
    const reds = (runs: typeof still.runs) => runs.filter((run) => run.color === "#ef4444").length;

    expect(still.parts).toBeUndefined();
    expect(reds(still.runs)).toBeGreaterThan(0);
    expect(reds(moving.runs)).toBe(0);
    expect(reds(moving.parts![0].runs)).toBe(reds(still.runs));
  });

  it("keeps every part inside the building's width", () => {
    for (const type of BUILDING_TYPES) {
      for (const level of [1, 6, 11]) {
        const sprite = generateBuildingSprite(type, level, "ice", { withGround: false, animated: true });
        for (const { runs } of sprite.parts ?? []) {
          expect(runs.every((run) => run.x >= 0 && run.x + run.width <= sprite.width)).toBe(true);
        }
      }
    }
  });
});
