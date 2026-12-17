import { useTranslation } from "react-i18next";
import Card from "./ui/Card";
import ChoiceGroup from "./ui/ChoiceGroup";
import { getLanguage, setLanguage } from "../i18n";
import { LANGUAGE_NAMES, SUPPORTED_LANGUAGES } from "../i18n/languages";

export default function LanguageSettings() {
  const { t } = useTranslation("settings");

  return (
    <Card
      ariaLabel={t("language.title")}
      title={t("language.title")}
      subtitle={t("language.subtitle")}
    >
      <ChoiceGroup
        ariaLabel={t("language.groupLabel")}
        choices={SUPPORTED_LANGUAGES.map((language) => ({
          value: language,
          // Each name in its own language: a lost visitor still finds theirs.
          label: LANGUAGE_NAMES[language],
          lang: language,
        }))}
        selected={getLanguage()}
        onSelect={(language) => void setLanguage(language)}
      />
    </Card>
  );
}
