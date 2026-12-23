import { PeriodList } from "./periodList";
import {
  applyNotableChanges,
  countWeeksSince,
  createLeader,
  createRescuedNotable,
  createWeeklyNotable,
  loadNotables,
  type Notable,
  type NotableChanges,
} from "./notable";
import { Planet } from "./planet";
import { Colony } from "./colony";
import { advanceRealTime, type CompletedConstruction } from "./economy";
import {
  getCargoCapacity,
  getGalaxy,
  getTravel,
  getTravelFuel,
  isExpeditionKind,
  loadExpeditions,
  UNKNOWN_TARGET_ID,
  type Expedition,
  type ExpeditionCargo,
  type ExpeditionKind,
  type Travel,
  type TravelKind,
} from "./expedition";
import {
  drawExploration,
  getExplorationChances,
  isExplorationDiscovery,
  type ExplorationChances,
  type ExplorationDiscovery,
} from "./exploration";
import { getSlotCost } from "./slots";
import type { Galaxy, GalaxySystem, StarNames, StarSystem, SystemPlanet } from "./starSystem";
import {
  getExchangeAmount,
  getExchangeQuote,
  type ExchangeQuote,
  type ExchangeResource,
} from "./exchange";
import {
  countSpecialists,
  getSpecialtyFactor,
  SPECIALTY_BONUS,
} from "./specialty";
import { giveFeast } from "./feast";
import { foundNation, loadNation, type Nation, type NationIdentity } from "./nation";
import { getScore } from "./score";
import {
  getAchievementReward,
  loadAchievementRecords,
  recordUnlockedAchievements,
  type AchievementRecords,
} from "./achievement";
import {
  BUILDINGS,
  getBuildingCost,
  getRadarMessageLength,
  isAtMaxLevel,
  isBuildingLocked,
  type BuildingType,
} from "./buildings";
import {
  decodeSignal,
  encodeSignal,
  loadSignals,
  type RadarSignal,
  type ReceivedSignal,
  type SentSignal,
  type SignalError,
} from "./signal";
import { getPlanetKind } from "./planet";
import { hasResources, type ResourceAmounts, type Resources } from "./resources";
import {
  COLONISTS_PER_SHIP,
  COLONIZATION_COST,
  COLONY_STARTING_RESOURCES,
  EXPLORATION_DURATION_MS,
  EXPLORATION_FUEL,
  BASE_RESCUE_SLOTS,
  BASE_WEEKLY_SLOTS,
  NOTABLE_INTERVAL_MS,
  OFFLINIUM_DELIVERY_INTERVAL,
  SPEED_UP_MS_PER_OFFLINIUM,
  STARTING_POPULATION,
  STARTING_RESOURCES,
  DYSON_SPACEPORT_LEVEL,
} from "../utils/constants";
import {
  isFiniteNumber,
  isNonNegativeNumber,
  isRecord,
  sanitizeId,
  sanitizeName,
} from "../utils/sanitize";

import {
  DYSON_TOTAL_COST,
  getDysonEnergyFactor,
  getDysonProgress,
  type DysonProgress,
} from "./dyson";
/** Why a building level cannot be started right now. */
export type ConstructionBlocker = "maxLevel" | "elsewhere" | "locked" | "busy" | "noField" | "resources" | null;

/** Why a level cannot be demolished: nothing built, or the level is being built. */
export type DemolitionBlocker = "notBuilt" | "underConstruction" | null;

/** A level reached, and on which planet. */
export interface ColonyCompletedConstruction extends CompletedConstruction {
  colonyId: string;
}

/** Why an expedition cannot leave right now. */
export type ExpeditionBlocker =
  | "noSpaceport"
  | "spaceportBusy"
  | "samePlanet"
  | "occupied"
  | "notOwned"
  | "outOfRange"
  | "colonists"
  | "emptyCargo"
  | "capacity"
  | "resources"
  | null;

/** Everything about an expedition before it leaves. */
export interface ExpeditionPlan {
  kind: TravelKind;
  from: Colony;
  target: SystemPlanet;
  /** The destination's system. */
  targetSystem: GalaxySystem;
  /** Distance, unit, flight time and the spaceport level the trip needs. */
  travel: Travel;
  /** The departure planet's spaceport level. */
  level: number;
  fuel: number;
  /** Paid at departure: metal and food by the planet, fuel by the player. */
  cost: ResourceAmounts;
  /** What lands at the destination. */
  cargo: ExpeditionCargo;
  colonists: number;
  /** Metal and food a cargo flight can carry. */
  capacity: number;
  blocker: ExpeditionBlocker;
}

/** Why an exploration cannot leave right now. */
export type ExplorationBlocker = "noSpaceport" | "spaceportBusy" | "busy" | "resources" | null;

/** Everything about an exploration before it leaves. */
export interface ExplorationPlan {
  from: Colony;
  /** The departure planet's spaceport level. */
  level: number;
  /** The departure planet's radar level: it makes empty returns rarer. */
  radarLevel: number;
  /** The chances of each discovery with that radar, in percent. */
  chances: ExplorationChances;
  flightMs: number;
  /** The fuel, paid by the player. */
  cost: ResourceAmounts;
  blocker: ExplorationBlocker;
}

/** Why the next slot (survivors or weekly inhabitants) cannot be bought right now. */
export type SlotBlocker = "unknownColony" | "food" | null;

/** The next slot, survivors or weekly inhabitants, paid in food by a planet. */
export interface SlotPlan {
  /** The planet that pays. */
  from: Colony | undefined;
  /** The number the slot would bring the room to. */
  slots: number;
  cost: ResourceAmounts;
  blocker: SlotBlocker;
}

/** What happened when an expedition reached its destination. */
export interface ExpeditionReport {
  id: string;
  kind: ExpeditionKind;
  targetName: string;
  arriveAt: number;
  /**
   * founded: a new colony; delivered: cargo unloaded; returned: sent back;
   * explored: an exploration came back to `targetName`, its departure planet.
   */
  outcome: "founded" | "delivered" | "returned" | "explored";
  cargo: ExpeditionCargo;
  colonists: number;
  /** What an exploration found, with its Offlinium and its survivor. */
  discovery?: ExplorationDiscovery;
  offlinium?: number;
  survivorName?: string;
}

/** Running totals of the game, for the achievements. */
export interface GameStats {
  /** Colonizations and cargo flights; explorations are counted apart. */
  expeditionsLaunched: number;
  /** Also numbers each exploration for its draw. */
  explorationsLaunched: number;
  cargoDeliveries: number;
  /** Metal and food units cargo flights have delivered. */
  cargoUnitsDelivered: number;
  signalsSent: number;
  /** Signals from other players' planets (the player's own ones excluded). */
  signalsReceived: number;
}

/** What happened to a code given to the radar. */
export type SignalReception =
  | { status: "received" | "duplicate" | "own"; signal: RadarSignal }
  | { status: "noRadar" }
  | { status: "error"; error: SignalError };

/** Signals kept in the radar's journals, newest first. */
const MAX_SENT_SIGNALS = 30;
const MAX_RECEIVED_SIGNALS = 50;

/** The latest reports are kept, newest first. */
const MAX_REPORTS = 10;

/** Version of the saved data; a save of another version is not loaded. */
export const SAVE_VERSION = 2;

/** Star names read back from a save: only well-formed ones, a few at most. */
function loadStarNames(value: unknown): StarNames {
  if (!isRecord(value)) return {};
  const names: StarNames = {};
  for (const [id, name] of Object.entries(value).slice(0, 20)) {
    const sanitized = sanitizeName(name);
    if (/^(home|n\d{1,2})$/.test(id) && sanitized) names[id] = sanitized;
  }
  return names;
}

/**
 * The player and their game. Two clocks drive it:
 * - real time (`realTimeSettledAt`): on every colony, constructions, metal,
 *   food and population;
 * - offline time (`periodList`, `settledOfflineMs`): the player's Offlinium.
 */
export class User {
  saveVersion = SAVE_VERSION;
  name: string;
  createdAt: number;
  periodList: PeriodList;
  /** Offlinium belongs to the player and pays on every planet. */
  offlinium: number;
  /** The player's planets, the starting one first. */
  colonies: Colony[];
  /** The starting planet; the star system is drawn around it. */
  homeColonyId: string;
  /** The planet shown in the Planète and Habitants sections. */
  activeColonyId: string;
  /** Inhabitants in the spotlight: a leader per colony, then one per week. */
  notables: Notable[];
  /** Expeditions in flight, in the order they left. */
  expeditions: Expedition[];
  /** What the last expeditions did on arrival, newest first. */
  expeditionReports: ExpeditionReport[];
  stats: GameStats;
  /** Unlocked achievements, and whether their reward was claimed. */
  achievements: AchievementRecords;
  /** The radar's journals, newest first. */
  sentSignals: SentSignal[];
  receivedSignals: ReceivedSignal[];
  /** The names the player gave to stars, by system id. */
  starNames: StarNames;
  /** Real time up to which every colony has been computed. */
  realTimeSettledAt: number;
  /** Offline time already turned into Offlinium. */
  settledOfflineMs: number;
  /** Survivor slots bought with food, beyond BASE_RESCUE_SLOTS. */
  rescueSlotsUnlocked: number;
  /** Weekly inhabitant slots bought with food, beyond BASE_WEEKLY_SLOTS. */
  weeklySlotsUnlocked: number;
  /** Metal given to the Dyson sphere (models/dyson). */
  dysonMetal: number;
  /** The nation, once founded; kept even without its palace. */
  nation: Nation | null;

  constructor(name = "Joueur", now = Date.now()) {
    this.name = name;
    this.createdAt = now;
    this.periodList = new PeriodList();
    this.offlinium = STARTING_RESOURCES.offlinium;
    const home = new Colony({
      foundedAt: now,
      systemPlanetId: "home",
      resources: { metal: STARTING_RESOURCES.metal, food: STARTING_RESOURCES.food },
      population: STARTING_POPULATION,
    });
    this.colonies = [home];
    this.homeColonyId = home.id;
    this.activeColonyId = home.id;
    this.notables = [createLeader(home.planet.name, now, home.id)];
    this.expeditions = [];
    this.expeditionReports = [];
    this.stats = {
      expeditionsLaunched: 0,
      explorationsLaunched: 0,
      cargoDeliveries: 0,
      cargoUnitsDelivered: 0,
      signalsSent: 0,
      signalsReceived: 0,
    };
    this.achievements = {};
    this.sentSignals = [];
    this.receivedSignals = [];
    this.starNames = {};
    this.realTimeSettledAt = now;
    this.settledOfflineMs = 0;
    this.rescueSlotsUnlocked = 0;
    this.weeklySlotsUnlocked = 0;
    this.dysonMetal = 0;
    this.nation = null;
  }

  // --- Colonies -----------------------------------------------------------

  getColony(id: string): Colony | undefined {
    return this.colonies.find((colony) => colony.id === id);
  }

  get homeColony(): Colony {
    return this.getColony(this.homeColonyId) ?? this.colonies[0];
  }

  get activeColony(): Colony {
    return this.getColony(this.activeColonyId) ?? this.homeColony;
  }

  /** A new planet joins the player's, with its own leader from day one. */
  addColony(colony: Colony): void {
    if (this.getColony(colony.id)) return;
    this.colonies.push(colony);
    this.notables.push(createLeader(colony.planet.name, colony.foundedAt, colony.id));
    this.syncColonyBonuses();
  }

  setActiveColony(id: string): boolean {
    if (!this.getColony(id)) return false;
    this.activeColonyId = id;
    return true;
  }

  /** What a colony can spend: its own metal and food, the player's Offlinium. */
  getResources(colony: Colony = this.activeColony): Resources {
    return { ...colony.resources, offlinium: this.offlinium };
  }

  /** Adds `amounts` (or removes them, with sign -1) where each one is kept. */
  private applyAmounts(colony: Colony, amounts: ResourceAmounts, sign: 1 | -1): void {
    colony.resources.metal += sign * (amounts.metal ?? 0);
    colony.resources.food += sign * (amounts.food ?? 0);
    this.offlinium += sign * (amounts.offlinium ?? 0);
  }

  /** Sum over all the planets, as a total population for instance. */
  sumOverColonies(value: (colony: Colony) => number): number {
    return this.colonies.reduce((total, colony) => total + value(colony), 0);
  }

  /** Best value among the planets, as the highest habitat for instance. */
  maxOverColonies(value: (colony: Colony) => number): number {
    return this.colonies.reduce((best, colony) => Math.max(best, value(colony)), 0);
  }

  /** The star system opens once any planet has a spaceport. */
  get isSystemUnlocked(): boolean {
    return this.maxOverColonies((colony) => colony.planet.levels.spaceport) > 0;
  }

  /** 1 point per 1000 resources the empire is worth (Offlinium counts twice). */
  get score(): number {
    return getScore(this);
  }

  /** The laboratories of every planet add up their bonuses. */
  get offliniumMultiplier(): number {
    const researchers = this.sumOverColonies((colony) => colony.specialists.researcher);
    return (
      1 +
      this.sumOverColonies((colony) => colony.economy.offliniumMultiplier - 1) +
      SPECIALTY_BONUS * researchers
    );
  }

  // --- Clocks -------------------------------------------------------------

  /**
   * Brings the game up to date: Offlinium for the offline time gained since
   * the last settlement, then the real-time economy of every colony. A clock
   * that went back changes nothing until it catches up again. Returns the
   * levels reached.
   */
  advance(now: number, totalOfflineMs: number): ColonyCompletedConstruction[] {
    this.settleOfflinium(totalOfflineMs);
    // A clock that went back only completes what is already due.
    const to = Math.max(now, this.realTimeSettledAt);
    const completed: ColonyCompletedConstruction[] = [];
    // Expeditions land at their exact time: the planets are brought up to it
    // first, and a colony founded then starts from there.
    const due = this.expeditions
      .filter((expedition) => expedition.arriveAt <= to)
      .sort((a, b) => a.arriveAt - b.arriveAt);
    let from = this.realTimeSettledAt;
    for (const expedition of due) {
      const at = Math.max(from, expedition.arriveAt);
      completed.push(...this.advanceColonies(from, at));
      from = at;
      this.land(expedition, at);
    }
    this.expeditions = this.expeditions.filter((expedition) => !due.includes(expedition));
    completed.push(...this.advanceColonies(from, to));
    this.realTimeSettledAt = to;
    this.welcomeNotables(to);
    recordUnlockedAchievements(this, totalOfflineMs, to);
    return completed;
  }

  private advanceColonies(from: number, to: number): ColonyCompletedConstruction[] {
    return this.colonies.flatMap((colony) =>
      advanceRealTime(colony, from, to).map((done) => ({ ...done, colonyId: colony.id })),
    );
  }

  /**
   * One Offlinium per OFFLINIUM_DELIVERY_INTERVAL of offline time, times the
   * laboratory bonus in force when it is settled.
   */
  settleOfflinium(totalOfflineMs: number): void {
    if (totalOfflineMs <= this.settledOfflineMs) return;
    const deliveries =
      Math.floor(totalOfflineMs / OFFLINIUM_DELIVERY_INTERVAL) -
      Math.floor(this.settledOfflineMs / OFFLINIUM_DELIVERY_INTERVAL);
    this.offlinium += deliveries * this.offliniumMultiplier;
    this.settledOfflineMs = totalOfflineMs;
  }

  // --- Constructions (one site per colony) ---------------------------------

  /** Whether another planet has, or is building, the only one of its kind. */
  isBuiltElsewhere(type: BuildingType, colony: Colony = this.activeColony): boolean {
    if (!BUILDINGS[type].isUnique) return false;
    return this.colonies.some(
      ({ id, planet }) =>
        id !== colony.id && (planet.levels[type] > 0 || planet.construction?.type === type),
    );
  }

  getConstructionBlocker(
    type: BuildingType,
    colony: Colony = this.activeColony,
  ): ConstructionBlocker {
    if (isAtMaxLevel(type, colony.planet.levels[type])) return "maxLevel";
    if (this.isBuiltElsewhere(type, colony)) return "elsewhere";
    // A construction already under way is never locked.
    if (
      colony.planet.construction?.type !== type &&
      isBuildingLocked(type, colony.planet.levels)
    ) {
      return "locked";
    }
    if (colony.planet.construction) return "busy";
    if (colony.planet.freeFields <= 0) return "noField";
    if (!hasResources(this.getResources(colony), colony.getNextCost(type))) return "resources";
    return null;
  }

  /** Pays for and starts the next level of a building. Call advance() first. */
  startConstruction(type: BuildingType, now: number, colonyId = this.activeColonyId): boolean {
    const colony = this.getColony(colonyId);
    if (!colony || this.getConstructionBlocker(type, colony) !== null) return false;
    const targetLevel = colony.getNextLevel(type);
    const cost = colony.getNextCost(type);
    this.applyAmounts(colony, cost, -1);
    colony.planet.construction = {
      type,
      targetLevel,
      startedAt: now,
      endsAt: now + colony.getConstructionMs(type, targetLevel),
      cost,
    };
    return true;
  }

  /** Refunds the whole cost: metal to the colony, Offlinium to the player. */
  cancelConstruction(colonyId = this.activeColonyId): boolean {
    const colony = this.getColony(colonyId);
    const construction = colony?.planet.construction;
    if (!colony || !construction) return false;
    this.applyAmounts(colony, construction.cost, 1);
    colony.planet.construction = null;
    return true;
  }

  getDemolitionBlocker(
    type: BuildingType,
    colony: Colony = this.activeColony,
  ): DemolitionBlocker {
    if (colony.planet.levels[type] <= 0) return "notBuilt";
    if (colony.planet.construction?.type === type) return "underConstruction";
    return null;
  }

  /** What demolishing a building's current level gives back: what that level cost. */
  getDemolitionRefund(type: BuildingType, colony: Colony = this.activeColony): ResourceAmounts {
    return getBuildingCost(type, colony.planet.levels[type]);
  }

  /**
   * Takes a building back to its previous level at once and refunds what that
   * level cost: metal to the colony, Offlinium to the player. The field is
   * freed. Inhabitants without a home leave the planet. Call advance() first.
   */
  demolishBuilding(type: BuildingType, colonyId = this.activeColonyId): boolean {
    const colony = this.getColony(colonyId);
    if (!colony || this.getDemolitionBlocker(type, colony) !== null) return false;
    const refund = this.getDemolitionRefund(type, colony);
    colony.planet.levels[type] -= 1;
    this.applyAmounts(colony, refund, 1);
    colony.population = Math.min(colony.population, colony.economy.populationMax);
    return true;
  }

  /** Offlinium needed to skip `ms` of a construction in progress. */
  static getSpeedUpCost(ms: number): number {
    return Math.ceil(Math.max(0, ms) / SPEED_UP_MS_PER_OFFLINIUM);
  }

  /**
   * Spends Offlinium to bring the end of a colony's construction closer by up
   * to `ms`. Call advance() before and after, so that a construction brought
   * to its end completes at once.
   */
  speedUpConstruction(ms: number, now: number, colonyId = this.activeColonyId): boolean {
    const construction = this.getColony(colonyId)?.planet.construction;
    if (!construction || ms <= 0) return false;
    const skipped = Math.min(ms, Math.max(0, construction.endsAt - now));
    if (skipped <= 0) return false;
    const cost = User.getSpeedUpCost(skipped);
    if (Math.floor(this.offlinium) < cost) return false;
    this.offlinium -= cost;
    construction.endsAt -= skipped;
    return true;
  }

  renamePlanet(name: string, colonyId = this.activeColonyId): boolean {
    const colony = this.getColony(colonyId);
    const sanitized = sanitizeName(name);
    if (!colony || !sanitized) return false;
    colony.planet.name = sanitized;
    return true;
  }

  /** Gives a name to a star, once its system is open. */
  renameStar(systemId: string, name: string): boolean {
    const system = this.galaxy.systems.find((item) => item.id === systemId);
    const sanitized = sanitizeName(name);
    if (!system || !sanitized || !this.isSystemOpen(system)) return false;
    this.starNames = { ...this.starNames, [systemId]: sanitized };
    return true;
  }

  // --- Expeditions ---------------------------------------------------------

  /** The star map, drawn around the starting planet: its system, then the neighbors. */
  get galaxy(): Galaxy {
    return getGalaxy(this.homeColony.planet, this.starNames);
  }

  /** The player's own star system. */
  get system(): StarSystem {
    return this.galaxy.systems[0];
  }

  /** A planet of the star map, with its system. */
  findSystemPlanet(id: string): { system: GalaxySystem; planet: SystemPlanet } | undefined {
    for (const system of this.galaxy.systems) {
      const planet = system.planets.find((item) => item.id === id);
      if (planet) return { system, planet };
    }
    return undefined;
  }

  /** Where a colony sits on the star map. */
  getSystemPlanet(colony: Colony): SystemPlanet | undefined {
    return this.findSystemPlanet(colony.systemPlanetId ?? "")?.planet;
  }

  /** The system a colony belongs to. */
  getColonySystem(colony: Colony): GalaxySystem {
    return this.findSystemPlanet(colony.systemPlanetId ?? "")?.system ?? this.galaxy.systems[0];
  }

  /** The trip from a colony to a planet of the star map, if both exist. */
  getTravel(colony: Colony, targetId: string): Travel | undefined {
    const from = this.findSystemPlanet(colony.systemPlanetId ?? "");
    const to = this.findSystemPlanet(targetId);
    if (!from || !to) return undefined;
    const travel = getTravel(from.system, from.planet, to.system, to.planet);
    // Pilots fly faster from their planet.
    const speed = getSpecialtyFactor(colony.specialists, "pilot");
    return { ...travel, flightMs: Math.round(travel.flightMs / speed) };
  }

  /** Whether one of the player's spaceports reaches a planet of the star map. */
  canReach(targetId: string): boolean {
    return this.colonies.some((colony) => {
      const level = colony.planet.levels.spaceport;
      const travel = level > 0 ? this.getTravel(colony, targetId) : undefined;
      return travel !== undefined && travel.requiredLevel <= level;
    });
  }

  /**
   * The lowest spaceport level, among the player's planets, that would reach
   * a system: what to build to open it.
   */
  getLevelToReach(system: GalaxySystem): number {
    const target = system.planets[0];
    return this.colonies.reduce((best, colony) => {
      const travel = this.getTravel(colony, target.id);
      return travel ? Math.min(best, travel.requiredLevel) : best;
    }, Number.POSITIVE_INFINITY);
  }

  /** A system is open once a spaceport reaches it, or a colony is there. */
  isSystemOpen(system: GalaxySystem): boolean {
    return (
      system.isHome ||
      this.colonies.some((colony) => this.getColonySystem(colony).id === system.id) ||
      this.canReach(system.planets[0].id)
    );
  }

  /** The player's colony on a planet of the system, if any. */
  getColonyAt(targetId: string): Colony | undefined {
    return this.colonies.find((colony) => colony.systemPlanetId === targetId);
  }

  /** Whether a colony can be sent a cargo: another one has a spaceport. */
  canReceiveCargo(colonyId: string): boolean {
    return this.colonies.some(
      (colony) => colony.id !== colonyId && colony.planet.levels.spaceport > 0,
    );
  }

  /** Colonies besides the starting planet, those on their way included. */
  get colonyCount(): number {
    const onTheWay = this.expeditions.filter((item) => item.kind === "colonization").length;
    return this.colonies.length - 1 + onTheWay;
  }

  /**
   * Works out an expedition from a colony's spaceport towards a planet of the
   * system: distance, flight time, fuel, cost, and what stops it, if anything.
   * Null when the colony or the planet does not exist.
   */
  planExpedition(
    kind: TravelKind,
    fromColonyId: string,
    targetId: string,
    requestedCargo: ExpeditionCargo = { metal: 0, food: 0 },
  ): ExpeditionPlan | null {
    const from = this.getColony(fromColonyId);
    const found = this.findSystemPlanet(targetId);
    const origin = from && this.getSystemPlanet(from);
    const travel = from && this.getTravel(from, targetId);
    if (!from || !found || !origin || !travel) return null;
    const target = found.planet;

    const level = from.planet.levels.spaceport;
    const fuel = getTravelFuel(kind, travel);
    const capacity = Math.floor(
      getCargoCapacity(level) * getSpecialtyFactor(from.specialists, "logistician"),
    );
    const isColonization = kind === "colonization";
    const cargo: ExpeditionCargo = isColonization
      ? { ...COLONY_STARTING_RESOURCES }
      : {
          metal: Math.max(0, Math.floor(requestedCargo.metal)),
          food: Math.max(0, Math.floor(requestedCargo.food)),
        };
    const cost: ResourceAmounts = isColonization
      ? { ...COLONIZATION_COST, offlinium: fuel }
      : { ...cargo, offlinium: fuel };
    const colonists = isColonization ? COLONISTS_PER_SHIP : 0;
    const flyingThere = this.expeditions.some(
      (item) => item.kind === "colonization" && item.targetId === targetId,
    );

    let blocker: ExpeditionBlocker = null;
    if (level <= 0) blocker = "noSpaceport";
    // The pad is a building site: no ship leaves until the works are over.
    else if (from.planet.construction?.type === "spaceport") blocker = "spaceportBusy";
    else if (target.id === origin.id) blocker = "samePlanet";
    else if (isColonization && (this.getColonyAt(targetId) || flyingThere)) blocker = "occupied";
    else if (!isColonization && !this.getColonyAt(targetId)) blocker = "notOwned";
    else if (travel.requiredLevel > level) blocker = "outOfRange";
    // The departure planet keeps at least one inhabitant.
    else if (isColonization && Math.floor(from.population) <= colonists) blocker = "colonists";
    else if (!isColonization && cargo.metal + cargo.food <= 0) blocker = "emptyCargo";
    else if (!isColonization && cargo.metal + cargo.food > capacity) blocker = "capacity";
    else if (!hasResources(this.getResources(from), cost)) blocker = "resources";

    return {
      kind,
      from,
      target,
      targetSystem: found.system,
      travel,
      level,
      fuel,
      cost,
      cargo,
      colonists,
      capacity,
      blocker,
    };
  }

  /** Pays for an expedition and sends it off. Call advance() first. */
  launchExpedition(
    kind: TravelKind,
    fromColonyId: string,
    targetId: string,
    now: number,
    cargo?: ExpeditionCargo,
  ): boolean {
    const plan = this.planExpedition(kind, fromColonyId, targetId, cargo);
    if (!plan || plan.blocker !== null) return false;
    this.applyAmounts(plan.from, plan.cost, -1);
    plan.from.population -= plan.colonists;
    this.expeditions.push({
      id: crypto.randomUUID(),
      kind,
      fromColonyId,
      targetId,
      departAt: now,
      arriveAt: now + plan.travel.flightMs,
      cargo: { ...plan.cargo },
      colonists: plan.colonists,
    });
    this.stats.expeditionsLaunched += 1;
    return true;
  }

  // --- Exploration ---------------------------------------------------------

  /** How many survivors explorations can bring back in this game. */
  get rescueSlots(): number {
    return BASE_RESCUE_SLOTS + this.rescueSlotsUnlocked;
  }

  /** Works out the next survivor slot, paid in food by `colonyId`. */
  planRescueSlot(colonyId: string): SlotPlan {
    return this.planSlot(colonyId, this.rescueSlotsUnlocked, this.rescueSlots);
  }

  /** Buys one more survivor slot with the food of `colonyId`. Call advance() first. */
  unlockRescueSlot(colonyId: string): boolean {
    const plan = this.planRescueSlot(colonyId);
    if (!this.paySlot(plan)) return false;
    this.rescueSlotsUnlocked += 1;
    return true;
  }

  /** The next slot of a kind with `unlocked` bought and `slots` in all. */
  private planSlot(colonyId: string, unlocked: number, slots: number): SlotPlan {
    const from = this.getColony(colonyId);
    const cost: ResourceAmounts = { food: getSlotCost(unlocked) };
    let blocker: SlotBlocker = null;
    if (!from) blocker = "unknownColony";
    else if (!hasResources(this.getResources(from), cost)) blocker = "food";
    return { from, slots: slots + 1, cost, blocker };
  }

  private paySlot(plan: SlotPlan): boolean {
    if (!plan.from || plan.blocker !== null) return false;
    this.applyAmounts(plan.from, plan.cost, -1);
    return true;
  }

  /** The exploration in flight: only one at a time for the whole empire. */
  get explorationInFlight(): Expedition | undefined {
    return this.expeditions.find((item) => item.kind === "exploration");
  }

  /** Works out an exploration from a colony; null when it does not exist. */
  planExploration(fromColonyId: string): ExplorationPlan | null {
    const from = this.getColony(fromColonyId);
    if (!from) return null;
    const level = from.planet.levels.spaceport;
    const radarLevel = from.planet.levels.radar;
    const flightMs = Math.round(
      EXPLORATION_DURATION_MS / getSpecialtyFactor(from.specialists, "pilot"),
    );
    const cost: ResourceAmounts = { offlinium: EXPLORATION_FUEL };

    let blocker: ExplorationBlocker = null;
    if (level <= 0) blocker = "noSpaceport";
    else if (from.planet.construction?.type === "spaceport") blocker = "spaceportBusy";
    else if (this.explorationInFlight) blocker = "busy";
    else if (!hasResources(this.getResources(from), cost)) blocker = "resources";

    return {
      from,
      level,
      radarLevel,
      chances: getExplorationChances(radarLevel),
      flightMs,
      cost,
      blocker,
    };
  }

  /** Pays for an exploration and sends it off. Call advance() first. */
  launchExploration(fromColonyId: string, now: number): boolean {
    const plan = this.planExploration(fromColonyId);
    if (!plan || plan.blocker !== null) return false;
    this.applyAmounts(plan.from, plan.cost, -1);
    this.stats.explorationsLaunched += 1;
    this.expeditions.push({
      id: crypto.randomUUID(),
      kind: "exploration",
      fromColonyId,
      targetId: UNKNOWN_TARGET_ID,
      departAt: now,
      arriveAt: now + plan.flightMs,
      cargo: { metal: 0, food: 0 },
      colonists: 0,
      exploration: {
        number: this.stats.explorationsLaunched,
        spaceportLevel: plan.level,
        radarLevel: plan.radarLevel,
      },
    });
    return true;
  }

  /**
   * An exploration comes back to its departure planet. Its metal, like a
   * cargo's, may go over the depot's capacity.
   */
  private returnFromExploration(expedition: Expedition, at: number): void {
    const { number, spaceportLevel, radarLevel } = expedition.exploration ?? {
      number: 0,
      spaceportLevel: 0,
      radarLevel: 0,
    };
    const origin = this.getColony(expedition.fromColonyId) ?? this.homeColony;
    const seed = this.homeColony.planet.seed;
    const result = drawExploration(
      `${seed}:exploration-${number}`,
      getCargoCapacity(spaceportLevel),
      this.rescuedNotables.length < this.rescueSlots,
      radarLevel,
    );

    origin.resources.metal += result.metal;
    this.offlinium += result.offlinium;
    let survivorName: string | undefined;
    if (result.discovery === "survivor") {
      const survivor = createRescuedNotable(seed, number, at, origin.id);
      this.notables.push(survivor);
      this.syncColonyBonuses();
      survivorName = survivor.name;
    }

    this.addReport({
      id: expedition.id,
      kind: "exploration",
      targetName: origin.planet.name,
      arriveAt: at,
      outcome: "explored",
      cargo: { metal: result.metal, food: 0 },
      colonists: 0,
      discovery: result.discovery,
      offlinium: result.offlinium,
      ...(survivorName ? { survivorName } : {}),
    });
  }

  private addReport(report: ExpeditionReport): void {
    this.expeditionReports = [report, ...this.expeditionReports].slice(0, MAX_REPORTS);
  }

  /** An expedition reaches its destination at `at`. */
  private land(expedition: Expedition, at: number): void {
    if (expedition.kind === "exploration") {
      this.returnFromExploration(expedition, at);
      return;
    }
    const target = this.findSystemPlanet(expedition.targetId)?.planet;
    const destination = this.getColonyAt(expedition.targetId);
    let outcome: ExpeditionReport["outcome"];

    if (expedition.kind === "cargo" && destination) {
      destination.resources.metal += expedition.cargo.metal;
      destination.resources.food += expedition.cargo.food;
      this.stats.cargoDeliveries += 1;
      this.stats.cargoUnitsDelivered += expedition.cargo.metal + expedition.cargo.food;
      outcome = "delivered";
    } else if (
      expedition.kind === "colonization" &&
      target &&
      !destination
    ) {
      const planet = new Planet(target.name, target.seed);
      planet.kind = target.kind;
      planet.fields = target.fields;
      this.addColony(
        new Colony({
          foundedAt: at,
          systemPlanetId: target.id,
          planet,
          resources: { ...expedition.cargo },
          population: expedition.colonists,
        }),
      );
      outcome = "founded";
    } else {
      // Nowhere to land: everything goes back to the departure planet.
      const origin = this.getColony(expedition.fromColonyId) ?? this.homeColony;
      origin.resources.metal += expedition.cargo.metal;
      origin.resources.food += expedition.cargo.food;
      origin.population += expedition.colonists;
      outcome = "returned";
    }

    this.addReport({
      id: expedition.id,
      kind: expedition.kind,
      targetName: destination?.planet.name ?? target?.name ?? "?",
      arriveAt: at,
      outcome,
      cargo: { ...expedition.cargo },
      colonists: expedition.colonists,
    });
  }

  // --- Exchange ------------------------------------------------------------

  /** What Offlinium is worth on a planet, the active one by default. */
  getExchangeQuote(resource: ExchangeResource, colony: Colony = this.activeColony): ExchangeQuote {
    return getExchangeQuote(colony, resource, this.offlinium, this.offliniumMultiplier);
  }

  /**
   * Exchanges whole Offlinium for metal or food on a planet, at one hour of
   * Offlinium for one hour of production. Refused beyond the balance, beyond
   * the room left in the depot, or when it would bring nothing. Returns the
   * units received, or 0.
   */
  exchangeOfflinium(
    resource: ExchangeResource,
    offlinium: number,
    colonyId = this.activeColonyId,
  ): number {
    const colony = this.getColony(colonyId);
    if (!colony || !Number.isInteger(offlinium) || offlinium <= 0) return 0;
    const quote = this.getExchangeQuote(resource, colony);
    const received = getExchangeAmount(quote, offlinium);
    if (offlinium > quote.maxOfflinium || received <= 0) return 0;
    this.offlinium -= offlinium;
    colony.resources[resource] += received;
    return received;
  }

  // --- Feast ---------------------------------------------------------------

  /** Gives a feast on a planet, paid with its food. Call advance() first. */
  giveFeast(now: number, colonyId = this.activeColonyId): boolean {
    const colony = this.getColony(colonyId);
    return colony ? giveFeast(colony, now) : false;
  }

  // --- Nation --------------------------------------------------------------

  /** The planet where the palace stands; undefined without one. */
  get capital(): Colony | undefined {
    return this.colonies.find((colony) => colony.planet.levels.palace > 0);
  }

  /** Founds the nation, or changes its identity. Refused without a palace. */
  updateNation(identity: NationIdentity, now: number): boolean {
    if (!this.capital) return false;
    const nation = foundNation(identity, this.nation?.foundedAt ?? now);
    if (!nation) return false;
    this.nation = nation;
    return true;
  }

  // --- Dyson sphere ----------------------------------------------------------

  get dyson(): DysonProgress {
    return getDysonProgress(this.dysonMetal);
  }

  /** Open with a large enough spaceport; a site once started stays open. */
  get isDysonOpen(): boolean {
    return (
      this.dysonMetal > 0 ||
      this.maxOverColonies((colony) => colony.planet.levels.spaceport) >= DYSON_SPACEPORT_LEVEL
    );
  }

  /** Only the planets of the starting system see the sphere and get its energy. */
  isInHomeSystem(colony: Colony): boolean {
    return this.getColonySystem(colony).isHome;
  }

  /**
   * Gives a planet's metal to the sphere, for good. Refused before the site is
   * open, beyond the planet's stock or beyond what the sphere still needs.
   * Returns the metal given, or 0. Call advance() first.
   */
  contributeToDyson(metal: number, colonyId = this.activeColonyId): number {
    const colony = this.getColony(colonyId);
    if (!colony || !this.isDysonOpen || !Number.isInteger(metal) || metal <= 0) return 0;
    if (metal > Math.floor(colony.resources.metal) || metal > this.dyson.remaining) return 0;
    colony.resources.metal -= metal;
    this.dysonMetal += metal;
    this.syncColonyBonuses();
    return metal;
  }

  // --- Radar ---------------------------------------------------------------

  /** The radar opens once any planet has one. */
  get isRadarBuilt(): boolean {
    return this.maxOverColonies((colony) => colony.planet.levels.radar) > 0;
  }

  /**
   * Sends a signal from a colony's radar. Only leaders communicate, as they
   * have no specialty: the colony's own leader signs. Returns the signal and
   * its code, or null when the colony has no radar or no leader, or when the
   * message is empty or too long for the radar's level.
   */
  emitSignal(colonyId: string, message: string, now: number): SentSignal | null {
    const colony = this.getColony(colonyId);
    const author = this.getLeader(colonyId);
    const level = colony?.planet.levels.radar ?? 0;
    const text = message.trim();
    if (!colony || !author || level <= 0) return null;
    if (!text || text.length > getRadarMessageLength(level)) return null;

    const content = {
      planetName: colony.planet.name,
      planetSeed: colony.planet.seed,
      planetKind: getPlanetKind(colony.planet),
      authorName: author.name,
      authorTitle: author.title,
      authorSeed: author.seed,
      message: text,
      sentAt: now,
      score: this.score,
    };
    const code = encodeSignal(content);
    const decoded = decodeSignal(code);
    if (!decoded.ok) return null;
    const sent: SentSignal = { ...decoded.signal, code };
    this.sentSignals = [sent, ...this.sentSignals].slice(0, MAX_SENT_SIGNALS);
    this.stats.signalsSent += 1;
    return sent;
  }

  /**
   * Decodes a code captured by the radar. A new signal from another player's
   * planet joins the journal; the player's own signals and those already
   * received are recognized but not added again.
   */
  receiveSignal(code: string, now: number): SignalReception {
    if (!this.isRadarBuilt) return { status: "noRadar" };
    const decoded = decodeSignal(code);
    if (!decoded.ok) return { status: "error", error: decoded.error };
    const { signal } = decoded;
    if (this.sentSignals.some((sent) => sent.id === signal.id)) return { status: "own", signal };
    if (this.receivedSignals.some((received) => received.id === signal.id)) {
      return { status: "duplicate", signal };
    }
    this.receivedSignals = [{ ...signal, receivedAt: now }, ...this.receivedSignals].slice(
      0,
      MAX_RECEIVED_SIGNALS,
    );
    this.stats.signalsReceived += 1;
    return { status: "received", signal };
  }

  deleteReceivedSignal(id: string): boolean {
    const before = this.receivedSignals.length;
    this.receivedSignals = this.receivedSignals.filter((signal) => signal.id !== id);
    return this.receivedSignals.length < before;
  }

  // --- Achievements --------------------------------------------------------

  /** Unlocked achievements whose reward is still waiting. */
  get claimableAchievementIds(): string[] {
    return Object.keys(this.achievements).filter((id) => !this.achievements[id].claimed);
  }

  /**
   * Gives the Offlinium of an unlocked achievement, once. The laboratories do
   * not multiply it. Returns the Offlinium received, or 0.
   */
  claimAchievement(id: string): number {
    const record = this.achievements[id];
    if (!record || record.claimed) return 0;
    const reward = getAchievementReward(id);
    record.claimed = true;
    this.offlinium += reward;
    return reward;
  }

  /** Claims every waiting reward; returns the Offlinium received. */
  claimAllAchievements(): number {
    return this.claimableAchievementIds.reduce(
      (total, id) => total + this.claimAchievement(id),
      0,
    );
  }

  // --- Notable inhabitants ------------------------------------------------

  /** The leader of a colony, the active one by default. */
  getLeader(colonyId = this.activeColonyId): Notable | undefined {
    return this.notables.find(
      (notable) => notable.role === "leader" && notable.colonyId === colonyId,
    );
  }

  get leader(): Notable | undefined {
    return this.getLeader();
  }

  /** How many weekly inhabitants can be welcomed in this game. */
  get weeklySlots(): number {
    return BASE_WEEKLY_SLOTS + this.weeklySlotsUnlocked;
  }

  /** Whether a week went by while every weekly slot was taken. */
  hasWaitingNotable(now: number): boolean {
    const welcomed = this.weeklyNotables.length;
    return welcomed >= this.weeklySlots && countWeeksSince(this.createdAt, now) > welcomed;
  }

  /** Works out the next weekly inhabitant slot, paid in food by `colonyId`. */
  planWeeklySlot(colonyId: string): SlotPlan {
    return this.planSlot(colonyId, this.weeklySlotsUnlocked, this.weeklySlots);
  }

  /**
   * Buys one more weekly inhabitant slot with the food of `colonyId`. The
   * inhabitant of a week already gone by arrives at once. Call advance() first.
   */
  unlockWeeklySlot(colonyId: string): boolean {
    const plan = this.planWeeklySlot(colonyId);
    if (!this.paySlot(plan)) return false;
    this.weeklySlotsUnlocked += 1;
    this.welcomeNotables(this.realTimeSettledAt);
    return true;
  }

  /**
   * Puts one more inhabitant in the spotlight for every week completed, as
   * long as there is a free slot: the next weeks wait for one. They arrive on
   * the starting planet; the player can then send them elsewhere.
   */
  welcomeNotables(now: number): void {
    const weeks = Math.min(countWeeksSince(this.createdAt, now), this.weeklySlots);
    const known = new Set(this.notables.map((notable) => notable.id));
    const home = this.homeColony;
    for (let week = 1; week <= weeks; week++) {
      const notable = createWeeklyNotable(home.planet.seed, this.createdAt, week, home.id);
      if (!known.has(notable.id)) this.notables.push(notable);
    }
    this.syncColonyBonuses();
  }

  /** Tells every planet which specialists live there, and what the sphere gives it. */
  syncColonyBonuses(): void {
    const boost = getDysonEnergyFactor(this.dyson.stage);
    for (const colony of this.colonies) {
      colony.specialists = countSpecialists(this.notables, colony.id);
      colony.energyBoost = this.isInHomeSystem(colony) ? boost : 1;
    }
  }

  /**
   * Sends a weekly or rescued inhabitant to live on another of the player's planets,
   * where their specialty now helps. Leaders stay with their colony.
   */
  assignNotable(id: string, colonyId: string): boolean {
    const notable = this.notables.find((item) => item.id === id);
    if (!notable || notable.role !== "notable" || !this.getColony(colonyId)) return false;
    if (notable.colonyId === colonyId) return false;
    notable.colonyId = colonyId;
    this.syncColonyBonuses();
    return true;
  }

  /** The weekly inhabitants, newest first. */
  get weeklyNotables(): Notable[] {
    return this.notables
      .filter((notable) => notable.role === "notable" && notable.origin !== "rescued")
      .sort((a, b) => b.featuredAt - a.featuredAt);
  }

  /** The survivors explorations brought back, newest first. */
  get rescuedNotables(): Notable[] {
    return this.notables
      .filter((notable) => notable.origin === "rescued")
      .sort((a, b) => b.featuredAt - a.featuredAt);
  }

  /** Inhabitants still waiting for the player to tell their story. */
  get notablesToCustomize(): number {
    return this.notables.filter((notable) => !notable.isCustomized).length;
  }

  /** When the next inhabitant will be put in the spotlight. */
  getNextNotableAt(now: number): number {
    return this.createdAt + (countWeeksSince(this.createdAt, now) + 1) * NOTABLE_INTERVAL_MS;
  }

  updateNotable(id: string, changes: NotableChanges): boolean {
    const notable = this.notables.find((item) => item.id === id);
    return notable ? applyNotableChanges(notable, changes) : false;
  }

  // --- Offline periods ----------------------------------------------------

  openOfflinePeriod(startTs: number): void {
    this.periodList.openPeriodIfNeeded(startTs);
  }

  closeOfflinePeriod(endTs: number): number | undefined {
    return this.periodList.closeAnyOpenPeriod(endTs);
  }

  // --- Copy and save ------------------------------------------------------

  clone(): User {
    const copy = new User(this.name, this.createdAt);
    copy.periodList = this.periodList.clone();
    copy.offlinium = this.offlinium;
    copy.colonies = this.colonies.map((colony) => colony.clone());
    copy.homeColonyId = this.homeColonyId;
    copy.activeColonyId = this.activeColonyId;
    copy.notables = this.notables.map((notable) => ({ ...notable }));
    copy.expeditions = this.expeditions.map((item) => ({ ...item, cargo: { ...item.cargo } }));
    copy.expeditionReports = this.expeditionReports.map((item) => ({
      ...item,
      cargo: { ...item.cargo },
    }));
    copy.stats = { ...this.stats };
    copy.achievements = Object.fromEntries(
      Object.entries(this.achievements).map(([id, record]) => [id, { ...record }]),
    );
    copy.sentSignals = this.sentSignals.map((signal) => ({ ...signal }));
    copy.receivedSignals = this.receivedSignals.map((signal) => ({ ...signal }));
    copy.starNames = { ...this.starNames };
    copy.realTimeSettledAt = this.realTimeSettledAt;
    copy.settledOfflineMs = this.settledOfflineMs;
    copy.rescueSlotsUnlocked = this.rescueSlotsUnlocked;
    copy.weeklySlotsUnlocked = this.weeklySlotsUnlocked;
    copy.dysonMetal = this.dysonMetal;
    copy.nation = this.nation && { ...this.nation };
    return copy;
  }

  /**
   * Imported data is validated field by field, never assigned wholesale. A
   * save of another version, or without a planet, is ignored: the game
   * starts afresh.
   */
  loadFromSnapshot(parsed: unknown): void {
    if (!isRecord(parsed) || parsed.saveVersion !== SAVE_VERSION) return;
    const colonies = Array.isArray(parsed.colonies)
      ? parsed.colonies.flatMap((value) => Colony.fromSnapshot(value, Date.now()) ?? [])
      : [];
    if (colonies.length === 0) return;

    this.name = sanitizeName(parsed.name) ?? this.name;
    if (isFiniteNumber(parsed.createdAt)) this.createdAt = parsed.createdAt;
    if (parsed.periodList !== undefined && parsed.periodList !== null) {
      this.periodList.loadPeriods(parsed.periodList);
    }

    this.colonies = colonies;
    if (isNonNegativeNumber(parsed.offlinium)) this.offlinium = parsed.offlinium;
    const homeId = sanitizeId(parsed.homeColonyId);
    this.homeColonyId = homeId && this.getColony(homeId) ? homeId : colonies[0].id;
    const activeId = sanitizeId(parsed.activeColonyId);
    this.activeColonyId = activeId && this.getColony(activeId) ? activeId : this.homeColonyId;
    this.notables = loadNotables(parsed.notables);

    // A save from before the sphere has none.
    if (isNonNegativeNumber(parsed.dysonMetal)) {
      this.dysonMetal = Math.min(DYSON_TOTAL_COST, Math.floor(parsed.dysonMetal));
    }

    // A save from before the palace has no nation.
    this.nation = loadNation(parsed.nation);

    // Expeditions only from known colonies, towards planets of the system or,
    // for explorations, the unknown.
    this.expeditions = loadExpeditions(parsed.expeditions).filter(
      (item) =>
        this.getColony(item.fromColonyId) !== undefined &&
        (item.kind === "exploration"
          ? item.targetId === UNKNOWN_TARGET_ID
          : this.findSystemPlanet(item.targetId) !== undefined),
    );
    this.expeditionReports = loadReports(parsed.expeditionReports);
    const stats = isRecord(parsed.stats) ? parsed.stats : {};
    for (const key of Object.keys(this.stats) as Array<keyof GameStats>) {
      if (isNonNegativeNumber(stats[key])) this.stats[key] = Math.floor(stats[key]);
    }
    // A save from before the rewards has none: what is already reached is
    // recorded, claimable, by the next advance().
    this.achievements = loadAchievementRecords(parsed.achievements);
    this.sentSignals = loadSignals<SentSignal>(
      parsed.sentSignals,
      (item) => (typeof item.code === "string" && item.code.length < 4000 ? { code: item.code } : null),
      MAX_SENT_SIGNALS,
    );
    this.receivedSignals = loadSignals<ReceivedSignal>(
      parsed.receivedSignals,
      (item) => (isFiniteNumber(item.receivedAt) ? { receivedAt: item.receivedAt } : null),
      MAX_RECEIVED_SIGNALS,
    );

    // A save from before the stars could be named has no names.
    this.starNames = loadStarNames(parsed.starNames);
    if (isFiniteNumber(parsed.realTimeSettledAt)) {
      this.realTimeSettledAt = parsed.realTimeSettledAt;
    }
    if (isNonNegativeNumber(parsed.settledOfflineMs)) {
      this.settledOfflineMs = parsed.settledOfflineMs;
    }
    // A save from before the slots could be bought has none.
    if (isNonNegativeNumber(parsed.rescueSlotsUnlocked)) {
      this.rescueSlotsUnlocked = Math.floor(parsed.rescueSlotsUnlocked);
    }
    if (isNonNegativeNumber(parsed.weeklySlotsUnlocked)) {
      this.weeklySlotsUnlocked = Math.floor(parsed.weeklySlotsUnlocked);
    }
    // Weekly inhabitants welcomed before the slots existed are all kept: their
    // slots are given, so the next one costs the price of its rank.
    this.weeklySlotsUnlocked = Math.max(
      this.weeklySlotsUnlocked,
      this.weeklyNotables.length - BASE_WEEKLY_SLOTS,
    );
    // An inhabitant of a planet that no longer exists goes home.
    for (const notable of this.notables) {
      if (!this.getColony(notable.colonyId)) notable.colonyId = this.homeColonyId;
    }
    this.syncColonyBonuses();
  }
}

function loadReports(value: unknown): ExpeditionReport[] {
  if (!Array.isArray(value)) return [];
  return value.slice(0, MAX_REPORTS).flatMap((item): ExpeditionReport[] => {
    if (!isRecord(item)) return [];
    const id = sanitizeId(item.id);
    const targetName = sanitizeName(item.targetName);
    if (!id || !targetName || !isFiniteNumber(item.arriveAt)) return [];
    if (!isExpeditionKind(item.kind)) return [];
    if (
      item.outcome !== "founded" &&
      item.outcome !== "delivered" &&
      item.outcome !== "returned" &&
      item.outcome !== "explored"
    ) {
      return [];
    }
    const discovery = isExplorationDiscovery(item.discovery) ? item.discovery : undefined;
    if (item.outcome === "explored" && !discovery) return [];
    const survivorName = sanitizeName(item.survivorName);
    const cargo = isRecord(item.cargo) ? item.cargo : {};
    return [
      {
        id,
        kind: item.kind,
        targetName,
        arriveAt: item.arriveAt,
        outcome: item.outcome,
        cargo: {
          metal: isNonNegativeNumber(cargo.metal) ? cargo.metal : 0,
          food: isNonNegativeNumber(cargo.food) ? cargo.food : 0,
        },
        colonists: isNonNegativeNumber(item.colonists) ? Math.floor(item.colonists) : 0,
        ...(discovery ? { discovery } : {}),
        ...(isNonNegativeNumber(item.offlinium) ? { offlinium: item.offlinium } : {}),
        ...(survivorName ? { survivorName } : {}),
      },
    ];
  });
}
