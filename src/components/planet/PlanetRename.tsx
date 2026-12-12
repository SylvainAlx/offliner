import RenameButton from "../ui/RenameButton";
import { useUser } from "../../stores/userStore";

/** The pencil next to the planet's name. */
export default function PlanetRename() {
  const planetName = useUser((state) => state.user.activeColony.planet.name);
  const renamePlanet = useUser((state) => state.renamePlanet);
  return (
    <RenameButton
      label="Renommer la planète"
      currentName={planetName}
      onRename={renamePlanet}
    />
  );
}
