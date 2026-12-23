import { SCENE_SIDE_MARGIN, SCENE_WIDTH } from "../../utils/surfaceScene";

const COLORS = ["#f87171", "#fbbf24", "#c084fc", "#34d399"];
/** Distance between two lanterns, and lanterns from one post to the next. */
const SPACING = 8.5;
const SWAG = 4;
/** Height of the string at its ends, and how much lower it hangs between them. */
const TOP = 18;
const SAG = 4;

const LANTERNS = Array.from(
  { length: Math.floor((SCENE_WIDTH + 2 * SCENE_SIDE_MARGIN) / SPACING) },
  (_, index) => {
    const step = (index % SWAG) / SWAG;
    return {
      x: Math.round(index * SPACING - SCENE_SIDE_MARGIN),
      y: Math.round(TOP + SAG * 4 * step * (1 - step)),
      color: COLORS[index % COLORS.length],
    };
  },
);

const STRING = LANTERNS.map(({ x, y }) => `${x + 1},${y}`).join(" ");

/** Lanterns strung over the buildings while the planet is feasting. */
export default function SurfaceLanterns() {
  return (
    <g aria-hidden="true">
      <polyline points={STRING} fill="none" stroke="#94a3b8" strokeWidth={0.4} />
      {LANTERNS.map(({ x, y, color }, index) => (
        <g key={x} className={`feast-lantern ${index % 2 ? "feast-lantern-late" : ""}`}>
          <rect x={x} y={y} width={2} height={3} fill={color} />
          <rect x={x} y={y + 1} width={1} height={1} fill="#fef3c7" />
        </g>
      ))}
    </g>
  );
}
