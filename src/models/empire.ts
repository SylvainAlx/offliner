import type { User } from "./user";
import type { BuildingType, StorageCapacity } from "./buildings";

/** What a planet is building, for the overview. */
export interface EmpireConstruction {
  type: BuildingType;
  targetLevel: number;
  /** Real time at which the level is reached. */
  endsAt: number;
}
import { OFFLINIUM_PER_HOUR } from "../utils/constants";

/** One planet of the empire: what it holds and what it produces per hour. */
export interface EmpirePlanet {
  id: string;
  name: string;
  isHome: boolean;
  metal: number;
  food: number;
  /** Metal and food each stop at their amount (depot). */
  storageCapacity: StorageCapacity;
  metalPerHour: number;
  foodPerHour: number;
  foodEatenPerHour: number;
  /** Energy produced minus energy consumed. */
  energyBalance: number;
  population: number;
  populationMax: number;
  /** The construction in progress; null when the building site is free. */
  construction: EmpireConstruction | null;
  /** Real time at which the feast under way ends; null without one. */
  feastEndsAt: number | null;
}

export interface EmpireTotals {
  metal: number;
  food: number;
  metalPerHour: number;
  foodPerHour: number;
  foodEatenPerHour: number;
  energyBalance: number;
  population: number;
  populationMax: number;
  /** Offlinium belongs to the player, not to a planet. */
  offlinium: number;
  offliniumPerHour: number;
}

export interface EmpireOverview {
  planets: EmpirePlanet[];
  totals: EmpireTotals;
}

/** Every planet of the player side by side, and what they add up to. */
export function getEmpireOverview(user: User): EmpireOverview {
  const planets = user.colonies.map((colony): EmpirePlanet => {
    const economy = colony.economy;
    const construction = colony.planet.construction;
    return {
      id: colony.id,
      name: colony.planet.name,
      isHome: colony.id === user.homeColonyId,
      metal: colony.resources.metal,
      food: colony.resources.food,
      storageCapacity: economy.storageCapacity,
      metalPerHour: economy.metalPerHour,
      foodPerHour: economy.foodPerHour,
      foodEatenPerHour: economy.foodEatenPerHour,
      energyBalance: economy.energyProduced - economy.energyConsumed,
      population: colony.population,
      populationMax: economy.populationMax,
      construction: construction
        ? {
            type: construction.type,
            targetLevel: construction.targetLevel,
            endsAt: construction.endsAt,
          }
        : null,
      feastEndsAt: colony.feastEndsAt,
    };
  });

  const sum = (value: (planet: EmpirePlanet) => number) =>
    planets.reduce((total, planet) => total + value(planet), 0);

  return {
    planets,
    totals: {
      metal: sum((planet) => planet.metal),
      food: sum((planet) => planet.food),
      metalPerHour: sum((planet) => planet.metalPerHour),
      foodPerHour: sum((planet) => planet.foodPerHour),
      foodEatenPerHour: sum((planet) => planet.foodEatenPerHour),
      energyBalance: sum((planet) => planet.energyBalance),
      population: sum((planet) => planet.population),
      populationMax: sum((planet) => planet.populationMax),
      offlinium: user.offlinium,
      offliniumPerHour: OFFLINIUM_PER_HOUR * user.offliniumMultiplier,
    },
  };
}
