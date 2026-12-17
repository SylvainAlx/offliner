import type { User } from "./user";
import type { BuildingType } from "./buildings";
import { isFiniteNumber, isRecord } from "../utils/sanitize";
import type { Messages } from "../i18n/resources";

export const ACHIEVEMENT_CATEGORIES = [
  "score",
  "planet",
  "space",
  "inhabitants",
  "community",
  "offline",
  "streak",
] as const;

/** Display order of the categories: see ACHIEVEMENT_CATEGORIES. */
export type AchievementCategory = (typeof ACHIEVEMENT_CATEGORIES)[number];

/** Each achievement has its title and description in i18n/locales/<language>/achievements.json. */
export type AchievementId = keyof Messages["achievements"]["items"];

export type AchievementTier = "bronze" | "silver" | "gold" | "legendary";

/** Offlinium given once for each achievement of a tier. */
export const ACHIEVEMENT_REWARDS: Record<AchievementTier, number> = {
  bronze: 50,
  silver: 150,
  gold: 500,
  legendary: 1500,
};

export interface AchievementDefinition {
  id: AchievementId;
  tier: AchievementTier;
  category: AchievementCategory;
  icon: string;
  target: number;
  getProgress: (user: User, totalOfflineMs: number) => number;
}

export interface Achievement extends AchievementDefinition {
  progress: number;
  unlocked: boolean;
  /** Offlinium this achievement gives. */
  reward: number;
  /** Unlocked, and its reward still waiting. */
  claimable: boolean;
  claimed: boolean;
}

/** What is saved of an unlocked achievement: it never locks again. */
export interface AchievementRecord {
  unlockedAt: number;
  claimed: boolean;
}

/** The unlocked achievements, by id. */
export type AchievementRecords = Record<string, AchievementRecord>;

const HOUR_MS = 60 * 60 * 1000;

const DAY_MS = 24 * HOUR_MS;

/** Highest level of a building among the player's planets. */
const bestLevel = (user: User, type: BuildingType) =>
  user.maxOverColonies((colony) => colony.planet.levels[type]);
const totalPopulation = (user: User) =>
  Math.floor(user.sumOverColonies((colony) => colony.population));
const colonyCount = (user: User) => user.colonies.length - 1;

export const ACHIEVEMENT_DEFINITIONS: AchievementDefinition[] = [
  // --- Score -------------------------------------------------------------------
  {
    id: "score-ten",
    tier: "bronze",
    category: "score",
    icon: "🥉",
    target: 10,
    getProgress: (user) => user.score,
  },
  {
    id: "score-hundred",
    tier: "silver",
    category: "score",
    icon: "🥈",
    target: 100,
    getProgress: (user) => user.score,
  },
  {
    id: "score-thousand",
    tier: "silver",
    category: "score",
    icon: "🥇",
    target: 1000,
    getProgress: (user) => user.score,
  },
  {
    id: "score-ten-thousand",
    tier: "gold",
    category: "score",
    icon: "🏆",
    target: 10000,
    getProgress: (user) => user.score,
  },
  {
    id: "score-hundred-thousand",
    tier: "legendary",
    category: "score",
    icon: "👑",
    target: 100000,
    getProgress: (user) => user.score,
  },

  // --- Dyson sphere ------------------------------------------------------------
  {
    id: "dyson-first",
    tier: "silver",
    category: "space",
    icon: "🛰️",
    target: 1,
    getProgress: (user) => user.dyson.stage,
  },
  {
    id: "dyson-half",
    tier: "gold",
    category: "space",
    icon: "🌗",
    target: 5,
    getProgress: (user) => user.dyson.stage,
  },
  {
    id: "dyson-complete",
    tier: "legendary",
    category: "space",
    icon: "☀️",
    target: 10,
    getProgress: (user) => user.dyson.stage,
  },

  // --- Planète ---------------------------------------------------------------
  {
    id: "first-building",
    tier: "bronze",
    category: "planet",
    icon: "🏗️",
    target: 1,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },
  {
    id: "village",
    tier: "bronze",
    category: "planet",
    icon: "🏘️",
    target: 1,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "laboratory",
    tier: "bronze",
    category: "planet",
    icon: "🔬",
    target: 1,
    getProgress: (user) => bestLevel(user, "laboratory"),
  },
  {
    id: "city",
    tier: "silver",
    category: "planet",
    icon: "🏙️",
    target: 6,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "population-hundred",
    tier: "silver",
    category: "planet",
    icon: "👥",
    target: 100,
    getProgress: totalPopulation,
  },
  {
    id: "mine-ten",
    tier: "gold",
    category: "planet",
    icon: "⛏️",
    target: 10,
    getProgress: (user) => bestLevel(user, "metalMine"),
  },
  {
    id: "farm-ten",
    tier: "silver",
    category: "planet",
    icon: "🌾",
    target: 10,
    getProgress: (user) => bestLevel(user, "farm"),
  },
  {
    id: "reactor-ten",
    tier: "silver",
    category: "planet",
    icon: "⚡",
    target: 10,
    getProgress: (user) => bestLevel(user, "reactor"),
  },
  {
    id: "builder",
    tier: "silver",
    category: "planet",
    icon: "🧱",
    target: 50,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },
  {
    id: "population-five-hundred",
    tier: "gold",
    category: "planet",
    icon: "🎉",
    target: 500,
    getProgress: totalPopulation,
  },
  {
    id: "academy",
    tier: "silver",
    category: "planet",
    icon: "🎓",
    target: 5,
    getProgress: (user) => bestLevel(user, "laboratory"),
  },
  {
    id: "metropolis",
    tier: "gold",
    category: "planet",
    icon: "🌆",
    target: 11,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "population-thousand",
    tier: "gold",
    category: "planet",
    icon: "🌍",
    target: 1000,
    getProgress: totalPopulation,
  },
  {
    id: "mine-twenty",
    tier: "gold",
    category: "planet",
    icon: "🌋",
    target: 20,
    getProgress: (user) => bestLevel(user, "metalMine"),
  },
  {
    id: "architect",
    tier: "gold",
    category: "planet",
    icon: "📐",
    target: 150,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },

  // --- Exploration spatiale ------------------------------------------------
  {
    id: "spaceport",
    tier: "bronze",
    category: "space",
    icon: "🚀",
    target: 1,
    getProgress: (user) => bestLevel(user, "spaceport"),
  },
  {
    id: "first-expedition",
    tier: "bronze",
    category: "space",
    icon: "🛫",
    target: 1,
    getProgress: (user) => user.stats.expeditionsLaunched,
  },
  {
    id: "first-colony",
    tier: "gold",
    category: "space",
    icon: "🏳️",
    target: 1,
    getProgress: colonyCount,
  },
  {
    id: "first-cargo",
    tier: "bronze",
    category: "space",
    icon: "📦",
    target: 1,
    getProgress: (user) => user.stats.cargoDeliveries,
  },
  {
    id: "distant-city",
    tier: "silver",
    category: "space",
    icon: "🌃",
    target: 6,
    getProgress: (user) =>
      user.maxOverColonies((colony) =>
        colony.id === user.homeColonyId ? 0 : colony.planet.levels.habitat,
      ),
  },
  {
    id: "expeditions-twenty-five",
    tier: "silver",
    category: "space",
    icon: "🛸",
    target: 25,
    getProgress: (user) => user.stats.expeditionsLaunched,
  },
  {
    id: "space-bridge",
    tier: "gold",
    category: "space",
    icon: "🌉",
    target: 50_000,
    getProgress: (user) => user.stats.cargoUnitsDelivered,
  },
  {
    id: "full-range",
    tier: "gold",
    category: "space",
    icon: "🔭",
    target: 6,
    getProgress: (user) => bestLevel(user, "spaceport"),
  },
  {
    id: "interstellar-colony",
    tier: "gold",
    category: "space",
    icon: "✨",
    target: 1,
    getProgress: (user) =>
      user.colonies.some((colony) => !user.getColonySystem(colony).isHome) ? 1 : 0,
  },
  {
    id: "galaxy-wide",
    tier: "legendary",
    category: "space",
    icon: "🗺️",
    target: 5,
    getProgress: (user) =>
      new Set(user.colonies.map((colony) => user.getColonySystem(colony).id)).size,
  },
  {
    id: "star-empire",
    tier: "gold",
    category: "space",
    icon: "🌌",
    target: 3,
    getProgress: colonyCount,
  },

  // --- Communauté ----------------------------------------------------------
  {
    id: "radar",
    tier: "bronze",
    category: "community",
    icon: "📡",
    target: 1,
    getProgress: (user) => bestLevel(user, "radar"),
  },
  {
    id: "first-signal",
    tier: "bronze",
    category: "community",
    icon: "✉️",
    target: 1,
    getProgress: (user) => user.stats.signalsSent,
  },
  {
    id: "first-contact",
    tier: "bronze",
    category: "community",
    icon: "🤝",
    target: 1,
    getProgress: (user) => user.stats.signalsReceived,
  },
  {
    id: "galactic-network",
    tier: "silver",
    category: "community",
    icon: "🕸️",
    target: 10,
    getProgress: (user) => user.stats.signalsReceived,
  },
  {
    id: "voice-of-the-stars",
    tier: "silver",
    category: "community",
    icon: "📻",
    target: 25,
    getProgress: (user) => user.stats.signalsSent,
  },

  // --- Habitants -------------------------------------------------------------
  {
    id: "leader-story",
    tier: "bronze",
    category: "inhabitants",
    icon: "👑",
    target: 1,
    getProgress: (user) => (user.getLeader(user.homeColonyId)?.isCustomized ? 1 : 0),
  },
  {
    id: "first-notable",
    tier: "bronze",
    category: "inhabitants",
    icon: "⭐",
    target: 1,
    getProgress: (user) => user.weeklyNotables.length,
  },
  {
    id: "chronicler",
    tier: "silver",
    category: "inhabitants",
    icon: "📜",
    target: 10,
    getProgress: (user) => user.weeklyNotables.filter((notable) => notable.isCustomized).length,
  },
  {
    id: "colony-memory",
    tier: "legendary",
    category: "inhabitants",
    icon: "🏛️",
    target: 12,
    getProgress: (user) => user.weeklyNotables.length,
  },

  // --- Temps hors ligne ------------------------------------------------------
  {
    id: "offline-hour",
    tier: "bronze",
    category: "offline",
    icon: "⏳",
    target: HOUR_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-day",
    tier: "silver",
    category: "offline",
    icon: "🌙",
    target: DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-week",
    tier: "gold",
    category: "offline",
    icon: "⌛",
    target: 7 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-month",
    tier: "gold",
    category: "offline",
    icon: "🏔️",
    target: 30 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-hundred-days",
    tier: "legendary",
    category: "offline",
    icon: "🗿",
    target: 100 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },

  // --- Régularité ------------------------------------------------------------
  {
    id: "offline-days-three",
    tier: "bronze",
    category: "streak",
    icon: "📅",
    target: 3,
    getProgress: (user) => countOfflineDays(user),
  },
  {
    id: "offline-streak-seven",
    tier: "silver",
    category: "streak",
    icon: "🔥",
    target: 7,
    getProgress: (user) => getLongestOfflineStreak(user),
  },
  {
    id: "offline-days-thirty",
    tier: "gold",
    category: "streak",
    icon: "🗓️",
    target: 30,
    getProgress: (user) => countOfflineDays(user),
  },
  {
    id: "offline-streak-thirty",
    tier: "gold",
    category: "streak",
    icon: "💪",
    target: 30,
    getProgress: (user) => getLongestOfflineStreak(user),
  },
  {
    id: "offline-days-hundred",
    tier: "legendary",
    category: "streak",
    icon: "💯",
    target: 100,
    getProgress: (user) => countOfflineDays(user),
  },
];

export function getAchievements(
  user: User,
  totalOfflineMs: number,
): Achievement[] {
  return ACHIEVEMENT_DEFINITIONS.map((definition) => {
    const record = user.achievements[definition.id];
    const progress = Math.max(0, definition.getProgress(user, totalOfflineMs));
    const unlocked = record !== undefined || progress >= definition.target;
    return {
      ...definition,
      progress: unlocked ? definition.target : progress,
      unlocked,
      reward: ACHIEVEMENT_REWARDS[definition.tier],
      claimable: record !== undefined && !record.claimed,
      claimed: record?.claimed === true,
    };
  });
}

export function getAchievementReward(id: string): number {
  const definition = ACHIEVEMENT_DEFINITIONS.find((item) => item.id === id);
  return definition ? ACHIEVEMENT_REWARDS[definition.tier] : 0;
}

/** Records the achievements reached for the first time. */
export function recordUnlockedAchievements(
  user: User,
  totalOfflineMs: number,
  now: number,
): void {
  for (const definition of ACHIEVEMENT_DEFINITIONS) {
    if (user.achievements[definition.id]) continue;
    if (definition.getProgress(user, totalOfflineMs) >= definition.target) {
      user.achievements[definition.id] = { unlockedAt: now, claimed: false };
    }
  }
}

/** Keeps only known achievements, with valid values. */
export function loadAchievementRecords(value: unknown): AchievementRecords {
  const records: AchievementRecords = {};
  if (!isRecord(value)) return records;
  for (const { id } of ACHIEVEMENT_DEFINITIONS) {
    const item = value[id];
    if (!isRecord(item) || !isFiniteNumber(item.unlockedAt)) continue;
    records[id] = { unlockedAt: item.unlockedAt, claimed: item.claimed === true };
  }
  return records;
}

function countOfflineDays(user: User): number {
  return user.periodList.days.filter((day) => day.durationMs > 0).length;
}

function getLongestOfflineStreak(user: User): number {
  const activeDays = new Set(
    user.periodList.days
      .filter((day) => day.durationMs > 0)
      .map((day) => getDayKey(day.dayStart)),
  );
  let longest = 0;

  for (const dayKey of activeDays) {
    if (activeDays.has(getPreviousDayKey(dayKey))) continue;

    let streak = 1;
    let nextDayKey = getNextDayKey(dayKey);
    while (activeDays.has(nextDayKey)) {
      streak += 1;
      nextDayKey = getNextDayKey(nextDayKey);
    }
    longest = Math.max(longest, streak);
  }

  return longest;
}

function getDayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return [
    date.getFullYear().toString().padStart(4, "0"),
    (date.getMonth() + 1).toString().padStart(2, "0"),
    date.getDate().toString().padStart(2, "0"),
  ].join("-");
}

function shiftDayKey(dayKey: string, amount: number): string {
  const [year, month, day] = dayKey.split("-").map(Number);
  const date = new Date(year, month - 1, day + amount);
  return getDayKey(date.getTime());
}

function getPreviousDayKey(dayKey: string): string {
  return shiftDayKey(dayKey, -1);
}

function getNextDayKey(dayKey: string): string {
  return shiftDayKey(dayKey, 1);
}
