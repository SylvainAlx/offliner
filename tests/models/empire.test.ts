import { describe, expect, it } from "vitest";
import { Colony } from "../../src/models/colony";
import { getEmpireOverview } from "../../src/models/empire";
import { User } from "../../src/models/user";
import { OFFLINIUM_PER_HOUR } from "../../src/utils/constants";

const T0 = 1_800_000_000_000;

function userWithTwoPlanets(): User {
  const user = new User("Joueur", T0);
  user.homeColony.resources = { metal: 100, food: 40 };
  user.homeColony.population = 10;
  user.addColony(
    new Colony({
      foundedAt: T0,
      systemPlanetId: "a",
      resources: { metal: 25, food: 60 },
      population: 4,
    }),
  );
  return user;
}

describe("getEmpireOverview", () => {
  it("lists every planet, the starting one first", () => {
    const user = userWithTwoPlanets();
    const { planets } = getEmpireOverview(user);

    expect(planets).toHaveLength(2);
    expect(planets[0].id).toBe(user.homeColonyId);
    expect(planets[0].isHome).toBe(true);
    expect(planets[1].isHome).toBe(false);
    expect(planets[1].name).toBe(user.colonies[1].planet.name);
  });

  it("reads each planet's own stocks, production and population", () => {
    const user = userWithTwoPlanets();
    const { planets } = getEmpireOverview(user);

    expect(planets[0]).toMatchObject({ metal: 100, food: 40, population: 10 });
    expect(planets[1]).toMatchObject({ metal: 25, food: 60, population: 4 });
    for (const [index, colony] of user.colonies.entries()) {
      expect(planets[index].metalPerHour).toBe(colony.economy.metalPerHour);
      expect(planets[index].foodPerHour).toBe(colony.economy.foodPerHour);
      expect(planets[index].populationMax).toBe(colony.economy.populationMax);
    }
  });

  it("adds the planets up, and takes Offlinium from the player", () => {
    const user = userWithTwoPlanets();
    user.offlinium = 321;
    const { planets, totals } = getEmpireOverview(user);

    expect(totals.metal).toBe(125);
    expect(totals.food).toBe(100);
    expect(totals.population).toBe(14);
    expect(totals.metalPerHour).toBeCloseTo(planets[0].metalPerHour + planets[1].metalPerHour);
    expect(totals.foodPerHour).toBeCloseTo(planets[0].foodPerHour + planets[1].foodPerHour);
    expect(totals.energyBalance).toBeCloseTo(planets[0].energyBalance + planets[1].energyBalance);
    expect(totals.offlinium).toBe(321);
    expect(totals.offliniumPerHour).toBe(OFFLINIUM_PER_HOUR * user.offliniumMultiplier);
  });

  it("tells what each planet is building, or that its site is free", () => {
    const user = userWithTwoPlanets();
    user.colonies[1].planet.construction = {
      type: "metalMine",
      targetLevel: 3,
      startedAt: T0,
      endsAt: T0 + 3_600_000,
      cost: { metal: 100 },
    };
    const { planets } = getEmpireOverview(user);

    expect(planets[0].construction).toBeNull();
    expect(planets[1].construction).toEqual({
      type: "metalMine",
      targetLevel: 3,
      endsAt: T0 + 3_600_000,
    });
  });

  it("works for a player with a single planet", () => {
    const user = new User("Joueur", T0);
    const { planets, totals } = getEmpireOverview(user);

    expect(planets).toHaveLength(1);
    expect(totals.metal).toBe(planets[0].metal);
    expect(totals.population).toBe(planets[0].population);
  });
});
