import { SLOT_BASE_COST, SLOT_COST_FACTOR } from "../utils/constants";

/**
 * Room bought with food beyond the free slots, for the survivors of the
 * explorations and for the weekly inhabitants. Each kind counts its own slots;
 * the price of a slot only depends on its rank among those bought.
 */

/** Food for the next slot, once `unlockedSlots` were already bought. */
export function getSlotCost(unlockedSlots: number): number {
  return Math.round(SLOT_BASE_COST * SLOT_COST_FACTOR ** Math.max(0, unlockedSlots));
}

/** Food paid for the first `unlockedSlots` slots, added up. */
export function getSlotsValue(unlockedSlots: number): number {
  let total = 0;
  for (let slot = 0; slot < unlockedSlots; slot += 1) total += getSlotCost(slot);
  return total;
}
