import type { ResourceAmounts } from "./resources";
import { buildingLevelLabel } from "../i18n/labels";

export const BUILDING_TYPES = [
  "metalMine",
  "farm",
  "reactor",
  "depot",
  "laboratory",
  "habitat",
  "spaceport",
  "radar",
  "palace",
] as const;

export type BuildingType = (typeof BUILDING_TYPES)[number];

export type BuildingLevels = Record<BuildingType, number>;

/** One cost curve: base × factor^(level − 1). */
interface CostCurve {
  metal: number;
  offlinium: number;
  /** Only the palace costs food. */
  food?: number;
  factor: number;
}

/** A quantity that grows a little faster than the level: perLevel × L × 1.1^L. */
function growing(perLevel: number, level: number): number {
  return level <= 0 ? 0 : perLevel * level * 1.1 ** level;
}

export interface BuildingDefinition {
  type: BuildingType;
  icon: string;
  cost: CostCurve;
  /** Metal and food produced per hour (real time) before the production factor. */
  production: (level: number) => { metal?: number; food?: number };
  energyProduced: (level: number) => number;
  energyConsumed: (level: number) => number;
  /** Inhabitants needed to run the building. */
  staff: (level: number) => number;
  /** Its last level; without one, it can always grow. */
  maxLevel?: number;
  /** Only one in the whole empire. */
  isUnique?: boolean;
}

// Values from the design document, rebalanced on 2026-11-22 after a 28 h
// game: metal costs ×1.5, more staff per level, longer constructions, and a
// stronger laboratory.
export const BUILDINGS: Record<BuildingType, BuildingDefinition> = {
  metalMine: {
    type: "metalMine",
    icon: "⛏️",
    cost: { metal: 90, offlinium: 15, factor: 1.5 },
    production: (level) => ({ metal: growing(30, level) }),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(10, level),
    staff: (level) => 3 * level,
  },
  farm: {
    type: "farm",
    icon: "🌾",
    cost: { metal: 75, offlinium: 10, factor: 1.5 },
    production: (level) => ({ food: growing(18, level) }),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(8, level),
    staff: (level) => 3 * level,
  },
  depot: {
    type: "depot",
    icon: "📦",
    cost: { metal: 300, offlinium: 20, factor: 1.8 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: () => 0,
    staff: (level) => 2 * level,
  },
  reactor: {
    type: "reactor",
    icon: "⚛️",
    cost: { metal: 112, offlinium: 30, factor: 1.5 },
    production: () => ({}),
    energyProduced: (level) => growing(20, level),
    energyConsumed: () => 0,
    staff: (level) => 3 * level,
  },
  laboratory: {
    type: "laboratory",
    icon: "🔬",
    cost: { metal: 300, offlinium: 400, factor: 2 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(15, level),
    staff: (level) => 5 * level,
  },
  habitat: {
    type: "habitat",
    icon: "🏘️",
    cost: { metal: 150, offlinium: 50, factor: 1.6 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(5, level),
    staff: () => 0,
  },
  spaceport: {
    type: "spaceport",
    icon: "🚀",
    cost: { metal: 600, offlinium: 200, factor: 2 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(20, level),
    staff: (level) => 8 * level,
  },
  radar: {
    type: "radar",
    icon: "📡",
    cost: { metal: 300, offlinium: 120, factor: 1.8 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: (level) => growing(12, level),
    staff: (level) => 2 * level,
  },
  // Prestige only: it opens the Nation section and gives no bonus.
  palace: {
    type: "palace",
    icon: "🏛️",
    cost: { metal: 10_000, food: 8000, offlinium: 1000, factor: 1 },
    production: () => ({}),
    energyProduced: () => 0,
    energyConsumed: () => 0,
    staff: () => 0,
    maxLevel: 1,
    isUnique: true,
  },
};

export function isAtMaxLevel(type: BuildingType, level: number): boolean {
  return level >= (BUILDINGS[type].maxLevel ?? Number.POSITIVE_INFINITY);
}

// --- Unlocking ---------------------------------------------------------------

/**
 * What a planet needs, among its own buildings, before it can start a building
 * it does not have yet. Mine, farm and reactor are open from the start.
 */
export const BUILDING_REQUIREMENTS: Record<BuildingType, Partial<BuildingLevels>> = {
  metalMine: {},
  farm: {},
  reactor: {},
  habitat: { metalMine: 1, farm: 1 },
  depot: { habitat: 1 },
  laboratory: { habitat: 2 },
  radar: { laboratory: 1 },
  spaceport: { laboratory: 2 },
  // The depot has to hold the food it costs.
  palace: { habitat: 6, depot: 5 },
};

export interface BuildingRequirement {
  type: BuildingType;
  level: number;
  isMet: boolean;
}

export function getRequirements(type: BuildingType, levels: BuildingLevels): BuildingRequirement[] {
  return BUILDING_TYPES.flatMap((required) => {
    const level = BUILDING_REQUIREMENTS[type][required];
    return level ? [{ type: required, level, isMet: levels[required] >= level }] : [];
  });
}

/**
 * Only a building not built yet can be locked: one already standing (in a game
 * older than the requirements, or after a prerequisite was demolished) can
 * always be upgraded.
 */
export function isBuildingLocked(type: BuildingType, levels: BuildingLevels): boolean {
  return levels[type] <= 0 && getRequirements(type, levels).some((item) => !item.isMet);
}

export function describeRequirement({ type, level }: Pick<BuildingRequirement, "type" | "level">): string {
  return buildingLevelLabel(type, level);
}

/** Characters a radar signal can carry per radar level, up to a maximum. */
export const RADAR_MESSAGE_CHARS_PER_LEVEL = 100;
export const RADAR_MESSAGE_MAX_CHARS = 500;

export function getRadarMessageLength(level: number): number {
  return Math.min(RADAR_MESSAGE_MAX_CHARS, Math.max(0, level) * RADAR_MESSAGE_CHARS_PER_LEVEL);
}

/** Every level of every building carries solar panels. */
export const SOLAR_ENERGY_PER_LEVEL = 2;
/** Construction hours = (metal + Offlinium) / this value. */
export const CONSTRUCTION_COST_PER_HOUR = 1000;
/** Each Offlinium level of the laboratory adds this share of the base rate. */
export const LABORATORY_BONUS_PER_LEVEL = 0.25;

const HOUR_MS = 60 * 60 * 1000;

export function isBuildingType(value: unknown): value is BuildingType {
  return (
    typeof value === "string" &&
    (BUILDING_TYPES as readonly string[]).includes(value)
  );
}

export function emptyLevels(): BuildingLevels {
  return {
    metalMine: 0,
    farm: 0,
    reactor: 0,
    depot: 0,
    laboratory: 0,
    habitat: 0,
    spaceport: 0,
    radar: 0,
    palace: 0,
  };
}

/** What it costs to reach `level` (from level − 1). */
export function getBuildingCost(type: BuildingType, level: number): ResourceAmounts {
  const { metal, food, offlinium, factor } = BUILDINGS[type].cost;
  const multiplier = factor ** Math.max(0, level - 1);
  return {
    metal: Math.floor(metal * multiplier),
    ...(food ? { food: Math.floor(food * multiplier) } : {}),
    offlinium: Math.floor(offlinium * multiplier),
  };
}

/** Real time needed to reach `level`, proportional to its metal and Offlinium. */
export function getConstructionMs(type: BuildingType, level: number): number {
  const cost = getBuildingCost(type, level);
  const hours = ((cost.metal ?? 0) + (cost.offlinium ?? 0)) / CONSTRUCTION_COST_PER_HOUR;
  return Math.max(1000, Math.round(hours * HOUR_MS));
}

// --- Depot ---------------------------------------------------------------

/** Metal fits up to this amount without a depot (food, see FOOD_STORAGE_RATIO). */
export const BASE_STORAGE_CAPACITY = 1000;
/** Each depot level multiplies the capacity by this factor. */
export const STORAGE_CAPACITY_FACTOR = 1.8;
/** Food grows much more slowly than metal: the depot holds half as much. */
export const FOOD_STORAGE_RATIO = 0.5;

/** The resources the depot holds. */
export type StoredResource = "metal" | "food";
export type StorageCapacity = Record<StoredResource, number>;

/** How much metal, and how much food, the planet can hold. */
export function getStorageCapacity(depotLevel: number, factor = 1): StorageCapacity {
  const metal = BASE_STORAGE_CAPACITY * STORAGE_CAPACITY_FACTOR ** Math.max(0, depotLevel) * factor;
  return {
    metal: Math.floor(metal),
    food: Math.floor(metal * FOOD_STORAGE_RATIO),
  };
}

// --- Habitat ---------------------------------------------------------------

export function getPopulationMax(habitatLevel: number): number {
  if (habitatLevel <= 0) return 10;
  if (habitatLevel <= 5) return 10 + 20 * habitatLevel;
  return Math.floor(10 + 20 * habitatLevel * 1.2 ** (habitatLevel - 5));
}
