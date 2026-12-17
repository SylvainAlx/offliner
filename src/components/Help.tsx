import type { ComponentType } from "react";
import type { Language } from "../i18n/languages";
import { getLanguage } from "../i18n/locale";
import HelpEn from "./help/HelpEn";
import HelpFr from "./help/HelpFr";

/**
 * The in-game help, written out in each language rather than cut into keys:
 * it is read as a text, its figures taken from the game's constants. A language
 * without its version does not compile.
 */
const HELP: Record<Language, ComponentType> = { fr: HelpFr, en: HelpEn };

export default function Help() {
  const Content = HELP[getLanguage()];
  return <Content />;
}
