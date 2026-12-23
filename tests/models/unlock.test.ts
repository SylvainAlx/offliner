import { describe, expect, it } from "vitest";
import {
  BUILDING_REQUIREMENTS,
  BUILDING_TYPES,
  emptyLevels,
  getRequirements,
  isBuildingLocked,
  type BuildingType,
} from "../../src/models/buildings";
import { Colony } from "../../src/models/colony";
import { User } from "../../src/models/user";

const open = (levels = emptyLevels()) =>
  BUILDING_TYPES.filter((type) => !isBuildingLocked(type, levels));

function richUser(): User {
  const user = new User("Joueur", 0);
  user.homeColony.resources.metal = 100_000;
  user.offlinium = 100_000;
  return user;
}

describe("progressive unlocking", () => {
  it("opens only the mine, the farm and the reactor at first", () => {
    expect(open()).toEqual(["metalMine", "farm", "reactor"]);
  });

  it("follows the tree, step by step", () => {
    const levels = emptyLevels();
    Object.assign(levels, { metalMine: 1 });
    expect(open(levels)).not.toContain("habitat");
    levels.farm = 1;
    expect(open(levels)).toContain("habitat");
    levels.habitat = 1;
    expect(open(levels)).toContain("depot");
    expect(open(levels)).not.toContain("laboratory");
    levels.habitat = 2;
    expect(open(levels)).toContain("laboratory");
    levels.laboratory = 1;
    expect(open(levels)).toContain("radar");
    expect(open(levels)).not.toContain("spaceport");
    levels.laboratory = 2;
    expect(open(levels)).toContain("spaceport");
    expect(open(levels)).not.toContain("palace");
    Object.assign(levels, { habitat: 6, depot: 5 });
    expect(open(levels)).toEqual([...BUILDING_TYPES]);
  });

  it("can reach every building from an empty planet, without a loop", () => {
    const levels = emptyLevels();
    const reached = new Set<BuildingType>();
    for (let pass = 0; pass < BUILDING_TYPES.length; pass += 1) {
      for (const type of open(levels)) {
        reached.add(type);
        const needed = Object.values(BUILDING_REQUIREMENTS)
          .map((requirement) => requirement[type] ?? 0);
        levels[type] = Math.max(1, ...needed);
      }
    }
    expect(reached.size).toBe(BUILDING_TYPES.length);
  });

  it("tells which prerequisites are met", () => {
    const levels = { ...emptyLevels(), metalMine: 3 };
    expect(getRequirements("habitat", levels)).toEqual([
      { type: "metalMine", level: 1, isMet: true },
      { type: "farm", level: 1, isMet: false },
    ]);
  });

  it("refuses to start a locked building, and takes nothing", () => {
    const user = richUser();
    expect(user.getConstructionBlocker("spaceport")).toBe("locked");
    expect(user.startConstruction("spaceport", 0)).toBe(false);
    expect(user.offlinium).toBe(100_000);
    expect(user.homeColony.planet.construction).toBeNull();
  });

  it("says locked rather than busy while another site is under way", () => {
    const user = richUser();
    user.startConstruction("farm", 0);
    expect(user.getConstructionBlocker("laboratory")).toBe("locked");
    expect(user.getConstructionBlocker("reactor")).toBe("busy");
  });

  it("lets a building already standing grow, as in an older game", () => {
    const user = richUser();
    user.homeColony.planet.levels.spaceport = 1;
    expect(user.getConstructionBlocker("spaceport")).toBeNull();
  });

  it("locks an unbuilt building again once a prerequisite is demolished", () => {
    const user = richUser();
    user.homeColony.planet.levels.habitat = 2;
    expect(user.getConstructionBlocker("laboratory")).toBeNull();
    user.demolishBuilding("habitat");
    expect(user.getConstructionBlocker("laboratory")).toBe("locked");
  });

  it("keeps a site under way when its prerequisite is demolished", () => {
    const user = richUser();
    user.homeColony.planet.levels.habitat = 2;
    expect(user.startConstruction("laboratory", 0)).toBe(true);
    user.demolishBuilding("habitat");
    expect(user.getConstructionBlocker("laboratory")).toBe("busy");
    expect(user.homeColony.planet.construction?.type).toBe("laboratory");
  });

  it("asks each planet for its own buildings", () => {
    const user = richUser();
    user.homeColony.planet.levels.laboratory = 2;
    const colony = new Colony({
      foundedAt: 0,
      systemPlanetId: "a",
      resources: { metal: 100_000, food: 0 },
    });
    user.addColony(colony);
    expect(user.getConstructionBlocker("spaceport")).toBeNull();
    expect(user.getConstructionBlocker("spaceport", colony)).toBe("locked");
  });
});
