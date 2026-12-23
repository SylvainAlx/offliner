import { useMemo } from "react";
import { FLAG_HEIGHT, FLAG_WIDTH, getFlagRuns } from "../../utils/flag";
import PixelRuns from "./PixelRuns";

/** The nation's flag on the palace's pole, in the pixels of its sprite. */
export default function PalaceFlag({ flag }: { flag: string }) {
  const runs = useMemo(() => getFlagRuns(flag), [flag]);
  return (
    <g aria-hidden="true">
      <rect x={16} y={-5} width={1} height={7} fill="#fbbf24" />
      <rect x={16.6} y={-5.4} width={9.8} height={6.8} fill="#1f1633" />
      <svg x={17} y={-5} width={9} height={6} viewBox={`0 0 ${FLAG_WIDTH} ${FLAG_HEIGHT}`}>
        <PixelRuns runs={runs} />
      </svg>
    </g>
  );
}
