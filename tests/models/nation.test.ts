import { describe, expect, it } from "vitest";
import { emptyLevels, getBuildingCost, getConstructionMs } from "../../src/models/buildings";
import { Colony } from "../../src/models/colony";
import { DEFAULT_FLAG, type NationIdentity } from "../../src/models/nation";
import { getBuildingsValue } from "../../src/models/score";
import { User } from "../../src/models/user";
import { MAX_MOTTO_LENGTH } from "../../src/utils/constants";
import { HOUR } from "../helpers/time";

const T0 = 1_800_000_000_000;
const IDENTITY: NationIdentity = {
  name: "Velora",
  motto: "Loin des écrans",
  regime: "federation",
  flag: DEFAULT_FLAG,
};

/** Two planets ready for the palace. */
function newUser(): User {
  const user = new User("Joueur", T0);
  user.addColony(new Colony({ foundedAt: T0, systemPlanetId: "a" }));
  user.offlinium = 5000;
  for (const colony of user.colonies) {
    colony.planet.levels = { ...emptyLevels(), farm: 8, reactor: 8, habitat: 6, depot: 5 };
    colony.population = 100;
    colony.resources = { metal: 12_000, food: 9000 };
  }
  return user;
}

const reload = (user: User) => {
  const loaded = new User();
  loaded.loadFromSnapshot(JSON.parse(JSON.stringify(user)));
  return loaded;
};

describe("palace", () => {
  it("costs metal, food and Offlinium, and makes its planet the capital", () => {
    const user = newUser();
    expect(getBuildingCost("palace", 1)).toEqual({ metal: 10_000, food: 8000, offlinium: 1000 });
    expect(getConstructionMs("palace", 1)).toBe(11 * HOUR);
    expect(user.startConstruction("palace", T0)).toBe(true);
    expect(user.homeColony.resources).toEqual({ metal: 2000, food: 1000 });
    expect(user.offlinium).toBe(4000);
    expect(user.capital).toBeUndefined();
    user.advance(T0 + 11 * HOUR, 0);
    expect(user.capital?.id).toBe(user.homeColonyId);
  });

  it("gives its food back when cancelled or demolished", () => {
    const user = newUser();
    user.startConstruction("palace", T0);
    user.cancelConstruction();
    expect(user.homeColony.resources).toEqual({ metal: 12_000, food: 9000 });
    user.homeColony.planet.levels.palace = 1;
    user.demolishBuilding("palace");
    expect(user.homeColony.resources.food).toBe(17_000);
    expect(user.capital).toBeUndefined();
  });

  it("is refused without the food, whatever the rest", () => {
    const user = newUser();
    user.homeColony.resources.food = 7999;
    expect(user.getConstructionBlocker("palace")).toBe("resources");
  });

  it("has a single level, and stands on a single planet", () => {
    const user = newUser();
    const other = user.colonies[1];
    expect(user.getConstructionBlocker("palace", other)).toBeNull();
    // From the start of the works, not only once it stands.
    user.startConstruction("palace", T0);
    expect(user.getConstructionBlocker("palace", other)).toBe("elsewhere");
    user.advance(T0 + 11 * HOUR, 0);
    expect(user.getConstructionBlocker("palace")).toBe("maxLevel");
    expect(user.getConstructionBlocker("palace", other)).toBe("elsewhere");
    user.demolishBuilding("palace");
    expect(user.getConstructionBlocker("palace", other)).toBeNull();
  });

  it("changes nothing but the solar panels, and counts in the score", () => {
    const user = newUser();
    const before = user.homeColony.economy;
    user.homeColony.planet.levels.palace = 1;
    expect(user.homeColony.economy).toEqual({
      ...before,
      energyProduced: before.energyProduced + 2,
    });
    expect(getBuildingsValue({ ...emptyLevels(), palace: 1 })).toBe(20_000);
  });

  it("keeps one level at most from a save", () => {
    const user = newUser();
    user.homeColony.planet.levels.palace = 4;
    expect(reload(user).homeColony.planet.levels.palace).toBe(1);
  });
});

describe("nation", () => {
  it("needs the palace", () => {
    const user = newUser();
    expect(user.updateNation(IDENTITY, T0)).toBe(false);
    expect(user.nation).toBeNull();
    user.homeColony.planet.levels.palace = 1;
    expect(user.updateNation(IDENTITY, T0)).toBe(true);
    expect(user.nation).toEqual({ ...IDENTITY, foundedAt: T0 });
  });

  it("keeps its founding date when it changes, and outlives its palace", () => {
    const user = newUser();
    user.homeColony.planet.levels.palace = 1;
    user.updateNation(IDENTITY, T0);
    user.updateNation({ ...IDENTITY, name: "  Zenthus ", regime: "council" }, T0 + HOUR);
    expect(user.nation).toMatchObject({ name: "Zenthus", regime: "council", foundedAt: T0 });
    user.demolishBuilding("palace");
    expect(user.nation?.name).toBe("Zenthus");
    expect(user.updateNation(IDENTITY, T0)).toBe(false);
  });

  it("refuses an empty name or a broken flag, and cuts a long motto", () => {
    const user = newUser();
    user.homeColony.planet.levels.palace = 1;
    expect(user.updateNation({ ...IDENTITY, name: "  " }, T0)).toBe(false);
    expect(user.updateNation({ ...IDENTITY, flag: "123" }, T0)).toBe(false);
    user.updateNation({ ...IDENTITY, motto: "a".repeat(200) }, T0);
    expect(user.nation?.motto).toHaveLength(MAX_MOTTO_LENGTH);
  });

  it("is copied and saved; an unusable or missing one is ignored", () => {
    const user = newUser();
    user.homeColony.planet.levels.palace = 1;
    user.updateNation(IDENTITY, T0);
    expect(user.clone().nation).toEqual(user.nation);
    expect(reload(user).nation).toEqual(user.nation);

    const save = JSON.parse(JSON.stringify(user));
    for (const nation of [undefined, null, "x", { ...user.nation, regime: "none" }]) {
      const loaded = new User();
      loaded.loadFromSnapshot({ ...save, nation });
      expect(loaded.nation).toBeNull();
      expect(loaded.colonies).toHaveLength(2);
    }
  });
});
