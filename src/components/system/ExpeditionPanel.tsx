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

/** "0,8 UA" within a system, "2,3 al" between systems. */
function formatDistance(travel: Travel): string {
  return `${travel.distance.toLocaleString(getLanguage(), { maximumFractionDigits: 1 })} ${travel.unit}`;
}

function describeBlocker(plan: ExpeditionPlan, user: User): string | null {
  const from = plan.from.planet.name;
  switch (plan.blocker) {
    case null:
      return null;
    case "noSpaceport":
      return `Construisez un spatioport sur ${from} pour lancer des expéditions d'ici.`;
    case "spaceportBusy":
      return `Le spatioport de ${from} est en chantier : attendez la fin des travaux ou partez d'une autre planète.`;
    case "samePlanet":
      return "C'est le point de départ.";
    case "occupied":
      return "Cette planète est déjà colonisée, ou une expédition est en route vers elle.";
    case "notOwned":
      return "Le cargo ne livre que vos propres planètes.";
    case "outOfRange":
      return `Hors de portée : ${formatDistance(plan.travel)}${plan.travel.isInterstellar ? `, dans le système ${plan.targetSystem.star.name}` : ""}. Il faut un spatioport de niveau ${plan.travel.requiredLevel} sur ${from} (niveau ${plan.level} aujourd'hui).`;
    case "colonists":
      return `Il faut plus de ${COLONISTS_PER_SHIP} habitants sur ${from} : ${COLONISTS_PER_SHIP} partent, au moins un reste.`;
    case "emptyCargo":
      return "Choisissez ce que le cargo emporte.";
    case "capacity":
      return `Le cargo emporte au plus ${formatAmount(plan.capacity)} unités.`;
    case "resources":
      return `Il vous manque ${formatResources(missingResources(user.getResources(plan.from), plan.cost))}.`;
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
                aria-label={`Charger le maximum de ${resourceLabel(type).toLowerCase()}`}
              >
                max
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
  const title = kind === "colonization" ? "🚀 Coloniser cette planète" : "📦 Envoyer un cargo";

  function launch() {
    if (!plan) return;
    if (launchExpedition(kind, plan.from.id, target.id, cargo)) {
      setSent({
        targetId: target.id,
        message:
          kind === "colonization"
            ? `Le vaisseau colonial est parti : arrivée dans ${formatWait(plan.travel.flightMs)}.`
            : `Le cargo est parti : livraison dans ${formatWait(plan.travel.flightMs)}.`,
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
          Départ
          <select
            className={inputClass}
            value={plan.from.id}
            onChange={(event) => setChosenFromId(event.target.value)}
          >
            {ports.map((colony) => (
              <option key={colony.id} value={colony.id}>
                {colony.planet.name} (spatioport niv. {colony.planet.levels.spaceport})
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
            <dt className="text-(--gray-500)">Départ</dt>
            <dd className="m-0 text-(--gray-900)">{plan.from.planet.name}</dd>
          </>
        )}
        <dt className="text-(--gray-500)">Distance</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">
          {formatDistance(plan.travel)}
          {plan.travel.isInterstellar ? " · vol interstellaire" : ""} · spatioport niv.{" "}
          {plan.travel.requiredLevel}
        </dd>
        <dt className="text-(--gray-500)">Vol</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">⏱️ {formatWait(plan.travel.flightMs)}</dd>
        <dt className="text-(--gray-500)">Coût</dt>
        <dd className="m-0 flex flex-wrap gap-x-2 font-(--mono)">
          {nonZeroResources(plan.cost).map(([resource, value]) => (
            <span
              key={resource}
              className={missing[resource] ? "text-(--red-dark)" : "text-(--gray-900)"}
              title={resource === "offlinium" ? "Carburant" : resourceLabel(resource)}
            >
              {formatAmount(value)} {RESOURCE_ICONS[resource]}
            </span>
          ))}
          {plan.colonists > 0 && <span className="text-(--gray-900)">{plan.colonists} 👥</span>}
        </dd>
        {kind === "colonization" && (
          <>
            <dt className="text-(--gray-500)">À l&apos;arrivée</dt>
            <dd className="m-0 text-(--gray-900)">
              {plan.colonists} colons, {formatResources(plan.cargo)} et un gouverneur
            </dd>
          </>
        )}
        {kind === "cargo" && (
          <>
            <dt className="text-(--gray-500)">Capacité</dt>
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
        {kind === "colonization" ? "Lancer la colonisation" : "Envoyer le cargo"}
      </button>
    </div>
  );
}
