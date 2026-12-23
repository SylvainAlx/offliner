import { useUser } from "../../stores/userStore";
import { getRequirements, isAtMaxLevel, type BuildingType } from "../../models/buildings";
import {
  RESOURCE_ICONS,
  formatAmount,
  formatResources,
  missingResources,
  nonZeroResources,
} from "../../models/resources";
import { formatCountdown, formatDuration } from "../../utils/format";
import ConstructionControls from "./ConstructionControls";
import RequirementList from "./RequirementList";
import { buildingLabel, resourceLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";

/** What can be done with a building now: build its next level, or follow it. */
export default function BuildingActions({ type }: { type: BuildingType }) {
  const { t } = useTranslation("planet");
  const user = useUser((state) => state.user);
  const startConstruction = useUser((state) => state.startConstruction);
  const colony = user.activeColony;
  const construction = colony.planet.construction;

  if (construction?.type === type) return <ConstructionControls />;

  // The only one of its kind stands here, or on another planet.
  if (isAtMaxLevel(type, colony.planet.levels[type]) || user.isBuiltElsewhere(type, colony)) {
    return (
      <p className="m-0 rounded-xl border border-(--accent-border) bg-(--accent-bg) p-3 text-[0.8rem] text-(--gray-800)">
        {colony.planet.levels[type] > 0 ? t("actions.maxLevel") : t("actions.elsewhere")}
      </p>
    );
  }

  const nextLevel = colony.getNextLevel(type);
  const cost = colony.getNextCost(type);
  const missing = missingResources(user.getResources(colony), cost);
  const blocker = user.getConstructionBlocker(type, colony);
  const reason =
    blocker === "busy" && construction
      ? t("actions.busy", {
          building: buildingLabel(construction.type),
          remaining: formatCountdown(construction.endsAt - user.realTimeSettledAt),
        })
      : blocker === "noField"
        ? t("actions.noField")
        : blocker === "resources"
          ? t("actions.missing", { missing: formatResources(missing) })
          : null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-(--accent-border) bg-(--accent-bg) p-3">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 font-(--mono) text-[0.8rem]">
        <strong className="font-sans text-(--gray-900)">{t("actions.level", { level: nextLevel })}</strong>
        {nonZeroResources(cost).map(([resource, value]) => (
          <span
            key={resource}
            className={missing[resource] ? "text-(--red-dark)" : "text-(--gray-900)"}
            title={resourceLabel(resource)}
          >
            {formatAmount(value)} {RESOURCE_ICONS[resource]}
          </span>
        ))}
        <span className="text-(--gray-600)">
          ⏱️ {formatDuration(colony.getConstructionMs(type, nextLevel))}
        </span>
      </div>
      {blocker === "locked" && (
        <div className="flex flex-col gap-1.5">
          <p className="m-0 text-[0.76rem] text-(--gray-700)">
            {t("actions.lockedOn", { planet: colony.planet.name })}
          </p>
          <RequirementList requirements={getRequirements(type, colony.planet.levels)} />
        </div>
      )}
      {reason && <p className="m-0 text-[0.76rem] text-(--gray-700)">{reason}</p>}
      <button
        type="button"
        className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 text-[0.85rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-2"
        disabled={blocker !== null}
        onClick={() => startConstruction(type)}
      >
        {blocker === "locked"
          ? t("actions.locked")
          : nextLevel === 1
            ? t("actions.build")
            : t("actions.upgrade", { level: nextLevel })}
      </button>
    </div>
  );
}
