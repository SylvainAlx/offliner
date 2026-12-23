import { generatePlanetName } from "./planet";
import { drawFlagPattern, sanitizeFlag } from "../utils/flag";
import { MAX_MOTTO_LENGTH } from "../utils/constants";
import { isFiniteNumber, isRecord, sanitizeName, sanitizeText } from "../utils/sanitize";

/**
 * The nation that rules the player's planets, from its palace. It is only
 * there to be imagined: nothing in it changes the game, the regime included,
 * so that the player picks what they like rather than what pays.
 */

/** Names and descriptions: i18n/locales/<language>/nation.json. */
export const REGIMES = [
  "republic",
  "federation",
  "empire",
  "kingdom",
  "council",
  "technocracy",
  "commune",
  "league",
] as const;

export type Regime = (typeof REGIMES)[number];

export const REGIME_ICONS: Record<Regime, string> = {
  republic: "🗳️",
  federation: "🤝",
  empire: "🦅",
  kingdom: "👑",
  council: "🦉",
  technocracy: "🧪",
  commune: "🌱",
  league: "⚖️",
};

/** What the player chooses. */
export interface NationIdentity {
  name: string;
  /** Empty without a motto. */
  motto: string;
  regime: Regime;
  /** See utils/flag. */
  flag: string;
}

export interface Nation extends NationIdentity {
  foundedAt: number;
}

export const DEFAULT_FLAG = drawFlagPattern("planet", 12, 6, 0);

/** "Velora", "Zenthus"…: a planet's name without its number. */
export function generateNationName(random: () => number = Math.random): string {
  return generatePlanetName(random).split(" ")[0];
}

/** The nation with this identity, cleaned; null when it has no usable name or flag. */
export function foundNation(identity: NationIdentity, foundedAt: number): Nation | null {
  return loadNation({ ...identity, foundedAt });
}

/** A nation read from a save, validated field by field. */
export function loadNation(value: unknown): Nation | null {
  if (!isRecord(value)) return null;
  const name = sanitizeName(value.name);
  const flag = sanitizeFlag(value.flag);
  const regime = REGIMES.find((item) => item === value.regime);
  if (!name || !flag || !regime || !isFiniteNumber(value.foundedAt)) return null;
  return {
    name,
    motto: sanitizeText(value.motto, MAX_MOTTO_LENGTH) ?? "",
    regime,
    flag,
    foundedAt: value.foundedAt,
  };
}
