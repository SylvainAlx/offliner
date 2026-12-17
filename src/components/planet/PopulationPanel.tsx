import { useActiveColony, useUser } from "../../stores/userStore";
import { getPopulationMax } from "../../models/buildings";
import SpecialistsSummary from "./SpecialistsSummary";
import { getPopulationTrend, predictFoodRunOutMs } from "../../models/economy";
import { POPULATION_ICON, RESOURCE_ICONS, formatAmount } from "../../models/resources";
import {
  FOOD_PER_INHABITANT_PER_HOUR,
  POPULATION_GROWTH_PER_HOUR,
  STARVATION_LOSS_PER_HOUR,
} from "../../utils/constants";
import { formatLength } from "../../utils/format";
import PlanetSection from "../PlanetSection";
import { getLanguage } from "../../i18n/locale";
import { Trans, useTranslation } from "react-i18next";
import { formatPercent } from "../../utils/format";

function formatRate(perHour: number): string {
  const rounded = Math.round(Math.abs(perHour) * 10) / 10;
  return rounded.toLocaleString(getLanguage(), { maximumFractionDigits: 1 });
}

const noteClass = "m-0 rounded-lg border px-2.5 py-2 text-[0.76rem] leading-snug";
const infoNote = `${noteClass} border-(--green-bg) bg-(--green-bg) text-(--gray-800)`;
const warningNote = `${noteClass} border-(--warning-border) bg-(--warning-bg) text-(--warning-text)`;
const dangerNote = `${noteClass} border-(--red-border) bg-(--red-bg) text-(--red-dark)`;

/** Where the population stands, where it is heading, and why. */
export default function PopulationPanel() {
  const { t } = useTranslation("planet");
  const colony = useActiveColony();
  const economy = colony.economy;
  const habitatLevel = colony.planet.levels.habitat;
  const population = Math.floor(colony.population);
  const max = economy.populationMax;
  const trend = getPopulationTrend(economy, colony.population, colony.resources.food);
  const now = useUser((state) => state.user.realTimeSettledAt);
  const foodRunsOutInMs = predictFoodRunOutMs(colony, now);
  const share = max > 0 ? Math.min(100, (colony.population / max) * 100) : 0;
  const foodBalance = economy.foodPerHour - economy.foodEatenPerHour;

  return (
    <PlanetSection
      title={t("population.title")}
      subtitle={t("population.subtitle")}
    >
      <div className="flex flex-col gap-2.5">
        <div className="flex items-baseline justify-between gap-2">
          <strong className="font-(--mono) text-[1.1rem] text-(--gray-900)">
            {POPULATION_ICON} {population} / {formatAmount(max)}
          </strong>
          <span className="font-(--mono) text-[0.78rem] text-(--gray-600)">
            {trend.status === "growing" &&
              t("population.rate", { sign: "+", rate: formatRate(trend.perHour) })}
            {trend.status === "starving" &&
              t("population.rate", { sign: "−", rate: formatRate(trend.perHour) })}
            {trend.status === "full" && t("population.full")}
          </span>
        </div>
        <span
          className="block h-2 w-full overflow-hidden rounded-full bg-(--gray-200)"
          role="progressbar"
          aria-label={t("population.progress")}
          aria-valuemin={0}
          aria-valuemax={max}
          aria-valuenow={population}
        >
          <span
            className={`block h-full rounded-[inherit] transition-[width] duration-300 ${
              trend.status === "starving" ? "bg-(--red-primary)" : "bg-(--green-primary)"
            }`}
            style={{ width: `${share}%` }}
          />
        </span>

        {trend.status === "growing" && (
          <p className={infoNote}>
            <Trans
              t={t}
              i18nKey={
                trend.timeToFullMs !== null ? "population.growingUntil" : "population.growing"
              }
              // The plural rules of each language decide: "1,5 habitant", "1.5 inhabitants".
              count={Math.round(Math.abs(trend.perHour) * 10) / 10}
              values={{
                rate: formatRate(trend.perHour),
                time: trend.timeToFullMs !== null ? formatLength(trend.timeToFullMs) : "",
              }}
              components={{ strong: <strong /> }}
            />
            {economy.energyFactor < 1 &&
              t("population.slowedByEnergy", { rate: formatRate(trend.fullEnergyPerHour) })}
          </p>
        )}
        {trend.status === "full" && (
          <p className={infoNote}>
            {t("population.habitatFull", {
              level: habitatLevel + 1,
              max: formatAmount(getPopulationMax(habitatLevel + 1)),
            })}
          </p>
        )}
        {trend.status === "starving" && (
          <p className={dangerNote}>
            {t("population.starving", { loss: formatPercent(STARVATION_LOSS_PER_HOUR) })}
          </p>
        )}
        {foodRunsOutInMs !== null && (
          <p className={warningNote}>
            {t("population.foodDeficit", {
              deficit: formatAmount(Math.abs(foodBalance)),
              icon: RESOURCE_ICONS.food,
              time: formatLength(foodRunsOutInMs),
            })}
          </p>
        )}

        <SpecialistsSummary colony={colony} />

        <details className="rounded-lg border border-(--gray-200) bg-(--surface) px-2.5 py-2 text-[0.76rem] text-(--gray-700)">
          <summary className="cursor-pointer font-bold text-(--gray-900)">
            {t("population.howTitle")}
          </summary>
          <ul className="mt-2 mb-0 flex list-disc flex-col gap-1 pl-4 leading-snug">
            <li>
              <Trans t={t} i18nKey="population.howMax" components={{ strong: <strong /> }} />
            </li>
            <li>
              <Trans
                t={t}
                i18nKey="population.howGrowth"
                values={{ growth: formatPercent(POPULATION_GROWTH_PER_HOUR) }}
                components={{ strong: <strong /> }}
              />
            </li>
            <li>{t("population.howEnergy")}</li>
            <li>
              <Trans
                t={t}
                i18nKey="population.howFood"
                values={{
                  food: FOOD_PER_INHABITANT_PER_HOUR,
                  icon: RESOURCE_ICONS.food,
                  loss: formatPercent(STARVATION_LOSS_PER_HOUR),
                }}
                components={{ strong: <strong /> }}
              />
            </li>
            <li>
              <Trans
                t={t}
                i18nKey="population.howStaff"
                values={{ staff: economy.staffRequired }}
                components={{ strong: <strong /> }}
              />
            </li>
          </ul>
        </details>
      </div>
    </PlanetSection>
  );
}
