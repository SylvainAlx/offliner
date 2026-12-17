import { useCallback, useState } from "react";
import { usePlanet, type BuildingTileData } from "../../hooks/usePlanet";
import { describeRequirement, type BuildingType } from "../../models/buildings";
import { formatDuration } from "../../utils/format";
import { CraftTile } from "../CraftTile";
import PlanetSection from "../PlanetSection";
import BuildingDetailModal from "./BuildingDetailModal";
import BuildingSprite from "../BuildingSprite";
import { buildingLabel } from "../../i18n/labels";

function actionLabel(tile: BuildingTileData): string {
  // Short labels: the button shares a narrow tile with the "?" button.
  if (tile.isUnderConstruction) return "En cours";
  if (tile.blocker === "locked") return "Bloqué";
  if (tile.blocker === "busy") return "Occupé";
  if (tile.blocker === "noField") return "Complet";
  return tile.level === 0 ? "Bâtir" : `Niv. ${tile.nextLevel}`;
}

export default function BuildingGrid() {
  const { planet, planetKind, buildings, startConstruction } = usePlanet();
  const [detail, setDetail] = useState<BuildingType | null>(null);
  const closeDetail = useCallback(() => setDetail(null), []);

  return (
    <PlanetSection
      title="Bâtiments"
      subtitle="Une construction à la fois, en temps réel, même application fermée."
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
                ? `En construction → ${tile.nextLevel}`
                : tile.blocker === "locked"
                  ? "🔒 Verrouillé"
                  : tile.level > 0
                  ? `Niveau ${tile.level}`
                  : "Non construit"
            }
            requirement={
              tile.missingRequirements.length > 0
                ? `Nécessite : ${tile.missingRequirements.map(describeRequirement).join(", ")}`
                : undefined
            }
            cost={tile.cost}
            missing={tile.missing}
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
