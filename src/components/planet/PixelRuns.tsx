/** Pixel art as horizontal runs of one color, one scene pixel high. */
export default function PixelRuns({
  runs,
}: {
  runs: Array<{ x: number; y: number; width: number; color: string }>;
}) {
  return (
    <>
      {runs.map((run) => (
        <rect
          key={`${run.x}-${run.y}`}
          x={run.x}
          y={run.y}
          width={run.width}
          height="1"
          fill={run.color}
        />
      ))}
    </>
  );
}
