import type { ShipPad } from "../../hooks/useShipPad";
import type { BuildingSprite, BuildingSpriteRun } from "../../utils/buildingSprite";
import PixelRuns from "./PixelRuns";

/** The rocket: on its pad, taking off, landing, or away. */
function Rocket({ runs, pad }: { runs: BuildingSpriteRun[]; pad: ShipPad }) {
  const kind = pad.animation?.kind;
  if (pad.isAway && kind !== "liftoff") return null;
  const motion = pad.isAway ? "ship-liftoff" : kind === "landing" ? "ship-landing" : undefined;

  return (
    // A new key plays the animation again.
    <g key={pad.animation?.key} className={motion}>
      <PixelRuns runs={runs} />
      {motion && (
        <g className="ship-flame">
          <rect x={15} y={15} width={4} height={1} fill="#fde047" />
          <rect x={16} y={16} width={2} height={2} fill="#f97316" />
        </g>
      )}
    </g>
  );
}

/** What moves on a building, drawn over it (CSS animates each part). */
export default function BuildingParts({
  parts,
  pad,
}: {
  parts: NonNullable<BuildingSprite["parts"]>;
  pad: ShipPad;
}) {
  return (
    <>
      {parts.map(({ part, runs }) =>
        part === "rocket" ? (
          <Rocket key={part} runs={runs} pad={pad} />
        ) : (
          <g key={part} className={`fx-${part}`}>
            <PixelRuns runs={runs} />
          </g>
        ),
      )}
    </>
  );
}
