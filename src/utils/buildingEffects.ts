import i18n from "i18next";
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
import { getLanguage } from "../i18n/locale";

/** What a building gives at a level, at full production. */
export function describeBuildingEffect(type: BuildingType, level: number): string {
  if (level <= 0 && type !== "habitat" && type !== "depot") return "—";
  const definition = BUILDINGS[type];
  switch (type) {
    case "metalMine":
      return i18n.t("buildings:effects.production", {
        amount: formatAmount(definition.production(level).metal ?? 0),
        icon: RESOURCE_ICONS.metal,
      });
    case "farm":
      return i18n.t("buildings:effects.production", {
        amount: formatAmount(definition.production(level).food ?? 0),
        icon: RESOURCE_ICONS.food,
      });
    case "reactor":
      return `+${formatAmount(definition.energyProduced(level))} ${ENERGY_ICON}`;
    case "laboratory":
      return i18n.t("buildings:effects.bonus", {
        percent: Math.round(LABORATORY_BONUS_PER_LEVEL * level * 100),
        icon: RESOURCE_ICONS.offlinium,
      });
    case "depot":
      return `${formatResources(getStorageCapacity(level))} max`;
    case "spaceport": {
      const cargo = formatAmount(getCargoCapacity(level));
      return level <= INTERSTELLAR_BASE_LEVEL
        ? i18n.t("buildings:effects.spaceportRange", {
            range: getSpaceportRange(level).toLocaleString(getLanguage()),
            cargo,
          })
        : i18n.t("buildings:effects.spaceportNeighbors", {
            count: Math.min(NEIGHBOR_SYSTEMS, level - INTERSTELLAR_BASE_LEVEL),
            cargo,
          });
    }
    case "radar":
      return i18n.t("buildings:effects.radar", {
        length: getRadarMessageLength(level),
        chance: formatChance(getExplorationChances(level).nothing),
      });
    case "palace":
      return i18n.t("buildings:effects.palace");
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
