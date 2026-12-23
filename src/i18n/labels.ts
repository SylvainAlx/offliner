import i18n from "i18next";
import type { AchievementCategory, AchievementId, AchievementTier } from "../models/achievement";
import { BUILDINGS, type BuildingType } from "../models/buildings";
import type { Regime } from "../models/nation";
import type { ExpeditionKind } from "../models/expedition";
import type { ResourceType } from "../models/resources";
import type { SignalError } from "../models/signal";
import type { Specialty } from "../models/specialty";
import type { StarType } from "../models/starSystem";
import type { PlanetKind } from "../utils/planetSprite";

/**
 * The names of the game's things, by identifier. Models keep only
 * identifiers: these functions are the one place that builds their keys.
 * They read the language shown when called: LanguageBoundary renders the
 * app again when it changes.
 */

export const resourceLabel = (type: ResourceType) => i18n.t(`common:resources.${type}`);

export const expeditionLabel = (kind: ExpeditionKind) => i18n.t(`common:expeditions.${kind}`);

export const buildingLabel = (type: BuildingType) => i18n.t(`buildings:types.${type}.label`);

export const buildingDescription = (type: BuildingType) =>
  i18n.t(`buildings:types.${type}.description`);

/** "Mine de métal niv. 3"; just "Palais" for a building with a single level. */
export const buildingLevelLabel = (type: BuildingType, level: number) =>
  BUILDINGS[type].maxLevel === 1
    ? buildingLabel(type)
    : i18n.t("buildings:requirement", { building: buildingLabel(type), level });

export const regimeLabel = (regime: Regime) => i18n.t(`nation:regimes.${regime}.label`);

export const regimeDescription = (regime: Regime) =>
  i18n.t(`nation:regimes.${regime}.description`);

export const achievementTitle = (id: AchievementId) => i18n.t(`achievements:items.${id}.title`);

export const achievementDescription = (id: AchievementId) =>
  i18n.t(`achievements:items.${id}.description`);

export const achievementTierLabel = (tier: AchievementTier) => i18n.t(`achievements:tiers.${tier}`);

export const achievementCategoryName = (category: AchievementCategory) =>
  i18n.t(`achievements:categories.${category}.name`);

export const achievementCategoryDescription = (category: AchievementCategory) =>
  i18n.t(`achievements:categories.${category}.description`);

export const specialtyLabel = (specialty: Specialty) =>
  i18n.t(`inhabitants:specialties.${specialty}.label`);

export const starLabel = (type: StarType) => i18n.t(`space:stars.${type}`);

export const planetKindLabel = (kind: PlanetKind) => i18n.t(`space:planetKinds.${kind}`);

export const signalErrorMessage = (error: SignalError) => i18n.t(`space:signalErrors.${error}`);
