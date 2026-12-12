import type { User } from "./user";
import type { BuildingType } from "./buildings";
import { isFiniteNumber, isRecord } from "../utils/sanitize";

export type AchievementCategory =
  | "Planète"
  | "Exploration spatiale"
  | "Habitants"
  | "Communauté"
  | "Temps hors ligne"
  | "Régularité"
  | "Score";

export type AchievementTier = "bronze" | "silver" | "gold" | "legendary";

export const ACHIEVEMENT_TIER_LABELS: Record<AchievementTier, string> = {
  bronze: "Bronze",
  silver: "Argent",
  gold: "Or",
  legendary: "Légendaire",
};

/** Offlinium given once for each achievement of a tier. */
export const ACHIEVEMENT_REWARDS: Record<AchievementTier, number> = {
  bronze: 50,
  silver: 150,
  gold: 500,
  legendary: 1500,
};

export interface AchievementDefinition {
  id: string;
  tier: AchievementTier;
  title: string;
  description: string;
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
    title: "Premiers points",
    description: "Atteignez 10 points de score.",
    category: "Score",
    icon: "🥉",
    target: 10,
    getProgress: (user) => user.score,
  },
  {
    id: "score-hundred",
    tier: "silver",
    title: "Empire naissant",
    description: "Atteignez 100 points de score.",
    category: "Score",
    icon: "🥈",
    target: 100,
    getProgress: (user) => user.score,
  },
  {
    id: "score-thousand",
    tier: "silver",
    title: "Puissance planétaire",
    description: "Atteignez 1 000 points de score.",
    category: "Score",
    icon: "🥇",
    target: 1000,
    getProgress: (user) => user.score,
  },
  {
    id: "score-ten-thousand",
    tier: "gold",
    title: "Légende des étoiles",
    description: "Atteignez 10 000 points de score.",
    category: "Score",
    icon: "🏆",
    target: 10000,
    getProgress: (user) => user.score,
  },
  {
    id: "score-hundred-thousand",
    tier: "legendary",
    title: "Hégémonie galactique",
    description: "Atteignez 100 000 points de score.",
    category: "Score",
    icon: "👑",
    target: 100000,
    getProgress: (user) => user.score,
  },

  // --- Dyson sphere ------------------------------------------------------------
  {
    id: "dyson-first",
    tier: "silver",
    title: "Premiers panneaux",
    description: "Terminez le premier palier de la sphère de Dyson.",
    category: "Exploration spatiale",
    icon: "🛰️",
    target: 1,
    getProgress: (user) => user.dyson.stage,
  },
  {
    id: "dyson-half",
    tier: "gold",
    title: "Étoile à demi voilée",
    description: "Atteignez le palier 5 de la sphère de Dyson.",
    category: "Exploration spatiale",
    icon: "🌗",
    target: 5,
    getProgress: (user) => user.dyson.stage,
  },
  {
    id: "dyson-complete",
    tier: "legendary",
    title: "Civilisation de type II",
    description:
      "Achevez la sphère de Dyson : votre civilisation capte toute l'énergie de son étoile (type II sur l'échelle de Kardachev).",
    category: "Exploration spatiale",
    icon: "☀️",
    target: 10,
    getProgress: (user) => user.dyson.stage,
  },

  // --- Planète ---------------------------------------------------------------
  {
    id: "first-building",
    tier: "bronze",
    title: "Premières fondations",
    description: "Terminez votre premier bâtiment.",
    category: "Planète",
    icon: "🏗️",
    target: 1,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },
  {
    id: "village",
    tier: "bronze",
    title: "Premiers foyers",
    description: "Construisez l'habitat pour loger vos colons.",
    category: "Planète",
    icon: "🏘️",
    target: 1,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "laboratory",
    tier: "bronze",
    title: "Esprit scientifique",
    description: "Construisez le laboratoire.",
    category: "Planète",
    icon: "🔬",
    target: 1,
    getProgress: (user) => bestLevel(user, "laboratory"),
  },
  {
    id: "city",
    tier: "silver",
    title: "Quartiers animés",
    description: "Montez l'habitat au niveau 6.",
    category: "Planète",
    icon: "🏙️",
    target: 6,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "population-hundred",
    tier: "silver",
    title: "Centaine",
    description: "Atteignez 100 habitants, toutes planètes confondues.",
    category: "Planète",
    icon: "👥",
    target: 100,
    getProgress: totalPopulation,
  },
  {
    id: "mine-ten",
    tier: "gold",
    title: "Filon profond",
    description: "Montez la mine de métal au niveau 10.",
    category: "Planète",
    icon: "⛏️",
    target: 10,
    getProgress: (user) => bestLevel(user, "metalMine"),
  },
  {
    id: "farm-ten",
    tier: "silver",
    title: "Greniers pleins",
    description: "Montez la ferme au niveau 10.",
    category: "Planète",
    icon: "🌾",
    target: 10,
    getProgress: (user) => bestLevel(user, "farm"),
  },
  {
    id: "reactor-ten",
    tier: "silver",
    title: "Cœur nucléaire",
    description: "Montez le réacteur au niveau 10.",
    category: "Planète",
    icon: "⚡",
    target: 10,
    getProgress: (user) => bestLevel(user, "reactor"),
  },
  {
    id: "builder",
    tier: "silver",
    title: "Bâtisseur",
    description: "Cumulez 50 niveaux de bâtiments sur vos planètes.",
    category: "Planète",
    icon: "🧱",
    target: 50,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },
  {
    id: "population-five-hundred",
    tier: "gold",
    title: "Cité florissante",
    description: "Atteignez 500 habitants, toutes planètes confondues.",
    category: "Planète",
    icon: "🎉",
    target: 500,
    getProgress: totalPopulation,
  },
  {
    id: "academy",
    tier: "silver",
    title: "Académie des sciences",
    description: "Montez le laboratoire au niveau 5.",
    category: "Planète",
    icon: "🎓",
    target: 5,
    getProgress: (user) => bestLevel(user, "laboratory"),
  },
  {
    id: "metropolis",
    tier: "gold",
    title: "Horizon urbain",
    description: "Montez l'habitat au niveau 11.",
    category: "Planète",
    icon: "🌆",
    target: 11,
    getProgress: (user) => bestLevel(user, "habitat"),
  },
  {
    id: "population-thousand",
    tier: "gold",
    title: "Mille âmes",
    description: "Atteignez 1 000 habitants, toutes planètes confondues.",
    category: "Planète",
    icon: "🌍",
    target: 1000,
    getProgress: totalPopulation,
  },
  {
    id: "mine-twenty",
    tier: "gold",
    title: "Noyau planétaire",
    description: "Montez la mine de métal au niveau 20.",
    category: "Planète",
    icon: "🌋",
    target: 20,
    getProgress: (user) => bestLevel(user, "metalMine"),
  },
  {
    id: "architect",
    tier: "gold",
    title: "Architecte planétaire",
    description: "Cumulez 150 niveaux de bâtiments sur vos planètes.",
    category: "Planète",
    icon: "📐",
    target: 150,
    getProgress: (user) => user.sumOverColonies((colony) => colony.planet.totalLevels),
  },

  // --- Exploration spatiale ------------------------------------------------
  {
    id: "spaceport",
    tier: "bronze",
    title: "Vers les étoiles",
    description: "Construisez le spatioport et découvrez votre système planétaire.",
    category: "Exploration spatiale",
    icon: "🚀",
    target: 1,
    getProgress: (user) => bestLevel(user, "spaceport"),
  },
  {
    id: "first-expedition",
    tier: "bronze",
    title: "Premier envol",
    description: "Lancez votre première expédition.",
    category: "Exploration spatiale",
    icon: "🛫",
    target: 1,
    getProgress: (user) => user.stats.expeditionsLaunched,
  },
  {
    id: "first-colony",
    tier: "gold",
    title: "Nouveau monde",
    description: "Fondez votre première colonie.",
    category: "Exploration spatiale",
    icon: "🏳️",
    target: 1,
    getProgress: colonyCount,
  },
  {
    id: "first-cargo",
    tier: "bronze",
    title: "Ligne commerciale",
    description: "Livrez un premier cargo à l'une de vos planètes.",
    category: "Exploration spatiale",
    icon: "📦",
    target: 1,
    getProgress: (user) => user.stats.cargoDeliveries,
  },
  {
    id: "distant-city",
    tier: "silver",
    title: "Colonie prospère",
    description: "Montez l'habitat d'une colonie au niveau 6.",
    category: "Exploration spatiale",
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
    title: "Flotte rodée",
    description: "Lancez 25 expéditions.",
    category: "Exploration spatiale",
    icon: "🛸",
    target: 25,
    getProgress: (user) => user.stats.expeditionsLaunched,
  },
  {
    id: "space-bridge",
    tier: "gold",
    title: "Pont spatial",
    description: "Livrez 50 000 unités de métal et d'alimentation par cargo.",
    category: "Exploration spatiale",
    icon: "🌉",
    target: 50_000,
    getProgress: (user) => user.stats.cargoUnitsDelivered,
  },
  {
    id: "full-range",
    tier: "gold",
    title: "Portée maximale",
    description: "Montez un spatioport au niveau 6 : tout le système est à portée.",
    category: "Exploration spatiale",
    icon: "🔭",
    target: 6,
    getProgress: (user) => bestLevel(user, "spaceport"),
  },
  {
    id: "interstellar-colony",
    tier: "gold",
    title: "Au-delà de l'étoile",
    description: "Fondez une colonie dans un système voisin.",
    category: "Exploration spatiale",
    icon: "✨",
    target: 1,
    getProgress: (user) =>
      user.colonies.some((colony) => !user.getColonySystem(colony).isHome) ? 1 : 0,
  },
  {
    id: "galaxy-wide",
    tier: "legendary",
    title: "Maîtres de la carte",
    description: "Possédez une planète dans chacun des 5 systèmes de la carte stellaire.",
    category: "Exploration spatiale",
    icon: "🗺️",
    target: 5,
    getProgress: (user) =>
      new Set(user.colonies.map((colony) => user.getColonySystem(colony).id)).size,
  },
  {
    id: "star-empire",
    tier: "gold",
    title: "Empire stellaire",
    description: "Possédez 3 colonies en plus de votre planète de départ.",
    category: "Exploration spatiale",
    icon: "🌌",
    target: 3,
    getProgress: colonyCount,
  },

  // --- Communauté ----------------------------------------------------------
  {
    id: "radar",
    tier: "bronze",
    title: "À l'écoute",
    description: "Construisez le radar.",
    category: "Communauté",
    icon: "📡",
    target: 1,
    getProgress: (user) => bestLevel(user, "radar"),
  },
  {
    id: "first-signal",
    tier: "bronze",
    title: "Premier signal",
    description: "Émettez un signal vers l'espace.",
    category: "Communauté",
    icon: "✉️",
    target: 1,
    getProgress: (user) => user.stats.signalsSent,
  },
  {
    id: "first-contact",
    tier: "bronze",
    title: "Contact établi",
    description: "Captez le signal de la planète d'un autre joueur.",
    category: "Communauté",
    icon: "🤝",
    target: 1,
    getProgress: (user) => user.stats.signalsReceived,
  },
  {
    id: "galactic-network",
    tier: "silver",
    title: "Réseau galactique",
    description: "Captez 10 signaux venus d'autres planètes.",
    category: "Communauté",
    icon: "🕸️",
    target: 10,
    getProgress: (user) => user.stats.signalsReceived,
  },
  {
    id: "voice-of-the-stars",
    tier: "silver",
    title: "Voix des étoiles",
    description: "Émettez 25 signaux.",
    category: "Communauté",
    icon: "📻",
    target: 25,
    getProgress: (user) => user.stats.signalsSent,
  },

  // --- Habitants -------------------------------------------------------------
  {
    id: "leader-story",
    tier: "bronze",
    title: "Biographe",
    description: "Donnez un nom, un titre et une histoire à votre chef planétaire.",
    category: "Habitants",
    icon: "👑",
    target: 1,
    getProgress: (user) => (user.getLeader(user.homeColonyId)?.isCustomized ? 1 : 0),
  },
  {
    id: "first-notable",
    tier: "bronze",
    title: "Habitant de la semaine",
    description: "Accueillez votre premier habitant de la semaine.",
    category: "Habitants",
    icon: "⭐",
    target: 1,
    getProgress: (user) => user.weeklyNotables.length,
  },
  {
    id: "chronicler",
    tier: "silver",
    title: "Chroniqueur",
    description: "Racontez l'histoire de 10 habitants de la semaine.",
    category: "Habitants",
    icon: "📜",
    target: 10,
    getProgress: (user) => user.weeklyNotables.filter((notable) => notable.isCustomized).length,
  },
  {
    id: "colony-memory",
    tier: "legendary",
    title: "Mémoire de la colonie",
    description: "Accueillez 12 habitants de la semaine.",
    category: "Habitants",
    icon: "🏛️",
    target: 12,
    getProgress: (user) => user.weeklyNotables.length,
  },

  // --- Temps hors ligne ------------------------------------------------------
  {
    id: "offline-hour",
    tier: "bronze",
    title: "Première heure",
    description: "Cumulez une heure passée hors ligne.",
    category: "Temps hors ligne",
    icon: "⏳",
    target: HOUR_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-day",
    tier: "silver",
    title: "Journée déconnectée",
    description: "Cumulez 24 heures passées hors ligne.",
    category: "Temps hors ligne",
    icon: "🌙",
    target: DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-week",
    tier: "gold",
    title: "Maître du temps",
    description: "Cumulez une semaine passée hors ligne.",
    category: "Temps hors ligne",
    icon: "⌛",
    target: 7 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-month",
    tier: "gold",
    title: "Ermite numérique",
    description: "Cumulez 30 jours passés hors ligne.",
    category: "Temps hors ligne",
    icon: "🏔️",
    target: 30 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },
  {
    id: "offline-hundred-days",
    tier: "legendary",
    title: "Légende déconnectée",
    description: "Cumulez 100 jours passés hors ligne.",
    category: "Temps hors ligne",
    icon: "🗿",
    target: 100 * DAY_MS,
    getProgress: (_, totalOfflineMs) => totalOfflineMs,
  },

  // --- Régularité ------------------------------------------------------------
  {
    id: "offline-days-three",
    tier: "bronze",
    title: "Régulier",
    description: "Passez hors ligne pendant trois jours différents.",
    category: "Régularité",
    icon: "📅",
    target: 3,
    getProgress: (user) => countOfflineDays(user),
  },
  {
    id: "offline-streak-seven",
    tier: "silver",
    title: "Rituel quotidien",
    description: "Passez hors ligne au moins une fois pendant sept jours consécutifs.",
    category: "Régularité",
    icon: "🔥",
    target: 7,
    getProgress: (user) => getLongestOfflineStreak(user),
  },
  {
    id: "offline-days-thirty",
    tier: "gold",
    title: "Habitué",
    description: "Passez hors ligne pendant 30 jours différents.",
    category: "Régularité",
    icon: "🗓️",
    target: 30,
    getProgress: (user) => countOfflineDays(user),
  },
  {
    id: "offline-streak-thirty",
    tier: "gold",
    title: "Un mois sans faille",
    description: "Passez hors ligne au moins une fois pendant 30 jours consécutifs.",
    category: "Régularité",
    icon: "💪",
    target: 30,
    getProgress: (user) => getLongestOfflineStreak(user),
  },
  {
    id: "offline-days-hundred",
    tier: "legendary",
    title: "Centenaire",
    description: "Passez hors ligne pendant 100 jours différents.",
    category: "Régularité",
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
