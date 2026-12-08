import { useMemo } from "react";
import { DYSON_SPRITE_SIZE, generateDysonSprite } from "../utils/dysonSprite";
import PixelRuns from "./planet/PixelRuns";

/**
 * The sphere around a star, as an SVG nested in a scene: `x`, `y` and `size`
 * are in the scene's units. The light of the building site blinks.
 */
export default function DysonSphere({
  stage,
  x,
  y,
  size,
}: {
  stage: number;
  x: number;
  y: number;
  size: number;
}) {
  const { runs, site } = useMemo(() => generateDysonSprite(stage), [stage]);

  return (
    <svg
      x={x}
      y={y}
      width={size}
      height={size}
      viewBox={`0 0 ${DYSON_SPRITE_SIZE} ${DYSON_SPRITE_SIZE}`}
      shapeRendering="crispEdges"
      aria-hidden="true"
    >
      <PixelRuns runs={runs} />
      {site && <rect className="fx-glow" x={site.x} y={site.y} width={1} height={1} fill="#fbbf24" />}
    </svg>
  );
}
