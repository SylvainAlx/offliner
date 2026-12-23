import Modal from "../ui/Modal";
import {
  BUILDINGS,
  SOLAR_ENERGY_PER_LEVEL,
  getBuildingCost,
  type BuildingType,
} from "../../models/buildings";
import { ENERGY_ICON, formatResources } from "../../models/resources";
import {
  describeBuildingEffect,
  describeEnergyUse,
  describeStaff,
} from "../../utils/buildingEffects";
import { formatDuration } from "../../utils/format";
import BuildingActions from "./BuildingActions";
import { useUser } from "../../stores/userStore";
import DemolishBuilding from "./DemolishBuilding";
import { buildingDescription, buildingLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";

/** How many upcoming levels the table shows. */
const LEVELS_SHOWN = 5;

interface BuildingDetailModalProps {
  type: BuildingType | null;
  level: number;
  onClose: () => void;
}

const cellClass = "px-2 py-1.5 text-left align-top whitespace-nowrap";

export default function BuildingDetailModal({
  type,
  level,
  onClose,
}: BuildingDetailModalProps) {
  const { t } = useTranslation(["planet", "common"]);
  const colony = useUser((state) => state.user.activeColony);
  const definition = type ? BUILDINGS[type] : null;
  const levels = Array.from({ length: LEVELS_SHOWN }, (_, index) => level + 1 + index).filter(
    (next) => next <= (definition?.maxLevel ?? Infinity),
  );

  return (
    <Modal
      isOpen={type !== null}
      title={definition ? `${definition.icon} ${buildingLabel(definition.type)}` : ""}
      message={definition ? buildingDescription(definition.type) : ""}
      onClose={onClose}
      size="lg"
    >
      {type !== null && (
        <>
          <div className="mt-4">
            <BuildingActions type={type} />
          </div>
          <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.8rem]">
            <dt className="text-(--gray-500)">{t("detail.currentLevel")}</dt>
            <dd className="m-0 font-bold text-(--gray-900)">
              {level > 0 ? level : t("detail.notBuilt")}
            </dd>
            <dt className="text-(--gray-500)">{t("detail.currentEffect")}</dt>
            <dd className="m-0 text-(--gray-900)">
              {describeBuildingEffect(type, level)}
            </dd>
            <dt className="text-(--gray-500)">{t("detail.energyUsed")}</dt>
            <dd className="m-0 text-(--gray-900)">{describeEnergyUse(type, level)}</dd>
            <dt className="text-(--gray-500)">{t("detail.staff")}</dt>
            <dd className="m-0 text-(--gray-900)">{describeStaff(type, level)}</dd>
          </dl>

          {levels.length > 0 && <div className="mt-4 overflow-x-auto rounded-xl border border-(--gray-100)">
            <table className="w-full border-collapse font-(--mono) text-[0.72rem] text-(--gray-600)">
              <thead className="bg-(--gray-50)">
                <tr>
                  {(["level", "cost", "duration", "effect", "energy", "staff"] as const).map(
                    (header) => (
                      <th
                        key={header}
                        scope="col"
                        className={`${cellClass} font-bold text-(--gray-700)`}
                      >
                        {t(`detail.columns.${header}`)}
                      </th>
                    ),
                  )}
                </tr>
              </thead>
              <tbody>
                {levels.map((next, index) => (
                  <tr
                    key={next}
                    className={`border-t border-(--gray-100) ${index === 0 ? "bg-(--accent-bg) text-(--gray-900)" : ""}`}
                  >
                    <td className={cellClass}>{next}</td>
                    <td className={cellClass}>{formatResources(getBuildingCost(type, next))}</td>
                    <td className={cellClass}>{formatDuration(colony.getConstructionMs(type, next))}</td>
                    <td className={cellClass}>{describeBuildingEffect(type, next)}</td>
                    <td className={cellClass}>{describeEnergyUse(type, next)}</td>
                    <td className={cellClass}>{describeStaff(type, next)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>}
          <p className="mt-2 text-[0.72rem] text-(--gray-500)">
            {t("detail.solar", { energy: SOLAR_ENERGY_PER_LEVEL, icon: ENERGY_ICON })}
          </p>
          <DemolishBuilding key={type} type={type} />
        </>
      )}
      <div className="mt-5 flex justify-end">
        <button
          type="button"
          className="min-h-10 cursor-pointer rounded-[10px] border border-gray-200 bg-gray-50 px-3.5 py-2 text-[0.8rem] font-bold text-gray-700 transition-colors hover:bg-gray-100 focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-2"
          onClick={onClose}
          autoFocus
        >
          {t("common:close")}
        </button>
      </div>
    </Modal>
  );
}
