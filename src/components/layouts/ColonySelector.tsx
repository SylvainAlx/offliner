import { useUser } from "../../stores/userStore";
import PlanetSprite from "../PlanetSprite";
import { BUILDINGS } from "../../models/buildings";
import { buildingLevelLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";

/**
 * The player's planets, to choose the one shown. Hidden while there is only
 * the starting planet. Each option tells what its planet is building.
 */
export default function ColonySelector() {
  const { t } = useTranslation("layout");
  const user = useUser((state) => state.user);
  const setActiveColony = useUser((state) => state.setActiveColony);
  if (user.colonies.length <= 1) return null;
  const active = user.activeColony.planet;

  return (
    <div className="flex max-w-full items-center gap-1.5">
      <PlanetSprite
        seed={active.seed}
        kind={active.kind ?? undefined}
        className="block size-8 shrink-0 [image-rendering:pixelated] [shape-rendering:crispEdges]"
      />
      <select
        className="min-h-9 w-full max-w-72 min-w-0 cursor-pointer rounded-full shadow-(--shadow-sm) bg-(--surface) px-3 text-[0.78rem] font-bold text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)"
        aria-label={t("colonySelector.label")}
        value={user.activeColonyId}
        onChange={(event) => setActiveColony(event.target.value)}
      >
        {user.colonies.map((colony) => {
          const construction = colony.planet.construction;
          return (
            <option key={colony.id} value={colony.id}>
              {colony.id === user.homeColonyId ? "🏠 " : ""}
              {colony.planet.name} ·{" "}
              {construction
                ? `${BUILDINGS[construction.type].icon} ${buildingLevelLabel(construction.type, construction.targetLevel)}`
                : t("colonySelector.idle")}
            </option>
          );
        })}
      </select>
    </div>
  );
}
