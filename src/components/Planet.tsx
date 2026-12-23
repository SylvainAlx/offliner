import { useMemo, useState } from "react";
import Card from "./ui/Card";
import { useActiveColony } from "../stores/userStore";
import { getPlanetKind } from "../models/planet";
import PlanetSprite from "./PlanetSprite";
import ConstructionInProgress from "./planet/ConstructionInProgress";
import BuildingGrid from "./planet/BuildingGrid";
import PlanetBalance from "./planet/PlanetBalance";
import OffliniumExchange from "./planet/OffliniumExchange";
import FeastPanel from "./planet/FeastPanel";
import PopulationPanel from "./planet/PopulationPanel";
import PlanetLeader from "./planet/PlanetLeader";
import PlanetRename from "./planet/PlanetRename";
import PlanetSurface from "./planet/PlanetSurface";
import PlanetViewToggle from "./planet/PlanetViewToggle";
import {
  loadPlanetView,
  savePlanetView,
  type PlanetView,
} from "./planet/planetView";
import { planetKindLabel } from "../i18n/labels";
import { useTranslation } from "react-i18next";

export default function Planet({ onOpenInhabitants }: { onOpenInhabitants: () => void }) {
  const { t } = useTranslation("planet");
  const planet = useActiveColony().planet;
  const kind = useMemo(
    () => getPlanetKind({ seed: planet.seed, kind: planet.kind }),
    [planet.seed, planet.kind],
  );
  const [view, setView] = useState<PlanetView>(loadPlanetView);

  function changeView(next: PlanetView) {
    savePlanetView(next);
    setView(next);
  }

  return (
    <Card
      ariaLabel={t("aria")}
      title={planet.name}
      titleAction={<PlanetRename />}
      subtitle={t("subtitle", {
        kind: planetKindLabel(kind),
        used: planet.usedFields,
        fields: planet.fields,
      })}
      headerExtra={<PlanetLeader onOpenInhabitants={onOpenInhabitants} />}
      headerAside={
        <PlanetSprite
          seed={planet.seed}
          kind={kind}
          className="block size-20 animate-[planet-float_6s_ease-in-out_infinite] [image-rendering:pixelated] [shape-rendering:crispEdges] motion-reduce:animate-none sm:size-24"
        />
      }
    >
      <PlanetViewToggle view={view} onChange={changeView} />
      {view === "surface" && <PlanetSurface />}
      <ConstructionInProgress />
      {view === "list" && <BuildingGrid />}
      <PopulationPanel />
      <PlanetBalance />
      <FeastPanel />
      <OffliniumExchange />
    </Card>
  );
}
