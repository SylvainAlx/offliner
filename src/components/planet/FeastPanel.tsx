import { useTranslation } from "react-i18next";
import { useUser } from "../../stores/userStore";
import { planFeast } from "../../models/feast";
import { RESOURCE_ICONS, formatAmount } from "../../models/resources";
import { FEAST_DURATION_MS, FEAST_MEAL_HOURS, FEAST_METAL_BONUS } from "../../utils/constants";
import { formatCountdown, formatLength, formatPercent } from "../../utils/format";
import PlanetSection from "../PlanetSection";

const noteClass = "m-0 text-[0.74rem]";

/** Spends the food of the planet shown on a feast, which speeds its mines up for a day. */
export default function FeastPanel() {
  const { t } = useTranslation("planet");
  const user = useUser((state) => state.user);
  const giveFeast = useUser((state) => state.giveFeast);
  const colony = user.activeColony;
  const { economy, resources, feastEndsAt } = colony;
  const { cost, metalPerHour, blocker } = planFeast(colony);
  const capacity = economy.storageCapacity;

  const reason =
    blocker === "noInhabitants"
      ? t("feast.noInhabitants")
      : blocker === "depot"
        ? t("feast.depot", { capacity: formatAmount(capacity.food), icon: RESOURCE_ICONS.food })
        : blocker === "food"
          ? t("feast.missing", {
              missing: formatAmount(cost - Math.floor(resources.food)),
              icon: RESOURCE_ICONS.food,
            })
          : null;
  const warnings = [
    ...(economy.foodPerHour < economy.foodEatenPerHour ? [t("feast.deficit")] : []),
    ...(resources.metal >= capacity.metal ? [t("feast.metalFull")] : []),
  ];

  return (
    <PlanetSection
      title={t("feast.title")}
      subtitle={t("feast.subtitle", {
        hours: FEAST_MEAL_HOURS,
        bonus: formatPercent(FEAST_METAL_BONUS),
        duration: formatLength(FEAST_DURATION_MS),
      })}
    >
      {feastEndsAt !== null ? (
        <p className="m-0 rounded-lg bg-(--green-bg) px-2.5 py-2 text-[0.8rem] text-(--gray-800)">
          <span aria-hidden="true">🏮</span>{" "}
          {t("feast.running", {
            metal: formatAmount(metalPerHour),
            icon: RESOURCE_ICONS.metal,
            remaining: formatCountdown(feastEndsAt - user.realTimeSettledAt),
          })}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 text-[0.8rem]">
            <dt className="text-(--gray-700)">
              {t("feast.cost")}
              <small className="block text-[0.7rem] text-(--gray-500)">
                {t("feast.stock", {
                  food: formatAmount(resources.food),
                  icon: RESOURCE_ICONS.food,
                })}
              </small>
            </dt>
            <dd className="m-0 text-right font-(--mono) font-bold text-(--gray-900)">
              {formatAmount(cost)} {RESOURCE_ICONS.food}
            </dd>
            <dt className="text-(--gray-700)">{t("feast.gain")}</dt>
            <dd className="m-0 text-right font-(--mono) font-bold text-(--gray-900)">
              {t("feast.gainValue", {
                metal: formatAmount((metalPerHour * FEAST_DURATION_MS) / 3_600_000),
                icon: RESOURCE_ICONS.metal,
              })}
            </dd>
          </dl>
          {reason && <p className={`${noteClass} text-(--gray-700)`}>{reason}</p>}
          {blocker === null &&
            warnings.map((warning) => (
              <p key={warning} className={`${noteClass} text-(--warning-text)`}>
                ⚠️ {warning}
              </p>
            ))}
          <button
            type="button"
            className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 text-[0.86rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-40"
            disabled={blocker !== null}
            onClick={() => giveFeast()}
          >
            {t("feast.button")}
          </button>
        </div>
      )}
    </PlanetSection>
  );
}
