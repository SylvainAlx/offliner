import type { Language } from "./languages";
import fr from "./locales/fr";
import en from "./locales/en";

/**
 * One namespace per area of the game, one JSON file per namespace and
 * language, gathered by `locales/<language>/index.ts`. The French files are
 * the reference: their keys type `t()`.
 */
export type Messages = typeof fr;

/**
 * Typed as `Messages`: a namespace or a key missing from a translation fails
 * the build. Extra keys, empty texts and lost placeholders: see tests/i18n.
 */
export const RESOURCES: Record<Language, Messages> = { fr, en };

export const NAMESPACES = Object.keys(fr) as (keyof Messages)[];
