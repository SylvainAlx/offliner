import { useMemo } from "react";
import PixelRuns from "../planet/PixelRuns";
import { FLAG_HEIGHT, FLAG_WIDTH, getFlagRuns } from "../../utils/flag";

/** The nation's flag; decorative unless it is given a label. */
export default function Flag({
  flag,
  label,
  className = "block w-full",
}: {
  flag: string;
  label?: string;
  className?: string;
}) {
  const runs = useMemo(() => getFlagRuns(flag), [flag]);
  return (
    <svg
      className={`${className} [shape-rendering:crispEdges]`}
      viewBox={`0 0 ${FLAG_WIDTH} ${FLAG_HEIGHT}`}
      role={label ? "img" : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <PixelRuns runs={runs} />
    </svg>
  );
}
