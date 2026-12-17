import BuildingLocked from "../BuildingLocked";
import { useTranslation } from "react-i18next";

/** Shown in place of the star system until the spaceport is built. */
export default function SystemLocked({ onGoToPlanet }: { onGoToPlanet: () => void }) {
  const { t } = useTranslation("space");
  return (
    <BuildingLocked
      type="spaceport"
      title={t("locked.title")}
      subtitle={t("locked.subtitle")}
      purpose={t("locked.purpose")}
      onGoToPlanet={onGoToPlanet}
    />
  );
}
