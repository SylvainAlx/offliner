import { useState } from "react";
import { useUser } from "../../stores/userStore";
import ExpeditionPanel from "./ExpeditionPanel";
import i18n from "i18next";

const selectClass =
  "min-h-10 w-full rounded-[10px] border border-(--gray-200) bg-(--surface) px-2.5 font-(--mono) text-[0.85rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)";
const labelClass = "flex flex-col gap-1 text-[0.72rem] font-bold text-(--gray-700)";

/**
 * Sends metal and food from one of the player's planets to another: the
 * departure is picked first, then a destination among the other planets.
 */
export default function CargoPanel({
  targetId,
  onTargetChange,
}: {
  /** The destination picked, a planet of the star map; null before any pick. */
  targetId: string | null;
  onTargetChange: (targetId: string | null) => void;
}) {
  const user = useUser((state) => state.user);
  const [chosenFromId, setChosenFromId] = useState<string | null>(null);

  const ports = user.colonies.filter((colony) => colony.planet.levels.spaceport > 0);
  // A destination picked from the star map cannot also be the departure.
  const senders = ports.filter((colony) => colony.systemPlanetId !== targetId);
  const from =
    senders.find((colony) => colony.id === chosenFromId) ??
    senders.find((colony) => colony.id === user.activeColonyId) ??
    senders[0];
  const destinations = user.colonies.filter((colony) => colony.id !== from?.id);
  const destination =
    destinations.find((colony) => colony.systemPlanetId === targetId) ??
    destinations.find((colony) => colony.id !== user.activeColonyId) ??
    destinations[0];
  const target = destination && user.getSystemPlanet(destination);

  if (!from || !target) {
    return (
      <p className="m-0 w-full rounded-xl border border-dashed border-(--accent-border) bg-(--accent-bg) p-3 text-[0.78rem] leading-snug text-(--gray-700)">
        <span aria-hidden="true">📦</span> {i18n.t("space:cargoNoColony")}
      </p>
    );
  }

  function chooseDeparture(colonyId: string) {
    setChosenFromId(colonyId);
    // Leaving from the destination: another one has to be taken.
    if (colonyId === destination.id) onTargetChange(null);
    else onTargetChange(target?.id ?? null);
  }

  return (
    <ExpeditionPanel
      target={target}
      departure={{
        colonyId: from.id,
        fields: (
          <>
            <label className={labelClass}>
              {i18n.t("space:departure")}
              <select
                className={selectClass}
                value={from.id}
                onChange={(event) => chooseDeparture(event.target.value)}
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
            <label className={labelClass}>
              {i18n.t("space:destination")}
              <select
                className={selectClass}
                value={target.id}
                onChange={(event) => {
                  // The departure stays as shown, even if it was not picked.
                  setChosenFromId(from.id);
                  onTargetChange(event.target.value);
                }}
              >
                {destinations.map((colony) => (
                  <option key={colony.id} value={colony.systemPlanetId ?? ""}>
                    {colony.planet.name}
                  </option>
                ))}
              </select>
            </label>
          </>
        ),
      }}
    />
  );
}
