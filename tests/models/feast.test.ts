import { describe, expect, it } from "vitest";
import { getEmpireOverview } from "../../src/models/empire";
import { emptyLevels } from "../../src/models/buildings";
import { planFeast } from "../../src/models/feast";
import { User } from "../../src/models/user";
import { FEAST_DURATION_MS, FEAST_METAL_BONUS } from "../../src/utils/constants";
import { HOUR } from "../helpers/time";

const T0 = 1_800_000_000_000;

/** A full habitat whose farm feeds everyone, with room in the depot. */
function newUser(): User {
  const user = new User("Joueur", T0);
  const colony = user.homeColony;
  colony.planet.levels = { ...emptyLevels(), metalMine: 5, farm: 6, reactor: 8, habitat: 5, depot: 5 };
  colony.population = colony.economy.populationMax;
  colony.resources = { metal: 0, food: 2000 };
  return user;
}

describe("feast", () => {
  it("costs twelve hours of meals and raises the metal only", () => {
    const user = newUser();
    const colony = user.homeColony;
    const before = colony.economy;
    expect(planFeast(colony)).toMatchObject({ cost: 110 * 12, blocker: null });

    expect(user.giveFeast(T0)).toBe(true);
    expect(colony.resources.food).toBe(2000 - 1320);
    expect(colony.feastEndsAt).toBe(T0 + FEAST_DURATION_MS);
    expect(colony.economy.metalPerHour).toBeCloseTo(before.metalPerHour * (1 + FEAST_METAL_BONUS));
    expect(colony.economy.foodPerHour).toBe(before.foodPerHour);
    expect(colony.economy.energyProduced).toBe(before.energyProduced);
    expect(planFeast(colony).metalPerHour).toBeCloseTo(before.metalPerHour * FEAST_METAL_BONUS);
  });

  it("ends at its exact time, even during a longer absence", () => {
    const user = newUser();
    const colony = user.homeColony;
    const normal = colony.economy.metalPerHour;
    // Off the simulation's one-minute grid.
    user.giveFeast(T0 - 12_345);
    user.advance(T0 + 30 * HOUR, 0);
    expect(colony.feastEndsAt).toBeNull();
    const feastHours = 24 - 12_345 / HOUR;
    expect(colony.resources.metal).toBeCloseTo(normal * (30 + FEAST_METAL_BONUS * feastHours), 3);
    expect(planFeast(colony).blocker).toBeNull();
  });

  it("allows one feast at a time", () => {
    const user = newUser();
    user.homeColony.resources.food = 9000;
    expect(user.giveFeast(T0)).toBe(true);
    expect(planFeast(user.homeColony).blocker).toBe("feasting");
    expect(user.giveFeast(T0 + 1)).toBe(false);
    expect(user.homeColony.resources.food).toBe(9000 - 1320);
  });

  it("refuses without enough food, a large enough depot or inhabitants", () => {
    const user = newUser();
    const colony = user.homeColony;
    colony.resources.food = 1319.9;
    expect(planFeast(colony).blocker).toBe("food");
    expect(user.giveFeast(T0)).toBe(false);
    expect(colony.resources.food).toBe(1319.9);

    colony.planet.levels.depot = 0;
    expect(planFeast(colony).blocker).toBe("depot");
    // A cargo can bring more than the depot holds: that food can be served.
    colony.resources.food = 1320;
    expect(planFeast(colony).blocker).toBeNull();

    colony.population = 0.9;
    expect(planFeast(colony).blocker).toBe("noInhabitants");
  });

  it("does not improve the exchange of Offlinium", () => {
    const user = newUser();
    const before = user.getExchangeQuote("metal").rate;
    user.giveFeast(T0);
    expect(user.getExchangeQuote("metal").rate).toBeCloseTo(before);
  });

  it("is copied, saved and shown in the empire", () => {
    const user = newUser();
    user.giveFeast(T0);
    const endsAt = T0 + FEAST_DURATION_MS;
    expect(user.clone().homeColony.feastEndsAt).toBe(endsAt);
    expect(getEmpireOverview(user).planets[0].feastEndsAt).toBe(endsAt);

    const loaded = new User();
    loaded.loadFromSnapshot(JSON.parse(JSON.stringify(user)));
    expect(loaded.homeColony.feastEndsAt).toBe(endsAt);
  });

  it("loads a save from before the feasts", () => {
    const save = JSON.parse(JSON.stringify(newUser()));
    delete save.colonies[0].feastEndsAt;
    const loaded = new User();
    loaded.loadFromSnapshot(save);
    expect(loaded.homeColony.feastEndsAt).toBeNull();
    expect(loaded.homeColony.population).toBe(110);
  });
});
