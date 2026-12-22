import { useState } from "react";
import { useUser } from "../../stores/userStore";
import type { ExplorationPlan, User } from "../../models/user";
import { RESOURCE_ICONS, formatAmount, formatResources, missingResources } from "../../models/resources";
import { EXPLORATION_FUEL } from "../../utils/constants";
import { formatChance, formatWait } from "../../utils/format";
import i18n from "i18next";

function describeBlocker(plan: ExplorationPlan, user: User): string | null {
  switch (plan.blocker) {
    case null:
      return null;
    case "noSpaceport":
    case "spaceportBusy":
    case "busy":
      return i18n.t(`space:exploration.blockers.${plan.blocker}`, { from: plan.from.planet.name });
    case "resources":
      return i18n.t("space:exploration.blockers.resources", {
        missing: formatResources(missingResources(user.getResources(plan.from), plan.cost)),
      });
  }
}

/**
 * Once every survivor slot is taken, one more can be bought with the food of
 * the departure planet; otherwise a survivor found becomes a wreck.
 */
function RescueSlotOffer({ fromId }: { fromId: string }) {
  const user = useUser((state) => state.user);
  const unlockRescueSlot = useUser((state) => state.unlockRescueSlot);
  const slot = user.planRescueSlot(fromId);
  if (!slot.from) return null;
  const missing =
    slot.blocker === "food"
      ? formatResources(missingResources(user.getResources(slot.from), slot.cost))
      : null;

  return (
    <div className="flex flex-col gap-2 rounded-xl border border-(--gray-200) bg-(--surface) p-2.5">
      <p className="m-0 text-[0.74rem] leading-snug text-(--gray-700)">
        {i18n.t("space:exploration.slotsFull", { planet: slot.from.planet.name })}
      </p>
      {missing && (
        <p className="m-0 text-[0.74rem] leading-snug text-(--red-dark)">
          {i18n.t("space:exploration.missing", { missing })}
        </p>
      )}
      <button
        type="button"
        className="min-h-10 cursor-pointer rounded-[10px] border border-(--accent-border) bg-transparent px-3 text-[0.8rem] font-bold text-(--accent) disabled:cursor-not-allowed disabled:opacity-50"
        disabled={slot.blocker !== null}
        onClick={() => unlockRescueSlot(fromId)}
      >
        {i18n.t("space:exploration.unlockSlot", { slot: slot.slots, cost: formatResources(slot.cost) })}
      </button>
    </div>
  );
}

/** Sends a ship into the unknown from one of the player's spaceports. */
export default function ExplorationPanel() {
  const user = useUser((state) => state.user);
  const launchExploration = useUser((state) => state.launchExploration);
  const [chosenFromId, setChosenFromId] = useState<string | null>(null);

  const ports = user.colonies.filter((colony) => colony.planet.levels.spaceport > 0);
  const fromId =
    ports.find((colony) => colony.id === chosenFromId)?.id ??
    ports.find((colony) => colony.id === user.activeColonyId)?.id ??
    ports[0]?.id ??
    user.activeColonyId;
  const plan = user.planExploration(fromId);
  if (!plan) return null;

  const blocker = describeBlocker(plan, user);
  const rescued = user.rescuedNotables.length;

  return (
    <section
      className="flex w-full flex-col gap-2.5 rounded-2xl border border-(--accent-border) bg-(--accent-bg) p-3"
      aria-label={i18n.t("space:exploration.title")}
    >
      <h3 className="m-0 text-[0.95rem] font-extrabold text-(--gray-900)">{i18n.t("space:exploration.heading")}</h3>
      <p className="m-0 text-[0.76rem] leading-snug text-(--gray-700)">
        {i18n.t("space:exploration.intro")}
      </p>

      {ports.length > 1 && (
        <label className="flex flex-col gap-1 text-[0.72rem] font-bold text-(--gray-700)">
          {i18n.t("space:departure")}
          <select
            className="min-h-10 w-full rounded-[10px] border border-(--gray-200) bg-(--surface) px-2.5 font-(--mono) text-[0.85rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)"
            value={plan.from.id}
            onChange={(event) => setChosenFromId(event.target.value)}
          >
            {ports.map((colony) => (
              <option key={colony.id} value={colony.id}>
                {i18n.t(
                  colony.planet.levels.radar > 0
                    ? "space:exploration.portOption"
                    : "space:exploration.portOptionNoRadar",
                  {
                    planet: colony.planet.name,
                    radar: colony.planet.levels.radar,
                    spaceport: colony.planet.levels.spaceport,
                  },
                )}
              </option>
            ))}
          </select>
        </label>
      )}

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 text-[0.76rem]">
        <dt className="text-(--gray-500)">{i18n.t("space:departure")}</dt>
        <dd className="m-0 text-(--gray-900)">{plan.from.planet.name}</dd>
        <dt className="text-(--gray-500)">{i18n.t("space:exploration.return")}</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">⏱️ {formatWait(plan.flightMs)}</dd>
        <dt className="text-(--gray-500)">{i18n.t("space:expedition.fuel")}</dt>
        <dd
          className={`m-0 font-(--mono) ${plan.blocker === "resources" ? "text-(--red-dark)" : "text-(--gray-900)"}`}
        >
          {formatAmount(EXPLORATION_FUEL)} {RESOURCE_ICONS.offlinium}
        </dd>
        <dt className="text-(--gray-500)">{i18n.t("space:exploration.emptyReturn")}</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">
          {formatChance(plan.chances.nothing)}{" "}
          <span className="font-(--sans) text-(--gray-500)">
            {plan.radarLevel > 0
              ? i18n.t("space:exploration.radar", { level: plan.radarLevel })
              : i18n.t("space:exploration.noRadar")}
          </span>
        </dd>
        <dt className="text-(--gray-500)">{i18n.t("space:exploration.survivors")}</dt>
        <dd className="m-0 font-(--mono) text-(--gray-900)">
          {rescued} / {user.rescueSlots}
        </dd>
      </dl>

      {rescued >= user.rescueSlots && <RescueSlotOffer fromId={plan.from.id} />}

      {blocker && <p className="m-0 text-[0.74rem] leading-snug text-(--gray-700)">{blocker}</p>}
      <button
        type="button"
        className="min-h-10 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-3 text-[0.82rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-50"
        disabled={plan.blocker !== null}
        onClick={() => launchExploration(plan.from.id)}
      >
        {i18n.t("space:exploration.launch")}
      </button>
    </section>
  );
}
