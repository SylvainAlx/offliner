import { useUser } from "../../stores/userStore";
import {
  ENERGY_ICON,
  POPULATION_ICON,
  RESOURCE_ICONS,
  formatAmount,
} from "../../models/resources";
import { OFFLINIUM_PER_HOUR } from "../../utils/constants";
import { formatSigned } from "../../utils/format";
import PlanetSection from "../PlanetSection";
import { resourceLabel } from "../../i18n/labels";
import { useTranslation } from "react-i18next";
import { formatList, formatPercent } from "../../utils/format";
import i18n from "i18next";

const headingClass =
  "m-0 text-[0.68rem] font-black tracking-wider text-(--gray-500) uppercase";

function Group({
  title,
  aside,
  children,
}: {
  title: string;
  aside?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-(--gray-200) bg-(--surface) p-3">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <h4 className={headingClass}>{title}</h4>
        {aside}
      </div>
      <ul className="m-0 flex list-none flex-col gap-2.5 p-0">{children}</ul>
    </section>
  );
}

/** What comes in each hour: the figure first, its detail below. */
function Production({
  icon,
  label,
  value,
  detail,
  isLoss = false,
}: {
  icon: string;
  label: string;
  value: string;
  detail?: string;
  isLoss?: boolean;
}) {
  return (
    <li className="flex items-start gap-2">
      <span className="w-5 shrink-0 text-center" aria-hidden="true">
        {icon}
      </span>
      <div className="min-w-0 flex-1">
        <span className="block text-[0.8rem] text-(--gray-700)">{label}</span>
        {detail && <small className="block text-[0.7rem] text-(--gray-500)">{detail}</small>}
      </div>
      <strong
        className={`shrink-0 font-(--mono) text-[0.95rem] ${isLoss ? "text-(--red-dark)" : "text-(--gray-900)"}`}
      >
        {i18n.t("planet:balance.perHour", { value })}
      </strong>
    </li>
  );
}

/** A quantity against its limit, red when it holds the planet back. */
function Gauge({
  icon,
  label,
  value,
  max,
  isAlert,
}: {
  icon: string;
  label: string;
  value: number;
  max: number;
  isAlert: boolean;
}) {
  const share = max > 0 ? Math.min(1, value / max) : 1;
  const text = `${formatAmount(value)} / ${formatAmount(max)}`;
  return (
    <li className="flex flex-col gap-1">
      <div className="flex items-baseline gap-2">
        <span className="w-5 shrink-0 text-center" aria-hidden="true">
          {icon}
        </span>
        <span className="min-w-0 flex-1 text-[0.8rem] text-(--gray-700)">{label}</span>
        <strong
          className={`shrink-0 font-(--mono) text-[0.8rem] ${isAlert ? "text-(--red-dark)" : "text-(--gray-900)"}`}
        >
          {text}
        </strong>
      </div>
      <div
        className="ml-7 h-1.5 overflow-hidden rounded-full bg-(--gray-200)"
        role="meter"
        aria-label={label}
        aria-valuemin={0}
        aria-valuemax={max}
        aria-valuenow={Math.min(max, Math.floor(value))}
        aria-valuetext={text}
      >
        <div
          className={`h-full rounded-[inherit] ${isAlert ? "bg-(--red-primary)" : "bg-(--green-primary)"}`}
          style={{ width: `${share * 100}%` }}
        />
      </div>
    </li>
  );
}

/** How the planet is doing: production, running, capacity. */
export default function PlanetBalance() {
  const { t } = useTranslation("planet");
  const user = useUser((state) => state.user);
  const colony = user.activeColony;
  const economy = colony.economy;
  const population = Math.floor(colony.population);
  const foodBalance = economy.foodPerHour - economy.foodEatenPerHour;
  const isFull = (type: "metal" | "food") =>
    colony.resources[type] >= economy.storageCapacity[type];
  const warnings: string[] = [];
  if (economy.energyFactor < 1) {
    warnings.push(
      t("balance.energyLow", { factor: formatPercent(economy.energyFactor) }),
    );
  }
  if (economy.staffFactor < 1) {
    warnings.push(
      t("balance.staffLow", { population, jobs: economy.staffRequired }),
    );
  }
  // Food and growth are explained in the Population section.
  const full = (["metal", "food"] as const).filter(isFull);
  if (full.length > 0) {
    warnings.push(
      t("balance.depotFull", {
        resources: formatList(full.map((type) => resourceLabel(type).toLowerCase())),
      }),
    );
  }
  const isSlowed = economy.productionFactor < 1;

  return (
    <PlanetSection title={t("balance.title")}>
      {warnings.length > 0 && (
        <ul className="m-0 mb-3 flex list-none flex-col gap-1.5 p-0">
          {warnings.map((warning) => (
            <li
              key={warning}
              className="rounded-lg border border-(--warning-border) bg-(--warning-bg) px-2.5 py-2 text-[0.74rem] text-(--warning-text)"
            >
              ⚠️ {warning}
            </li>
          ))}
        </ul>
      )}
      <div className="flex flex-col gap-2.5">
        <Group title={t("balance.production")}>
          <Production
            icon={RESOURCE_ICONS.metal}
            label={resourceLabel("metal")}
            detail={
              economy.feastFactor > 1
                ? t("balance.feast", { bonus: formatPercent(economy.feastFactor - 1) })
                : undefined
            }
            value={formatSigned(economy.metalPerHour)}
          />
          <Production
            icon={RESOURCE_ICONS.food}
            label={resourceLabel("food")}
            detail={t("balance.food", {
              produced: formatAmount(economy.foodPerHour),
              eaten: formatAmount(economy.foodEatenPerHour),
            })}
            value={formatSigned(foodBalance)}
            // Less than one unit short shows as 0: not a loss to point out.
            isLoss={foodBalance <= -1}
          />
          {/* Every planet's laboratory counts: this is the player's rate. */}
          <Production
            icon={RESOURCE_ICONS.offlinium}
            label={t("balance.offlinium")}
            detail={t("balance.allPlanets")}
            value={formatSigned(OFFLINIUM_PER_HOUR * user.offliniumMultiplier)}
          />
        </Group>

        <Group
          title={t("balance.running")}
          aside={
            <span
              className={`rounded-full px-2 py-0.5 font-(--mono) text-[0.7rem] font-bold ${
                isSlowed ? "bg-(--red-bg) text-(--red-dark)" : "bg-(--green-bg) text-(--green-dark)"
              }`}
            >
              {t("balance.yield", { factor: formatPercent(economy.productionFactor) })}
            </span>
          }
        >
          <Gauge
            icon={ENERGY_ICON}
            label={t("balance.energy")}
            value={economy.energyProduced}
            max={economy.energyConsumed}
            isAlert={economy.energyFactor < 1}
          />
          <Gauge
            icon={POPULATION_ICON}
            label={t("balance.staff")}
            value={population}
            max={economy.staffRequired}
            isAlert={economy.staffFactor < 1}
          />
        </Group>

        <Group title={t("balance.capacity")}>
          {(["metal", "food"] as const).map((type) => (
            <Gauge
              key={type}
              icon={RESOURCE_ICONS[type]}
              label={t("balance.depot", { resource: resourceLabel(type).toLowerCase() })}
              value={colony.resources[type]}
              max={economy.storageCapacity[type]}
              isAlert={isFull(type)}
            />
          ))}
          <Gauge
            icon="🪐"
            label={t("balance.fields")}
            value={colony.planet.usedFields}
            max={colony.planet.fields}
            isAlert={colony.planet.freeFields <= 0}
          />
        </Group>
      </div>
    </PlanetSection>
  );
}
