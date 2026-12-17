import { useUser } from "../../stores/userStore";
import PlanetSection from "../PlanetSection";
import ConstructionControls from "./ConstructionControls";
import { useTranslation } from "react-i18next";

/** The building being built, with what it takes to finish it sooner. */
export default function ConstructionInProgress() {
  const { t } = useTranslation("planet");
  const isBuilding = useUser((state) => state.user.activeColony.planet.construction !== null);

  if (!isBuilding) return null;

  return (
    <PlanetSection
      title={t("construction.title")}
      subtitle={t("construction.subtitle")}
    >
      <ConstructionControls />
    </PlanetSection>
  );
}
