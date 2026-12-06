import {
  BUILDINGS,
  LABORATORY_BONUS_PER_LEVEL,
  getPopulationMax,
  getRadarMessageLength,
  getStorageCapacity,
  type BuildingType,
} from "../models/buildings";
import { getCargoCapacity, getSpaceportRange } from "../models/expedition";
import { NEIGHBOR_SYSTEMS } from "../models/starSystem";
import { getExplorationChances } from "../models/exploration";
import { formatChance } from "./format";
import { INTERSTELLAR_BASE_LEVEL } from "./constants";
import {
  ENERGY_ICON,
  POPULATION_ICON,
  RESOURCE_ICONS,
  formatAmount,
  formatResources,
} from "../models/resources";

/** What a building gives at a level, at full production. */
export function describeBuildingEffect(type: BuildingType, level: number): string {
  if (level <= 0 && type !== "habitat" && type !== "depot") return "—";
  const definition = BUILDINGS[type];
  switch (type) {
    case "metalMine":
      return `+${formatAmount(definition.production(level).metal ?? 0)} ${RESOURCE_ICONS.metal}/h`;
    case "farm":
      return `+${formatAmount(definition.production(level).food ?? 0)} ${RESOURCE_ICONS.food}/h`;
    case "reactor":
      return `+${formatAmount(definition.energyProduced(level))} ${ENERGY_ICON}`;
    case "laboratory":
      return `+${Math.round(LABORATORY_BONUS_PER_LEVEL * level * 100)} % ${RESOURCE_ICONS.offlinium}`;
    case "depot":
      return `${formatResources(getStorageCapacity(level))} max`;
    case "spaceport":
      return level <= INTERSTELLAR_BASE_LEVEL
        ? `Portée ${getSpaceportRange(level).toLocaleString("fr-FR")} UA · cargo ${formatAmount(getCargoCapacity(level))}`
        : `Tout le système + ${Math.min(NEIGHBOR_SYSTEMS, level - INTERSTELLAR_BASE_LEVEL)} voisin${level - INTERSTELLAR_BASE_LEVEL > 1 ? "s" : ""} · cargo ${formatAmount(getCargoCapacity(level))}`;
    case "radar":
      return `Messages de ${getRadarMessageLength(level)} caractères · ${formatChance(getExplorationChances(level).nothing)} d'explorations vides`;
    case "habitat":
      return `${formatAmount(getPopulationMax(level))} ${POPULATION_ICON} max`;
  }
}

export function describeEnergyUse(type: BuildingType, level: number): string {
  const used = BUILDINGS[type].energyConsumed(level);
  return used > 0 ? `${formatAmount(used)} ${ENERGY_ICON}` : "—";
}

export function describeStaff(type: BuildingType, level: number): string {
  const staff = BUILDINGS[type].staff(level);
  return staff > 0 ? `${staff} ${POPULATION_ICON}` : "—";
}
