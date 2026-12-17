import { useTranslation } from "react-i18next";
import Card from "./ui/Card";
import ChoiceGroup from "./ui/ChoiceGroup";
import { useTheme } from "../stores/themeStore";
import { THEME_PREFERENCES } from "../utils/theme";

const ICONS = { system: "🖥️", light: "☀️", dark: "🌙" } as const;

export default function ThemeSettings() {
  const { t } = useTranslation("settings");
  const preference = useTheme((state) => state.preference);
  const setPreference = useTheme((state) => state.setPreference);

  return (
    <Card
      ariaLabel={t("theme.title")}
      title={t("theme.title")}
      subtitle={t("theme.subtitle")}
    >
      <ChoiceGroup
        ariaLabel={t("theme.groupLabel")}
        choices={THEME_PREFERENCES.map((option) => ({
          value: option,
          label: t(`theme.${option}`),
          icon: ICONS[option],
        }))}
        selected={preference}
        onSelect={setPreference}
      />
    </Card>
  );
}
