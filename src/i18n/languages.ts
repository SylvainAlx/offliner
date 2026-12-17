/**
 * The languages of the interface. To add one:
 * 1. copy `locales/fr/` to `locales/<code>/` and translate every JSON value;
 * 2. add the code below, with its name written in that language;
 * 3. import its folder in `resources.ts`.
 * TypeScript and tests/i18n refuse a missing key or a lost placeholder.
 */
export const SUPPORTED_LANGUAGES = ["fr", "en"] as const;

export type Language = (typeof SUPPORTED_LANGUAGES)[number];

/** The language the texts are written in first: every other one follows it. */
export const SOURCE_LANGUAGE: Language = "fr";

/** For a visitor whose device speaks none of the supported languages. */
export const FALLBACK_LANGUAGE: Language = "en";

/** Each name in its own language, so that anyone finds theirs. */
export const LANGUAGE_NAMES: Record<Language, string> = {
  fr: "Français",
  en: "English",
};

export function isLanguage(value: unknown): value is Language {
  return SUPPORTED_LANGUAGES.includes(value as Language);
}
