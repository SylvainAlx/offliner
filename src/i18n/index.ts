import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { FALLBACK_LANGUAGE, SUPPORTED_LANGUAGES, type Language } from "./languages";
import { NAMESPACES, RESOURCES } from "./resources";
import { formatOf } from "./grammar";

/**
 * The language is a display preference, like the theme: it is kept on this
 * device, outside the game save. Until the player chooses one, it follows the
 * device at every launch: "fr-CA" gives French, a language the game does not
 * speak gives English. Only a choice made with setLanguage is stored.
 */
export const LANGUAGE_STORAGE_KEY = "offliner:language";

/**
 * The page's language and tab title follow the game's. index.html stays in
 * French: it is the one address search engines read.
 */
function syncDocument(language: string): void {
  if (typeof document === "undefined") return;
  document.documentElement.lang = language;
  document.title = i18n.t("common:documentTitle", { lng: language });
}

i18n.on("languageChanged", syncDocument);

void i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: RESOURCES,
    ns: NAMESPACES,
    supportedLngs: SUPPORTED_LANGUAGES,
    fallbackLng: FALLBACK_LANGUAGE,
    // Every text is bundled: no loading, the first render is already translated.
    initAsync: false,
    interpolation: { escapeValue: false }, // React escapes already.
    returnNull: false,
    detection: {
      order: ["localStorage", "navigator"],
      lookupLocalStorage: LANGUAGE_STORAGE_KEY,
      // A detected language is not stored: it would pass for a choice.
      caches: [],
      convertDetectedLanguage: (language) => language.split("-")[0],
    },
  });

// Grammar that depends on the language, used as {{name, of}} in the texts.
i18n.services.formatter?.add("of", (value: string, language) => formatOf(value, language));

export { getLanguage } from "./locale";

/** The player's own choice: it wins over the device from now on. */
export function setLanguage(language: Language): Promise<unknown> {
  try {
    localStorage.setItem(LANGUAGE_STORAGE_KEY, language);
  } catch {
    // Storage refused: the choice lasts until the app is closed.
  }
  return i18n.changeLanguage(language);
}

export default i18n;
