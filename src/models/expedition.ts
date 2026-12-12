import {
  LY_PER_SPACEPORT_LEVEL,
  applyStarNames,
  generateGalaxy,
  getSystemDistanceLy,
  type Galaxy,
  type GalaxySystem,
  type StarNames,
  type SystemPlanet,
} from "./starSystem";
import type { Planet } from "./planet";
import {
  CARGO_CAPACITY_PER_LEVEL,
  CARGO_FUEL_PER_AU,
  CARGO_FUEL_PER_LY,
  COLONIZATION_FUEL_PER_AU,
  COLONIZATION_FUEL_PER_LY,
  FLIGHT_MS_PER_AU,
  FLIGHT_MS_PER_LY,
  INTERSTELLAR_BASE_LEVEL,
  MIN_FLIGHT_MS,
  SPACEPORT_RANGE_AU_PER_LEVEL,
} from "../utils/constants";
import { isFiniteNumber, isNonNegativeNumber, isRecord, sanitizeId } from "../utils/sanitize";

/**
 * Expeditions leave from a spaceport towards another planet of the system.
 * Ships are implied: their price is part of the expedition's.
 * - colonization: founds a colony on a free planet with colonists;
 * - cargo: carries metal and food to one of the player's planets;
 * - exploration: flies into the unknown and comes back to its planet
 *   (models/exploration).
 */
export type ExpeditionKind = "colonization" | "cargo" | "exploration";

/** The expeditions that travel to a planet of the star map. */
export type TravelKind = Exclude<ExpeditionKind, "exploration">;

/** The targetId of an exploration: no planet of the star map. */
export const UNKNOWN_TARGET_ID = "unknown";

export interface ExpeditionCargo {
  metal: number;
  food: number;
}

export interface Expedition {
  id: string;
  kind: ExpeditionKind;
  fromColonyId: string;
  /** The destination's SystemPlanet.id, or UNKNOWN_TARGET_ID. */
  targetId: string;
  departAt: number;
  arriveAt: number;
  /** What lands: the colony's first stock, or the cargo. */
  cargo: ExpeditionCargo;
  /** Inhabitants on board (colonization only). */
  colonists: number;
  /** What the draw needs, set at launch (exploration only). */
  exploration?: {
    /** Rank of the exploration in the game, from 1. */
    number: number;
    /** The departure spaceport's level. */
    spaceportLevel: number;
    /** The departure planet's radar level (0 for explorations sent before it counted). */
    radarLevel: number;
  };
}

export const EXPEDITION_LABELS: Record<ExpeditionKind, string> = {
  colonization: "Colonisation",
  cargo: "Cargo",
  exploration: "Exploration",
};

/** How far a spaceport reaches, in astronomical units. */
export function getSpaceportRange(level: number): number {
  return level * SPACEPORT_RANGE_AU_PER_LEVEL;
}

/** The spaceport level needed to reach `distanceAu`. */
export function getRequiredSpaceportLevel(distanceAu: number): number {
  return Math.max(1, Math.ceil(distanceAu / SPACEPORT_RANGE_AU_PER_LEVEL - 1e-9));
}

export function getCargoCapacity(spaceportLevel: number): number {
  return spaceportLevel * CARGO_CAPACITY_PER_LEVEL;
}

/** Distance between two planets of the system, as the map shows it. */
export function getDistanceAu(from: SystemPlanet, to: SystemPlanet): number {
  return Math.round(Math.abs(from.distanceAu - to.distanceAu) * 10) / 10;
}

export function getFlightMs(distanceAu: number): number {
  return Math.max(MIN_FLIGHT_MS, Math.round(distanceAu * FLIGHT_MS_PER_AU));
}

export function getFuelCost(kind: TravelKind, distanceAu: number): number {
  const perAu = kind === "colonization" ? COLONIZATION_FUEL_PER_AU : CARGO_FUEL_PER_AU;
  return Math.max(1, Math.ceil(distanceAu * perAu));
}

/** A trip between two planets of the star map. */
export interface Travel {
  /** Between two systems, or within one. */
  isInterstellar: boolean;
  /** In astronomical units within a system, in light-years between systems. */
  distance: number;
  unit: "UA" | "al";
  /** The spaceport level the trip needs at the departure planet. */
  requiredLevel: number;
  flightMs: number;
}

/** The spaceport level needed to reach another system `distanceLy` away. */
export function getInterstellarLevel(distanceLy: number): number {
  return INTERSTELLAR_BASE_LEVEL + Math.max(1, Math.ceil(distanceLy / LY_PER_SPACEPORT_LEVEL - 1e-9));
}

export function getTravel(
  fromSystem: GalaxySystem,
  from: SystemPlanet,
  toSystem: GalaxySystem,
  to: SystemPlanet,
): Travel {
  if (fromSystem.id === toSystem.id) {
    const distance = getDistanceAu(from, to);
    return {
      isInterstellar: false,
      distance,
      unit: "UA",
      requiredLevel: getRequiredSpaceportLevel(distance),
      flightMs: getFlightMs(distance),
    };
  }
  const distance = getSystemDistanceLy(fromSystem, toSystem);
  return {
    isInterstellar: true,
    distance,
    unit: "al",
    requiredLevel: getInterstellarLevel(distance),
    flightMs: Math.max(MIN_FLIGHT_MS, Math.round(distance * FLIGHT_MS_PER_LY)),
  };
}

/** Offlinium burnt by a trip. */
export function getTravelFuel(kind: TravelKind, travel: Travel): number {
  if (!travel.isInterstellar) return getFuelCost(kind, travel.distance);
  const perLy = kind === "colonization" ? COLONIZATION_FUEL_PER_LY : CARGO_FUEL_PER_LY;
  return Math.max(1, Math.ceil(travel.distance * perLy));
}

// The map is drawn again for each tick otherwise: it only depends on the
// starting planet, so the last one is kept.
let cachedKey = "";
let cachedGalaxy: Galaxy | null = null;

/** The star map drawn around the starting planet: its system, then the neighbors. */
export function getGalaxy(
  home: Pick<Planet, "seed" | "name" | "fields">,
  starNames: StarNames = {},
): Galaxy {
  const key = `${home.seed}\u0000${home.name}\u0000${home.fields}\u0000${JSON.stringify(starNames)}`;
  if (!cachedGalaxy || cachedKey !== key) {
    cachedGalaxy = applyStarNames(generateGalaxy(home), starNames);
    cachedKey = key;
  }
  return cachedGalaxy;
}

export function isExpeditionKind(value: unknown): value is ExpeditionKind {
  return typeof value === "string" && Object.hasOwn(EXPEDITION_LABELS, value);
}

function loadExplorationData(value: unknown): Expedition["exploration"] {
  if (!isRecord(value)) return undefined;
  const { number, spaceportLevel, radarLevel } = value;
  if (!isNonNegativeNumber(number) || !isNonNegativeNumber(spaceportLevel)) return undefined;
  return {
    number: Math.floor(number),
    spaceportLevel: Math.floor(spaceportLevel),
    // Explorations sent before the radar counted keep the draw they had.
    radarLevel: isNonNegativeNumber(radarLevel) ? Math.floor(radarLevel) : 0,
  };
}

export function loadExpeditions(value: unknown): Expedition[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item): Expedition[] => {
    if (!isRecord(item)) return [];
    const id = sanitizeId(item.id);
    const fromColonyId = sanitizeId(item.fromColonyId);
    const targetId = sanitizeId(item.targetId);
    if (!id || !fromColonyId || !targetId) return [];
    if (!isExpeditionKind(item.kind)) return [];
    const exploration = loadExplorationData(item.exploration);
    if (item.kind === "exploration" && !exploration) return [];
    if (!isFiniteNumber(item.departAt) || !isFiniteNumber(item.arriveAt)) return [];
    const cargo = isRecord(item.cargo) ? item.cargo : {};
    return [
      {
        id,
        kind: item.kind,
        fromColonyId,
        targetId,
        departAt: item.departAt,
        arriveAt: item.arriveAt,
        cargo: {
          metal: isNonNegativeNumber(cargo.metal) ? cargo.metal : 0,
          food: isNonNegativeNumber(cargo.food) ? cargo.food : 0,
        },
        colonists: isNonNegativeNumber(item.colonists) ? Math.floor(item.colonists) : 0,
        ...(item.kind === "exploration" && exploration ? { exploration } : {}),
      },
    ];
  });
}
