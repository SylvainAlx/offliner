import { useEffect, useState } from "react";
import { useUser } from "../stores/userStore";
import { getPadAnimation, type PadAnimation } from "../utils/surfaceEffects";

/**
 * The ships away from each colony the last time its pad was looked at. Kept
 * for the visit: ships are launched from another tab than the planet.
 */
const lastSeen = new Map<string, string[]>();

export interface ShipPad {
  /** A ship left from here and is not done yet: the pad is empty. */
  isAway: boolean;
  /** To play once; `key` changes each time there is something new to play. */
  animation: { kind: PadAnimation; key: string } | null;
}

export function useShipPad(colonyId: string): ShipPad {
  const expeditions = useUser((state) => state.user.expeditions);
  const now = useUser((state) => state.user.realTimeSettledAt);
  const away = expeditions.filter((expedition) => expedition.fromColonyId === colonyId);
  const awayIds = away.map((expedition) => expedition.id).join(" ");
  const seen = `${colonyId} ${awayIds}`;

  // Worked out during the render (not in an effect), so that a landing ship is
  // never seen on the pad before it lands.
  const [pad, setPad] = useState<{ seen: string; animation: ShipPad["animation"] }>({
    seen: "",
    animation: null,
  });
  if (pad.seen !== seen) {
    const kind = getPadAnimation(lastSeen.get(colonyId) ?? null, away, now);
    setPad({ seen, animation: kind ? { kind, key: `${seen} ${kind}` } : null });
  }

  useEffect(() => {
    lastSeen.set(colonyId, awayIds ? awayIds.split(" ") : []);
  }, [colonyId, awayIds]);

  return { isAway: away.length > 0, animation: pad.animation };
}
