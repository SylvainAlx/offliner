import RenameButton from "../ui/RenameButton";
import { useUser } from "../../stores/userStore";
import { useTranslation } from "react-i18next";
import { generatePlanetName } from "../../models/planet";

/** The pencil next to the planet's name. */
export default function PlanetRename() {
  const { t } = useTranslation("planet");
  const planetName = useUser((state) => state.user.activeColony.planet.name);
  const renamePlanet = useUser((state) => state.renamePlanet);
  return (
    <RenameButton
      label={t("rename")}
      currentName={planetName}
      onRename={renamePlanet}
      generateName={generatePlanetName}
    />
  );
}
