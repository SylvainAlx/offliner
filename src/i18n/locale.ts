import i18n from "i18next";
import { FALLBACK_LANGUAGE, isLanguage, type Language } from "./languages";

/**
 * The language shown, one of SUPPORTED_LANGUAGES. Light on purpose: models
 * and formatters import it to pass to Intl, without React or the detector.
 */
export function getLanguage(): Language {
  const language = i18n.resolvedLanguage;
  return isLanguage(language) ? language : FALLBACK_LANGUAGE;
}
