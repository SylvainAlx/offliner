import i18n from "i18next";
import LanguageDetector from "i18next-browser-languagedetector";
import { initReactI18next } from "react-i18next";
import { FALLBACK_LANGUAGE, SUPPORTED_LANGUAGES, type Language } from "./languages";
import { NAMESPACES, RESOURCES } from "./resources";
import { formatOf } from "./grammar";

/**
 * The language is a display preference, like the theme: it is kept on this
 * device, outside the game save. On a first visit it follows the device:
 * "fr-CA" gives French, a language the game does not speak gives English.
 */
export const LANGUAGE_STORAGE_KEY = "offliner:language";

function syncDocumentLanguage(language: string): void {
  if (typeof document !== "undefined") document.documentElement.lang = language;
}

i18n.on("languageChanged", syncDocumentLanguage);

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
      caches: ["localStorage"],
      convertDetectedLanguage: (language) => language.split("-")[0],
    },
  });

// Grammar that depends on the language, used as {{name, of}} in the texts.
i18n.services.formatter?.add("of", (value: string, language) => formatOf(value, language));

export { getLanguage } from "./locale";

export function setLanguage(language: Language): Promise<unknown> {
  return i18n.changeLanguage(language);
}

export default i18n;
