import { useState, type ReactNode } from "react";
import { useUser } from "../../stores/userStore";
import type { User, ExpeditionPlan } from "../../models/user";
import type { SystemPlanet } from "../../models/starSystem";
import type { ExpeditionCargo, TravelKind } from "../../models/expedition";
import {
  RESOURCE_ICONS,
  formatAmount,
  formatResources,
  missingResources,
  nonZeroResources,
} from "../../models/resources";
import { COLONISTS_PER_SHIP } from "../../utils/constants";
import { formatWait } from "../../utils/format";
import type { Travel } from "../../models/expedition";
import { getLanguage } from "../../i18n/locale";
import { resourceLabel } from "../../i18n/labels";
import i18n from "i18next";

/** "0,8 UA" within a system, "2,3 al" between systems. */
function formatDistance(travel: Travel): string {
  const value = travel.distance.toLocaleString(getLanguage(), { maximumFractionDigits: 1 });
  return i18n.t(travel.unit === "UA" ? "space:units.au" : "space:units.ly", { value });
}

function describeBlocker(plan: ExpeditionPlan, user: User): string | null {
  const from = plan.from.planet.name;
  switch (plan.blocker) {
    case null:
      return null;
    case "noSpaceport":
    case "spaceportBusy":
    case "samePlanet":
    case "occupied":
    case "notOwned":
    case "emptyCargo":
      return i18n.t(`space:expedition.blockers.${plan.blocker}`, { from });
    case "outOfRange":
      return i18n.t(
        plan.travel.isInterstellar
          ? "space:expedition.blockers.outOfRangeSystem"
          : "space:expedition.blockers.outOfRange",
        {
          distance: formatDistance(plan.travel),
          star: plan.targetSystem.star.name,
          required: plan.travel.requiredLevel,
          from,
          level: plan.level,
        },
      );
    case "colonists":
      return i18n.t("space:expedition.blockers.colonists", { colonists: COLONISTS_PER_SHIP, from });
    case "capacity":
      return i18n.t("space:expedition.blockers.capacity", { capacity: formatAmount(plan.capacity) });
    case "resources":
      return i18n.t("space:expedition.blockers.resources", {
        missing: formatResources(missingResources(user.getResources(plan.from), plan.cost)),
      });
  }
}

const inputClass =
  "min-h-10 w-full rounded-[10px] border border-(--gray-200) bg-(--surface) px-2.5 font-(--mono) text-[0.85rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)";

function CargoInputs({
  cargo,
  available,
  capacity,
  onChange,
}: {
  cargo: ExpeditionCargo;
  available: ExpeditionCargo;
  capacity: number;
  onChange: (cargo: ExpeditionCargo) => void;
}) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {(["metal", "food"] as const).map((type) => {
        const other = type === "metal" ? cargo.food : cargo.metal;
        const max = Math.max(0, Math.min(Math.floor(available[type]), capacity - other));
        return (
          <label key={type} className="flex flex-col gap-1 text-[0.72rem] font-bold text-(--gray-700)">
            <span>
              {RESOURCE_ICONS[type]} {resourceLabel(type)}
            </span>
            <span className="flex gap-1">
              <input
                type="number"
                inputMode="numeric"
                min={0}
                step={100}
                className={inputClass}
                value={cargo[type] || ""}
                placeholder="0"
                onChange={(event) =>
                  onChange({ ...cargo, [type]: Math.max(0, Math.floor(Number(event.target.value) || 0)) })
                }
              />
              <button
                type="button"
                className="min-h-10 shrink-0 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--gray-50) px-2 text-[0.7rem] font-bold text-(--gray-700) hover:bg-(--gray-100)"
                onClick={() => onChange({ ...cargo, [type]: max })}
                aria-label={i18n.t("space:expedition.loadMax", { resource: resourceLabel(type).toLowerCase() })}
              >
                {i18n.t("space:expedition.max")}
              </button>
            </span>
          </label>
        );
      })}
    </div>
  );
}

/**
 * Sends a ship from one of the player's spaceports to `target`: colonists to a
 * free planet (star map), a cargo to one of their own (flights).
 */
export default function ExpeditionPanel({
  target,
  departure,
}: {
  target: SystemPlanet;
  /** Set when the caller picks the departure, with its own fields for it. */
  departure?: { colonyId: string; fields: ReactNode };
}) {
  const user = useUser((state) => state.user);
  const launchExpedition = useUser((state) => state.launchExpedition);
  const [cargo, setCargo] = useState<ExpeditionCargo>({ metal: 0, food: 0 });
  const [chosenFromId, setChosenFromId] = useState<string | null>(null);
  // The confirmation stays with its destination.
  const [sent, setSent] = useState<{ targetId: string; message: string } | null>(null);
  const launched = sent?.targetId === target.id ? sent.message : null;

  const destination = user.getColonyAt(target.id);
  const kind: TravelKind = destination ? "cargo" : "colonization";
  // Departure: a planet with a spaceport, the one shown first if it has one.
  const ports = user.colonies.filter(
    (colony) => colony.planet.levels.spaceport > 0 && colony.systemPlanetId !== target.id,
  );
  const fromId =
    departure?.colonyId ??
    ports.find((colony) => colony.id === chosenFromId)?.id ??
    ports.find((colony) => colony.id === user.activeColonyId)?.id ??
    ports[0]?.id ??
    // No spaceport yet: the plan says where to build one.
    (user.activeColony.systemPlanetId !== target.id
      ? user.activeColonyId
      : user.colonies.find((colony) => colony.systemPlanetId !== target.id)?.id) ??
    user.activeColonyId;
  const plan = user.planExpedition(kind, fromId, target.id, cargo);

  if (!plan || plan.blocker === "samePlanet") return null;

  const blocker = describeBlocker(plan, user);
  if (plan.blocker === "noSpaceport") {
    return (
      <p className="m-0 rounded-xl border border-dashed border-(--accent-border) bg-(--accent-bg) p-3 text-[0.78rem] leading-snug text-(--gray-700)">
        {blocker}
      </p>
    );
  }
  const available = user.getResources(plan.from);
  const missing = missingResources(available, plan.cost);
  const title = i18n.t(kind === "colonization" ? "space:expedition.colonize" : "space:expedition.sendCargo");

  function launch() {
    if (!plan) return;
    if (launchExpedition(kind, plan.from.id, target.id, cargo)) {
      setSent({
        targetId: target.id,
        message:
          kind === "colonization"
            ? i18n.t("space:expedition.colonyShipLeft", { time: formatWait(plan.travel.flightMs) })
            : i18n.t("space:expedition.cargoLeft", { time: formatWait(plan.travel.flightMs) }),
      });
      setCargo({ metal: 0, food: 0 });
    }
  }

  return (
    <div className="flex flex-col gap-2.5 rounded-xl border border-(--accent-border) bg-(--accent-bg) p-3">
      <strong className="text-[0.88rem] text-(--gray-900)">{title}</strong>

      {departure?.fields}

      {!departure && ports.length > 1 && (
        <label className="flex flex-col gap-1 text-[0.72rem] font-bold text-(--gray-700)">
          {i18n.t("space:departure")}
          <select
            className={inputClass}
            value={plan.from.id}
            onChange={(event) => setChosenFromId(event.target.value)}
          >
            {ports.map((colony) => (
              <option key={colony.id} value={colony.id}>
                {i18n.t("space:portOption", {
                  planet: colony.planet.name,
                  level: colony.planet.levels.spaceport,
                })}
              </option>
            ))}
          </select>
        </label>
      )}

      {kind === "cargo" && (
        <CargoInputs
          cargo={cargo}
          available={plan.from.resources}
          capacity={plan.capacity}
          onChange={(next) => {
            setCargo(next);
            setSent(null);
          }}
        />
      )}

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.76rem]">
        {!departure && (
          <>
            <dt className="text-(--gray-500)">{i18n.t("space:departure")}</dt>
            <dd className="m-0 text-(--gray-900)">{plan.from.planet.name}</dd>
          </>
        )}
        <dt className="text-(--gray-500)">{i18n.t("space:expedition.distance")}</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">
          {i18n.t(
            plan.travel.isInterstellar ? "space:expedition.rangeInterstellar" : "space:expedition.range",
            { distance: formatDistance(plan.travel), level: plan.travel.requiredLevel },
          )}
        </dd>
        <dt className="text-(--gray-500)">{i18n.t("space:expedition.flight")}</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">⏱️ {formatWait(plan.travel.flightMs)}</dd>
        <dt className="text-(--gray-500)">{i18n.t("space:expedition.cost")}</dt>
        <dd className="m-0 flex flex-wrap gap-x-2 font-(--mono)">
          {nonZeroResources(plan.cost).map(([resource, value]) => (
            <span
              key={resource}
              className={missing[resource] ? "text-(--red-dark)" : "text-(--gray-900)"}
              title={resource === "offlinium" ? i18n.t("space:expedition.fuel") : resourceLabel(resource)}
            >
              {formatAmount(value)} {RESOURCE_ICONS[resource]}
            </span>
          ))}
          {plan.colonists > 0 && <span className="text-(--gray-900)">{plan.colonists} 👥</span>}
        </dd>
        {kind === "colonization" && (
          <>
            <dt className="text-(--gray-500)">{i18n.t("space:expedition.onArrival")}</dt>
            <dd className="m-0 text-(--gray-900)">
              {i18n.t("space:expedition.arrivalContent", {
                colonists: plan.colonists,
                cargo: formatResources(plan.cargo),
              })}
            </dd>
          </>
        )}
        {kind === "cargo" && (
          <>
            <dt className="text-(--gray-500)">{i18n.t("space:expedition.capacityLabel")}</dt>
            <dd className="m-0 font-(--mono) text-(--gray-900)">
              {formatAmount(cargo.metal + cargo.food)} / {formatAmount(plan.capacity)}
            </dd>
          </>
        )}
      </dl>

      {blocker && !(plan.blocker === "emptyCargo" && launched) && (
        <p className="m-0 text-[0.74rem] leading-snug text-(--gray-700)">{blocker}</p>
      )}
      {launched && (
        <p className="m-0 text-[0.74rem] font-bold text-(--green-dark)" role="status">
          {launched}
        </p>
      )}
      <button
        type="button"
        className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-3 text-[0.82rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-50"
        disabled={plan.blocker !== null}
        onClick={launch}
      >
        {kind === "colonization"
          ? i18n.t("space:expedition.launchColonization")
          : i18n.t("space:expedition.launchCargo")}
      </button>
    </div>
  );
}
