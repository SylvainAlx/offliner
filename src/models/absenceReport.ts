import type { ExpeditionReport, User } from "./user";
import { BUILDING_TYPES, type BuildingType } from "./buildings";
import { ACHIEVEMENT_DEFINITIONS, type AchievementId } from "./achievement";
import { RESOURCE_TYPES, type ResourceAmounts } from "./resources";
import { ABSENCE_REPORT_MIN_MS } from "../utils/constants";

/** A level reached while the player was away. */
export interface AbsenceConstruction {
  planetName: string;
  type: BuildingType;
  level: number;
}

/** An inhabitant who arrived while the player was away. */
export interface AbsenceInhabitant {
  name: string;
  planetName: string;
}

/** What happened to the game between two moments, told on the player's return. */
export interface AbsenceReport {
  /** Real time the game had been brought up to before the absence, and after it. */
  from: number;
  to: number;
  /**
   * What the planets that already existed gained or lost, Offlinium included
   * (offline time, finds of explorations). Whole units: below one, nothing.
   */
  gains: ResourceAmounts;
  /** Inhabitants gained or lost on those planets. */
  population: number;
  constructions: AbsenceConstruction[];
  /** Expeditions that reached their destination, newest first. */
  flights: ExpeditionReport[];
  inhabitants: AbsenceInhabitant[];
  /** The achievements unlocked. */
  achievements: AchievementId[];
}

/**
 * Compares the game before and after the player's absence. Nothing is recorded
 * during the absence: everything comes from the difference between the two
 * states. Null when the absence was short or nothing happened.
 */
export function buildAbsenceReport(before: User, after: User): AbsenceReport | null {
  const from = before.realTimeSettledAt;
  const to = after.realTimeSettledAt;
  if (to - from < ABSENCE_REPORT_MIN_MS) return null;

  const gains: ResourceAmounts = {};
  let population = 0;
  const constructions: AbsenceConstruction[] = [];
  // Planets founded during the absence are told by their flight's report.
  for (const old of before.colonies) {
    const current = after.getColony(old.id);
    if (!current) continue;
    for (const type of ["metal", "food"] as const) {
      gains[type] = (gains[type] ?? 0) + current.resources[type] - old.resources[type];
    }
    population += current.population - old.population;
    for (const type of BUILDING_TYPES) {
      const level = current.planet.levels[type];
      if (level > old.planet.levels[type]) {
        constructions.push({ planetName: current.planet.name, type, level });
      }
    }
  }
  gains.offlinium = after.offlinium - before.offlinium;
  for (const type of RESOURCE_TYPES) {
    if (Math.abs(gains[type] ?? 0) < 1) delete gains[type];
  }

  const knownReports = new Set(before.expeditionReports.map((report) => report.id));
  const flights = after.expeditionReports.filter((report) => !knownReports.has(report.id));

  // A rescued survivor is already told by the exploration that found them.
  const knownNotables = new Set(before.notables.map((notable) => notable.id));
  const inhabitants = after.notables
    .filter((notable) => !knownNotables.has(notable.id) && notable.origin !== "rescued")
    .map((notable) => ({
      name: notable.name,
      planetName: after.getColony(notable.colonyId)?.planet.name ?? "?",
    }));

  const achievements = ACHIEVEMENT_DEFINITIONS.filter(
    (definition) => definition.id in after.achievements && !(definition.id in before.achievements),
  ).map((definition) => definition.id);

  const isEmpty =
    Object.keys(gains).length === 0 &&
    Math.abs(population) < 1 &&
    constructions.length === 0 &&
    flights.length === 0 &&
    inhabitants.length === 0 &&
    achievements.length === 0;
  if (isEmpty) return null;

  return { from, to, gains, population, constructions, flights, inhabitants, achievements };
}
