import { useState } from "react";
import { useUser } from "../../stores/userStore";
import { BUILDINGS, type BuildingType } from "../../models/buildings";
import { formatResources } from "../../models/resources";
import { describeBuildingEffect } from "../../utils/buildingEffects";
import { buildingLabel } from "../../i18n/labels";
import { Trans, useTranslation } from "react-i18next";
import { formatPercent } from "../../utils/format";

/** Takes a building back one level, refunding what that level cost. */
export default function DemolishBuilding({ type }: { type: BuildingType }) {
  const { t } = useTranslation(["planet", "common"]);
  const user = useUser((state) => state.user);
  const demolishBuilding = useUser((state) => state.demolishBuilding);
  const [isConfirming, setIsConfirming] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  const colony = user.activeColony;
  const level = colony.planet.levels[type];

  if (level <= 0) {
    return done ? (
      <p className="m-0 mt-4 text-[0.78rem] text-(--green-dark)" role="status">
        {done}
      </p>
    ) : null;
  }

  const blocker = user.getDemolitionBlocker(type, colony);
  const refund = user.getDemolitionRefund(type, colony);
  const preview = colony.previewDemolition(type);
  const definition = BUILDINGS[type];

  const consequences: string[] = [];
  if (preview.inhabitantsLeaving > 0) {
    consequences.push(
      t("demolish.inhabitantsLeaving", { count: preview.inhabitantsLeaving }),
    );
  }
  if (preview.shortage) {
    consequences.push(
      t(preview.shortage === "energy" ? "demolish.shortageEnergy" : "demolish.shortageStaff", {
        after: formatPercent(preview.productionFactorAfter),
        before: formatPercent(preview.productionFactorBefore),
      }),
    );
  }
  if (preview.startsFoodDeficit) {
    consequences.push(t("demolish.foodDeficit"));
  }
  if (preview.storageCapacityExceeded !== null) {
    consequences.push(
      t("demolish.storage", { capacity: formatResources(preview.storageCapacityExceeded) }),
    );
  }
  if (type === "radar" && preview.level === 0) {
    consequences.push(t("demolish.radar"));
  }
  if (type === "palace" && user.nation) {
    consequences.push(t("demolish.palace"));
  }
  if (type === "spaceport") {
    consequences.push(
      preview.level === 0
        ? t("demolish.spaceportGone")
        : t("demolish.spaceportRange"),
    );
  }

  return (
    <div className="mt-4 rounded-xl border border-(--red-border) p-3">
      {!isConfirming ? (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[0.78rem] text-(--gray-600)">
            {done ?? t("demolish.refund", { level, refund: formatResources(refund) })}
          </p>
          <button
            type="button"
            className="min-h-10 cursor-pointer rounded-[10px] border border-(--red-border) bg-transparent px-3.5 text-[0.8rem] font-bold text-(--red-dark) hover:bg-(--red-bg) disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-2"
            disabled={blocker !== null}
            onClick={() => {
              setDone(null);
              setIsConfirming(true);
            }}
          >
            {t("demolish.button")}
          </button>
          {blocker === "underConstruction" && (
            <p className="m-0 basis-full text-[0.74rem] text-(--gray-600)">
              {t("demolish.underConstruction")}
            </p>
          )}
        </div>
      ) : (
        <div className="grid gap-2 text-[0.8rem] text-(--gray-800)">
          <p className="m-0">
            <strong>
              {t("demolish.heading", {
                icon: definition.icon,
                building: buildingLabel(definition.type),
                from: level,
                to: preview.level,
              })}
            </strong>
          </p>
          <p className="m-0">
            <Trans
              t={t}
              i18nKey="demolish.recovered"
              values={{ refund: formatResources(refund) }}
              components={{ strong: <strong /> }}
            />
          </p>
          <p className="m-0 text-(--gray-600)">
            {t("demolish.effectAfter", { effect: describeBuildingEffect(type, preview.level) })}
          </p>
          {consequences.length > 0 && (
            <ul className="m-0 grid list-none gap-1 rounded-[10px] bg-(--red-bg) p-2.5 text-[0.76rem] text-(--red-dark)">
              {consequences.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap justify-end gap-2">
            <button
              type="button"
              className="min-h-10 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) px-3.5 text-[0.8rem] font-bold text-(--gray-700)"
              onClick={() => setIsConfirming(false)}
            >
              {t("common:cancel")}
            </button>
            <button
              type="button"
              className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--red-solid) px-3.5 text-[0.8rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-50"
              disabled={blocker !== null}
              onClick={() => {
                if (demolishBuilding(type)) {
                  setDone(t("demolish.done", { level, refund: formatResources(refund) }));
                }
                setIsConfirming(false);
              }}
            >
              {t("demolish.confirm")}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
