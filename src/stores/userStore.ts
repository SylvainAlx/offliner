import { create } from "zustand";
import { User, type ColonyCompletedConstruction, type SignalReception } from "../models/user";
import type { SentSignal } from "../models/signal";
import type { ExchangeResource } from "../models/exchange";
import type { Colony } from "../models/colony";
import type { ExpeditionCargo, TravelKind } from "../models/expedition";
import type { BuildingType } from "../models/buildings";
import type { NationIdentity } from "../models/nation";
import type { NotableChanges } from "../models/notable";
import { buildAbsenceReport, type AbsenceReport } from "../models/absenceReport";
import { userRepository } from "../services/userRepository";
import { useBackup } from "./backupStore";
import { ABSENCE_REPORT_MIN_MS, AUTOSAVE_INTERVAL_MS } from "../utils/constants";
import { sanitizeName } from "../utils/sanitize";

export interface UserStore {
  user: User;
  isHydrated: boolean;
  /** Levels reached since the app was opened, newest last. */
  completedConstructions: ColonyCompletedConstruction[];
  /** The game as it was when the player left, until the report can be told. */
  pendingAbsence: User | null;
  /** What happened during the last absence, until the player has read it. */
  absenceReport: AbsenceReport | null;
  dismissAbsenceReport: () => void;
  hydrate: () => Promise<User>;
  updateName: (name: string) => void;
  renamePlanet: (name: string) => boolean;
  /** Names the star of a system the player can reach. */
  renameStar: (systemId: string, name: string) => boolean;
  /** Shows another of the player's planets. */
  setActiveColony: (id: string) => boolean;
  /** Exchanges Offlinium for metal or food on the planet shown; returns the units received. */
  exchangeOfflinium: (resource: ExchangeResource, offlinium: number) => number;
  /** Gives a feast on the planet shown, paid with its food. */
  giveFeast: () => boolean;
  /** Founds the nation, or changes its identity. */
  updateNation: (identity: NationIdentity) => boolean;
  /** Gives metal of the planet shown to the Dyson sphere; returns the metal given. */
  contributeToDyson: (metal: number) => number;
  /** Sends a radar signal, signed by the planet's leader; returns it with its code, or null. */
  emitSignal: (colonyId: string, message: string) => SentSignal | null;
  /** Decodes a code captured by the radar and keeps a new signal. */
  receiveSignal: (code: string) => SignalReception;
  deleteReceivedSignal: (id: string) => boolean;
  /** Sends an expedition from a colony's spaceport to a planet of the system. */
  launchExpedition: (
    kind: TravelKind,
    fromColonyId: string,
    targetId: string,
    cargo?: ExpeditionCargo,
  ) => boolean;
  /** Sends an exploration of the unknown from a colony's spaceport. */
  launchExploration: (fromColonyId: string) => boolean;
  /** Buys one more survivor slot with the food of a colony. */
  unlockRescueSlot: (colonyId: string) => boolean;
  /** Buys one more weekly inhabitant slot with the food of a colony. */
  unlockWeeklySlot: (colonyId: string) => boolean;
  updateNotable: (id: string, changes: NotableChanges) => boolean;
  /** Claims the Offlinium of an unlocked achievement; returns what was received. */
  claimAchievement: (id: string) => number;
  claimAllAchievements: () => number;
  /** Sends a weekly inhabitant to live on another planet of the player. */
  assignNotable: (id: string, colonyId: string) => boolean;
  /** Brings the game up to date with both clocks. Called every second. */
  tick: (now: number) => void;
  startConstruction: (type: BuildingType) => boolean;
  cancelConstruction: () => boolean;
  /** Takes a building of the planet shown back one level, refunding that level. */
  demolishBuilding: (type: BuildingType) => boolean;
  speedUpConstruction: (ms: number) => boolean;
  openPeriodIfNeeded: (startTs: number) => void;
  closeAnyOpenPeriod: (endTs: number) => void;
  resetPeriods: () => void;
  saveUser: () => Promise<void>;
  importFromSnapshot: (snapshot: unknown) => Promise<void>;
  resetAll: () => Promise<void>;
  touchOpenPeriod: (now: number) => boolean;
  resolveUnconfirmedGaps: (stayedOffline: boolean) => void;
  syncWithStorage: (online: boolean, now: number) => User;
}

// Every write to the profile goes through this queue, in the order the state
// changed, so an older state can never overwrite a newer one (import, reset).
let writeQueue = Promise.resolve();
let lastSavedAt = 0;

function persist(user: User): Promise<void> {
  lastSavedAt = Date.now();
  writeQueue = writeQueue
    .then(() => userRepository.save(user))
    .catch((error: unknown) => {
      console.error("Error saving user data:", error);
    });

  return writeQueue;
}

/** Offline time credited so far, as the app can see it at `now`. */
function totalOfflineAt(user: User, now: number): number {
  return user.periodList.computeTotalMs(now);
}

/**
 * Records the time the app could not observe since the profile was saved (it
 * becomes a gap to confirm), closes a period left open if the app starts
 * online, then catches up with the real time spent away.
 */
function prepareLoadedUser(user: User, now: number, online: boolean): User {
  user.periodList.recordObservation(now);
  if (online) user.closeOfflinePeriod(now);
  const totalOfflineMs = totalOfflineAt(user, now);
  user.settledOfflineMs = Math.min(user.settledOfflineMs, totalOfflineMs);
  user.advance(now, totalOfflineMs);
  return user;
}

function isNavigatorOnline(): boolean {
  return typeof navigator !== "undefined" ? navigator.onLine : true;
}

/**
 * The report waits for the answer to the question about unobserved time: the
 * Offlinium of that time is only credited once it is answered.
 */
function absenceState(
  base: User,
  user: User,
): Pick<UserStore, "pendingAbsence" | "absenceReport"> {
  if (user.periodList.unconfirmedGaps.length > 0) {
    return { pendingAbsence: base, absenceReport: null };
  }
  return { pendingAbsence: null, absenceReport: buildAbsenceReport(base, user) };
}

export const useUser = create<UserStore>((set, get) => {
  /**
   * Applies `change` to an up-to-date copy of the user, then saves. Returns
   * what `change` returned; nothing is kept when it returns false.
   */
  function update(change: (user: User, now: number) => boolean): boolean {
    const now = Date.now();
    const next = get().user.clone();
    const completed = next.advance(now, totalOfflineAt(next, now));
    if (!change(next, now)) {
      if (completed.length > 0) commit(next, completed);
      return false;
    }
    // A construction sped up to its end completes at once.
    completed.push(...next.advance(now, totalOfflineAt(next, now)));
    commit(next, completed);
    return true;
  }

  function commit(next: User, completed: ColonyCompletedConstruction[]): void {
    set({
      user: next,
      completedConstructions:
        completed.length > 0
          ? [...get().completedConstructions, ...completed]
          : get().completedConstructions,
    });
    void persist(next);
  }

  /**
   * What the report needs once `next` replaces `previous`: a long gap between
   * the two (device asleep with the app open, page hidden) starts a report,
   * and a report already waiting is made again with the newest state.
   */
  function absencePatch(
    previous: User,
    next: User,
    now: number,
  ): Partial<Pick<UserStore, "pendingAbsence" | "absenceReport">> {
    const { pendingAbsence, absenceReport } = get();
    const isAway = now - previous.realTimeSettledAt >= ABSENCE_REPORT_MIN_MS;
    const base = pendingAbsence ?? (isAway && absenceReport === null ? previous : null);
    return base ? absenceState(base, next) : {};
  }

  return {
    user: new User(),
    isHydrated: false,
    completedConstructions: [],
    pendingAbsence: null,
    absenceReport: null,

    dismissAbsenceReport: () => set({ absenceReport: null }),

    hydrate: async () => {
      const loaded = await userRepository.load();
      // Prepared in place: the game as the player left it is kept apart.
      const base = loaded.clone();
      const user = prepareLoadedUser(loaded, Date.now(), isNavigatorOnline());

      set({ user, isHydrated: true, ...absenceState(base, user) });
      await persist(user);
      return user;
    },

    updateName: (name) => {
      const sanitizedName = sanitizeName(name);
      if (!sanitizedName) return;
      update((user) => {
        user.name = sanitizedName;
        return true;
      });
    },

    renamePlanet: (name) => update((user) => user.renamePlanet(name)),

    renameStar: (systemId, name) => update((user) => user.renameStar(systemId, name)),

    setActiveColony: (id) => update((user) => user.setActiveColony(id)),

    exchangeOfflinium: (resource, offlinium) => {
      let received = 0;
      update((user) => {
        received = user.exchangeOfflinium(resource, offlinium);
        return received > 0;
      });
      return received;
    },

    giveFeast: () => update((user, now) => user.giveFeast(now)),

    updateNation: (identity) => update((user, now) => user.updateNation(identity, now)),

    contributeToDyson: (metal) => {
      let given = 0;
      update((user) => {
        given = user.contributeToDyson(metal);
        return given > 0;
      });
      return given;
    },

    emitSignal: (colonyId, message) => {
      let sent: SentSignal | null = null;
      update((user, now) => {
        sent = user.emitSignal(colonyId, message, now);
        return sent !== null;
      });
      return sent;
    },

    receiveSignal: (code) => {
      let reception: SignalReception = { status: "noRadar" };
      update((user, now) => {
        reception = user.receiveSignal(code, now);
        return reception.status === "received";
      });
      return reception;
    },

    deleteReceivedSignal: (id) => update((user) => user.deleteReceivedSignal(id)),

    launchExpedition: (kind, fromColonyId, targetId, cargo) =>
      update((user, now) => user.launchExpedition(kind, fromColonyId, targetId, now, cargo)),

    launchExploration: (fromColonyId) =>
      update((user, now) => user.launchExploration(fromColonyId, now)),

    unlockRescueSlot: (colonyId) => update((user) => user.unlockRescueSlot(colonyId)),

    unlockWeeklySlot: (colonyId) => update((user) => user.unlockWeeklySlot(colonyId)),

    updateNotable: (id, changes) => update((user) => user.updateNotable(id, changes)),
    assignNotable: (id, colonyId) => update((user) => user.assignNotable(id, colonyId)),

    claimAchievement: (id) => {
      let received = 0;
      update((user) => {
        received = user.claimAchievement(id);
        return received > 0;
      });
      return received;
    },

    claimAllAchievements: () => {
      let received = 0;
      update((user) => {
        received = user.claimAllAchievements();
        return received > 0;
      });
      return received;
    },

    saveUser: () => persist(get().user),

    tick: (now) => {
      const previous = get().user;
      const next = previous.clone();
      const completed = next.advance(now, totalOfflineAt(next, now));
      set({
        user: next,
        completedConstructions:
          completed.length > 0
            ? [...get().completedConstructions, ...completed]
            : get().completedConstructions,
        ...absencePatch(previous, next, now),
      });
      if (completed.length > 0 || Date.now() - lastSavedAt >= AUTOSAVE_INTERVAL_MS) {
        void persist(next);
      }
    },

    startConstruction: (type) => {
      const started = update((user, now) => user.startConstruction(type, now));
      // Once the player has invested in the game, ask the browser to keep it.
      if (started) void useBackup.getState().requestProtection();
      return started;
    },

    cancelConstruction: () => update((user) => user.cancelConstruction()),

    demolishBuilding: (type) => update((user) => user.demolishBuilding(type)),

    speedUpConstruction: (ms) =>
      update((user, now) => user.speedUpConstruction(ms, now)),

    openPeriodIfNeeded: (startTs) => {
      update((user) => {
        user.openOfflinePeriod(startTs);
        return true;
      });
    },

    closeAnyOpenPeriod: (endTs) => {
      update((user) => {
        user.closeOfflinePeriod(endTs);
        return true;
      });
    },

    // Starts the offline counter again; what it already produced is kept.
    resetPeriods: () => {
      update((user) => {
        user.periodList.clearPeriods();
        user.settledOfflineMs = 0;
        return true;
      });
    },

    importFromSnapshot: async (snapshot) => {
      const user = new User();
      user.loadFromSnapshot(snapshot);

      // The time between the export and the import was not observed by this
      // device: an exported open period ends at its last observation.
      const lastSeen = user.periodList.openPeriodLastSeen;
      if (lastSeen !== null) user.closeOfflinePeriod(lastSeen);
      const now = Date.now();
      user.settledOfflineMs = Math.min(user.settledOfflineMs, totalOfflineAt(user, now));
      user.advance(now, totalOfflineAt(user, now));

      set({
        user,
        isHydrated: true,
        completedConstructions: [],
        pendingAbsence: null,
        absenceReport: null,
      });
      await persist(user);
    },

    resetAll: async () => {
      const user = new User();
      set({
        user,
        isHydrated: true,
        completedConstructions: [],
        pendingAbsence: null,
        absenceReport: null,
      });
      await persist(user);
    },

    // Records, at most every OPEN_PERIOD_HEARTBEAT_MS, that the device is still
    // seen offline. A long silence between two records (device asleep with the
    // app open) becomes a gap to confirm.
    touchOpenPeriod: (now) => {
      if (!get().user.periodList.needsHeartbeat(now)) return false;

      const next = get().user.clone();
      if (!next.periodList.recordObservation(now)) return false;
      set({ user: next });
      void persist(next);
      return true;
    },

    // The player's answer to "did you stay offline while the app could not see it?".
    resolveUnconfirmedGaps: (stayedOffline) => {
      if (get().user.periodList.unconfirmedGaps.length === 0) return;
      update((user) => {
        user.periodList.resolveUnconfirmedGaps(stayedOffline);
        return true;
      });
      // The question is answered: the report waiting for it can be told.
      const { pendingAbsence, user } = get();
      if (pendingAbsence) set(absenceState(pendingAbsence, user));
    },

    // Called when the page is hidden or shown again.
    syncWithStorage: (online, now) => {
      const previous = get().user;
      const user = previous.clone();
      user.periodList.recordObservation(now);
      if (online) user.closeOfflinePeriod(now);
      user.advance(now, totalOfflineAt(user, now));
      set({ user, ...absencePatch(previous, user, now) });
      void persist(user);
      return user;
    },
  };
});

/** The planet the player is looking at (Planète and Habitants sections). */
export function useActiveColony(): Colony {
  return useUser((state) => state.user.activeColony);
}
