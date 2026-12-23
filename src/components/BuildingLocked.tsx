import { useMemo, type ReactNode } from "react";
import Card from "./ui/Card";
import Button from "./ui/Button";
import BuildingSprite from "./BuildingSprite";
import RequirementList from "./planet/RequirementList";
import { useActiveColony, useUser } from "../stores/userStore";
import { getPlanetKind } from "../models/planet";
import {
  BUILDINGS,
  getBuildingCost,
  getRequirements,
  isBuildingLocked,
  type BuildingType,
} from "../models/buildings";
import { formatResources } from "../models/resources";
import { formatCountdown } from "../utils/format";
import { buildingLabel } from "../i18n/labels";
import { useTranslation } from "react-i18next";

/** Shown in place of a section until the building that opens it exists. */
export default function BuildingLocked({
  type,
  title,
  subtitle,
  purpose,
  onGoToPlanet,
  children,
}: {
  type: BuildingType;
  title: string;
  subtitle: string;
  /** What the building opens, as a sentence. */
  purpose: string;
  onGoToPlanet: () => void;
  /** More about what it opens, under the button. */
  children?: ReactNode;
}) {
  const { t } = useTranslation("planet");
  const planet = useActiveColony().planet;
  const construction = planet.construction;
  const now = useUser((state) => state.user.realTimeSettledAt);
  const kind = useMemo(
    () => getPlanetKind({ seed: planet.seed, kind: planet.kind }),
    [planet.seed, planet.kind],
  );
  const isBuilding = construction?.type === type;
  const label = buildingLabel(type);
  const isLocked = !isBuilding && isBuildingLocked(type, planet.levels);

  return (
    <Card ariaLabel={t("locked.aria", { title })} title={title} subtitle={subtitle}>
      <div className="mx-auto w-full max-w-72">
        <BuildingSprite type={type} level={1} kind={kind} isPreview={!isBuilding} />
      </div>
      <p className="m-0 text-center text-[0.85rem] leading-normal text-(--gray-600)">
        {isBuilding
          ? t("locked.building", {
              building: label,
              remaining: formatCountdown(construction.endsAt - now),
            })
          : t(BUILDINGS[type].maxLevel === 1 ? "locked.costSingle" : "locked.cost", {
              purpose,
              cost: formatResources(getBuildingCost(type, 1)),
            })}
      </p>
      {isLocked && (
        <div className="mx-auto flex flex-col items-center gap-1.5">
          <p className="m-0 text-center text-[0.8rem] font-bold text-(--gray-700)">
            {t("locked.requirementsOn", { planet: planet.name })}
          </p>
          <RequirementList requirements={getRequirements(type, planet.levels)} />
        </div>
      )}
      <div className="flex justify-center">
        <Button onClick={onGoToPlanet}>{t("locked.goToBuildings", { icon: BUILDINGS[type].icon })}</Button>
      </div>
      {children}
    </Card>
  );
}
