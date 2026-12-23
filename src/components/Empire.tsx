import { BUILDINGS } from "../models/buildings";
import { getEmpireOverview, type EmpireConstruction } from "../models/empire";
import { formatCountdown } from "../utils/format";
import { DYSON_ENERGY_PER_STAGE, DYSON_STAGES } from "../utils/constants";
import {
  ENERGY_ICON,
  POPULATION_ICON,
  RESOURCE_ICONS,
  formatAmount,
} from "../models/resources";
import { useUser } from "../stores/userStore";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { resourceLabel } from "../i18n/labels";
import i18n from "i18next";
import { formatPercent } from "../utils/format";
import { buildingLevelLabel } from "../i18n/labels";

/** "+12/h", "−3/h": a rate per hour, rounded down to whole units. */
function formatRate(value: number): string {
  const whole = Math.trunc(value);
  if (whole === 0) return "0/h";
  return `${whole > 0 ? "+" : "−"}${formatAmount(Math.abs(whole))}/h`;
}

function Stat({
  icon,
  label,
  value,
  detail,
  isAlert = false,
}: {
  icon: string;
  label: string;
  value: string;
  detail?: string;
  isAlert?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-col gap-0.5 rounded-xl border px-3 py-2 ${
        isAlert
          ? "border-(--warning-border) bg-(--warning-bg) text-(--warning-text)"
          : "border-(--gray-200) bg-(--surface) text-(--gray-900)"
      }`}
    >
      <span className="text-[0.7rem] font-bold uppercase tracking-wide opacity-70">
        <span aria-hidden="true">{icon}</span> {label}
      </span>
      <span className="font-(--mono) text-[0.95rem] font-bold">{value}</span>
      {detail && <span className="text-[0.72rem] opacity-80">{detail}</span>}
    </div>
  );
}

/** What the planet is building and when it ends, or that its site is free. */
function ConstructionStatus({
  construction,
  now,
}: {
  construction: EmpireConstruction | null;
  now: number;
}) {
  if (!construction) {
    return (
      <p className="m-0 text-[0.78rem] text-(--gray-500)">
        <span aria-hidden="true">💤</span> {i18n.t("empire:siteFree")}
      </p>
    );
  }
  const building = BUILDINGS[construction.type];
  return (
    <p className="m-0 text-[0.78rem] font-bold text-(--gray-700)">
      <span aria-hidden="true">🏗️</span> {building.icon}{" "}
      {buildingLevelLabel(building.type, construction.targetLevel)}
      <span className="font-normal text-(--gray-600)">
        {" "}
        {i18n.t("empire:endsIn")}{" "}
        <span className="font-(--mono)">{formatCountdown(construction.endsAt - now)}</span>
      </span>
    </p>
  );
}

const grid = "grid w-full grid-cols-2 gap-2 max-[420px]:grid-cols-1";

/** Every planet side by side, and what they add up to. */
export default function Empire({
  onOpenPlanet,
}: {
  onOpenPlanet: (colonyId: string) => void;
}) {
  const user = useUser((state) => state.user);
  const { planets, totals } = getEmpireOverview(user);
  const foodNet = totals.foodPerHour - totals.foodEatenPerHour;

  return (
    <Card
      ariaLabel={i18n.t("empire:title")}
      title={i18n.t("empire:title")}
      subtitle={i18n.t("empire:subtitle")}
    >
      <section className="flex w-full flex-col gap-2.5" aria-labelledby="empire-total">
        <h3 id="empire-total" className="m-0 text-[0.95rem] font-extrabold text-(--gray-900)">
          {i18n.t("empire:total", { count: planets.length })}
        </h3>
        <div className={grid}>
          <Stat
            icon={RESOURCE_ICONS.metal}
            label={resourceLabel("metal")}
            value={formatAmount(totals.metal)}
            detail={formatRate(totals.metalPerHour)}
          />
          <Stat
            icon={RESOURCE_ICONS.food}
            label={resourceLabel("food")}
            value={formatAmount(totals.food)}
            detail={i18n.t("empire:food", {
              rate: formatRate(foodNet),
              produced: formatAmount(totals.foodPerHour),
              eaten: formatAmount(totals.foodEatenPerHour),
            })}
            isAlert={foodNet < 0}
          />
          <Stat
            icon={RESOURCE_ICONS.offlinium}
            label={resourceLabel("offlinium")}
            value={formatAmount(totals.offlinium)}
            detail={i18n.t("empire:offline", { rate: formatRate(totals.offliniumPerHour) })}
          />
          <Stat
            icon={ENERGY_ICON}
            label={i18n.t("empire:energy")}
            value={`${totals.energyBalance < 0 ? "−" : ""}${formatAmount(Math.abs(totals.energyBalance))}`}
            detail={i18n.t("empire:energyDetail")}
            isAlert={totals.energyBalance < 0}
          />
          <Stat
            icon={POPULATION_ICON}
            label={i18n.t("empire:population")}
            value={`${formatAmount(totals.population)} / ${formatAmount(totals.populationMax)}`}
          />
          {user.dysonMetal > 0 && (
            <Stat
              icon="☀️"
              label={i18n.t("empire:dyson")}
              value={i18n.t("empire:dysonStage", { stage: user.dyson.stage, stages: DYSON_STAGES })}
              detail={i18n.t("empire:dysonDetail", {
                percent: formatPercent(DYSON_ENERGY_PER_STAGE * user.dyson.stage),
              })}
            />
          )}
        </div>
      </section>

      {planets.map((planet) => {
        const energyDeficit = planet.energyBalance < 0;
        const net = planet.foodPerHour - planet.foodEatenPerHour;
        const metalFull = planet.metal >= planet.storageCapacity.metal;
        const foodFull = planet.food >= planet.storageCapacity.food;
        return (
          <section
            key={planet.id}
            className="flex w-full flex-col gap-2.5 border-t border-(--gray-100) pt-4"
            aria-labelledby={`empire-${planet.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3
                id={`empire-${planet.id}`}
                className="m-0 text-[0.95rem] font-extrabold text-(--gray-900)"
              >
                <span aria-hidden="true">🪐</span> {planet.name}
                {planet.isHome && (
                  <span className="ml-2 text-[0.7rem] font-bold text-(--gray-600)">
                    {i18n.t("empire:home")}
                  </span>
                )}
              </h3>
              <Button onClick={() => onOpenPlanet(planet.id)}>{i18n.t("empire:open")}</Button>
            </div>
            <ConstructionStatus construction={planet.construction} now={user.realTimeSettledAt} />
            {planet.feastEndsAt !== null && (
              <p className="m-0 text-[0.78rem] text-(--gray-700)">
                <span aria-hidden="true">🏮</span>{" "}
                {i18n.t("empire:feast", {
                  remaining: formatCountdown(planet.feastEndsAt - user.realTimeSettledAt),
                })}
              </p>
            )}
            <div className={grid}>
              <Stat
                icon={RESOURCE_ICONS.metal}
                label={resourceLabel("metal")}
                value={`${formatAmount(planet.metal)} / ${formatAmount(planet.storageCapacity.metal)}`}
                detail={
                  metalFull
                    ? i18n.t("empire:depotFull", { rate: formatRate(planet.metalPerHour) })
                    : formatRate(planet.metalPerHour)
                }
                isAlert={metalFull}
              />
              <Stat
                icon={RESOURCE_ICONS.food}
                label={resourceLabel("food")}
                value={`${formatAmount(planet.food)} / ${formatAmount(planet.storageCapacity.food)}`}
                detail={foodFull ? i18n.t("empire:depotFull", { rate: formatRate(net) }) : formatRate(net)}
                isAlert={foodFull || net < 0}
              />
              <Stat
                icon={ENERGY_ICON}
                label={i18n.t("empire:energy")}
                value={`${energyDeficit ? "−" : ""}${formatAmount(Math.abs(planet.energyBalance))}`}
                isAlert={energyDeficit}
              />
              <Stat
                icon={POPULATION_ICON}
                label={i18n.t("empire:population")}
                value={`${formatAmount(planet.population)} / ${formatAmount(planet.populationMax)}`}
              />
            </div>
          </section>
        );
      })}
    </Card>
  );
}
