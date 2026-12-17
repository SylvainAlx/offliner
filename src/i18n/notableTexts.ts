import i18n from "i18next";
import sourceInhabitants from "./locales/fr/inhabitants.json";
import type { Notable, NotableChanges } from "../models/notable";

/**
 * Inhabitants arrive with a title and, for leaders, a story, saved in French
 * (models/notable). Those default texts, recognized word for word, are shown
 * in the player's language; whatever the player wrote is shown as written. Radar signals carry the
 * leader's title too: a default one is translated the same way.
 */

type TitleKey =
  | "titles.leader"
  | "titles.rescued"
  | `titles.weekly.${keyof typeof sourceInhabitants.titles.weekly}`;

const TITLE_KEYS = new Map<string, TitleKey>([
  [sourceInhabitants.titles.leader, "titles.leader"],
  [sourceInhabitants.titles.rescued, "titles.rescued"],
  ...Object.entries(sourceInhabitants.titles.weekly).map(
    ([key, title]) => [title, `titles.weekly.${key}`] as [string, TitleKey],
  ),
]);

const ESCAPED_STORY = sourceInhabitants.leaderStory.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
/** "Guide la colonie de Velora depuis le premier jour." → "Velora". */
const LEADER_STORY = new RegExp(
  `^${ESCAPED_STORY.replace(/\{\{planet, of\}\}/, "(?:de |d')(.+)")}$`,
);

/** A title as shown: a default one in the player's language. */
export function notableTitle(title: string): string {
  const key = TITLE_KEYS.get(title);
  return key ? i18n.t(`inhabitants:${key}`) : title;
}

/** A story as shown: the leader's default one in the player's language. */
export function notableDescription(description: string): string {
  const planet = LEADER_STORY.exec(description)?.[1];
  return planet ? i18n.t("inhabitants:leaderStory", { planet }) : description;
}

/**
 * What to save from the edit form. A default text the player left as shown,
 * in their language, is saved as the French original: it keeps following
 * the language, instead of staying in the one of the day.
 */
export function toStoredNotableTexts(
  notable: Pick<Notable, "title" | "description">,
  changes: NotableChanges,
): NotableChanges {
  return {
    name: changes.name,
    title:
      changes.title.trim() === notableTitle(notable.title) ? notable.title : changes.title,
    description:
      changes.description.trim() === notableDescription(notable.description)
        ? notable.description
        : changes.description,
  };
}
