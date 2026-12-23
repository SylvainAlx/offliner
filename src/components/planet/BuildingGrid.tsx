import { useCallback, useState } from "react";
import { usePlanet, type BuildingTileData } from "../../hooks/usePlanet";
import { describeRequirement, type BuildingType } from "../../models/buildings";
import { formatDuration } from "../../utils/format";
import { CraftTile } from "../CraftTile";
import PlanetSection from "../PlanetSection";
import BuildingDetailModal from "./BuildingDetailModal";
import BuildingSprite from "../BuildingSprite";
import { buildingLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";
import i18n from "i18next";

function actionLabel(tile: BuildingTileData): string {
  // Short labels: the button shares a narrow tile with the "?" button.
  if (tile.isUnderConstruction) return i18n.t("planet:grid.action.underConstruction");
  if (tile.blocker === "maxLevel") return i18n.t("planet:grid.action.built");
  if (tile.blocker === "elsewhere") return i18n.t("planet:grid.action.unique");
  if (tile.blocker === "locked") return i18n.t("planet:grid.action.locked");
  if (tile.blocker === "busy") return i18n.t("planet:grid.action.busy");
  if (tile.blocker === "noField") return i18n.t("planet:grid.action.full");
  return tile.level === 0
    ? i18n.t("planet:grid.action.build")
    : i18n.t("planet:grid.action.level", { level: tile.nextLevel });
}

export default function BuildingGrid() {
  const { t } = useTranslation("planet");
  const { planet, planetKind, buildings, startConstruction } = usePlanet();
  const [detail, setDetail] = useState<BuildingType | null>(null);
  const closeDetail = useCallback(() => setDetail(null), []);

  return (
    <PlanetSection
      title={t("grid.title")}
      subtitle={t("grid.subtitle")}
    >
      <div className="grid w-full grid-cols-2 gap-2 sm:grid-cols-3">
        {buildings.map((tile) => (
          <CraftTile
            key={tile.type}
            elementName={buildingLabel(tile.definition.type)}
            illustration={
              <BuildingSprite
                type={tile.type}
                level={tile.level}
                kind={planetKind}
                isPreview={tile.level === 0}
              />
            }
            status={
              tile.isUnderConstruction
                ? t("grid.status.underConstruction", { level: tile.nextLevel })
                : tile.blocker === "locked"
                  ? t("grid.status.locked")
                  : tile.blocker === "maxLevel"
                    ? t("grid.status.built")
                  : tile.blocker === "elsewhere"
                    ? t("grid.status.elsewhere")
                  : tile.level > 0
                  ? t("grid.status.level", { level: tile.level })
                  : t("grid.status.notBuilt")
            }
            requirement={
              tile.missingRequirements.length > 0
                ? t("grid.requires", {
                    requirements: tile.missingRequirements.map(describeRequirement).join(", "),
                  })
                : undefined
            }
            cost={tile.cost}
            missing={tile.missing}
            isCostHidden={tile.blocker === "maxLevel"}
            craftTime={formatDuration(tile.constructionMs)}
            canBuild={tile.blocker === null}
            onClick={() => startConstruction(tile.type)}
            actionLabel={actionLabel(tile)}
            onDetail={() => setDetail(tile.type)}
          />
        ))}
      </div>
      <BuildingDetailModal
        type={detail}
        level={detail ? planet.levels[detail] : 0}
        onClose={closeDetail}
      />
    </PlanetSection>
  );
}
