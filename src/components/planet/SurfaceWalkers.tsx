import { useMemo, type CSSProperties, type KeyboardEvent } from "react";
import type { SurfaceWalker } from "../../utils/surfaceWalkers";
import { WALKER_HEIGHT, WALKER_WIDTH, generateWalkerSprite } from "../../utils/walkerSprite";
import PixelRuns from "./PixelRuns";
import { notableTitle } from "../../i18n/notableTexts";

function Walker({
  walker,
  isSelected,
  onSelect,
}: {
  walker: SurfaceWalker;
  isSelected: boolean;
  onSelect: (id: string) => void;
}) {
  const runs = useMemo(() => generateWalkerSprite(walker.seed), [walker.seed]);
  const { notable, from, to, rest, durationS, delayS } = walker;
  // The walker is drawn around its feet; CSS moves it along its beat.
  const style = {
    "--from-x": `${from.x}px`,
    "--from-y": `${from.y}px`,
    "--to-x": `${to.x}px`,
    "--to-y": `${to.y}px`,
    "--rest-x": `${rest.x}px`,
    "--rest-y": `${rest.y}px`,
    animationDuration: `${durationS}s`,
    animationDelay: `${delayS}s`,
    // Someone being looked at stops walking.
    animationPlayState: isSelected ? "paused" : "running",
  } as CSSProperties;

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect(walker.id);
    }
  }

  const drawing = (
    <>
      <ellipse cx={0} cy={0} rx={3} ry={0.8} fill="rgba(0,0,0,0.3)" />
      <g className={isSelected ? undefined : "walker-hop"}>
        <g transform={`translate(${-WALKER_WIDTH / 2} ${-WALKER_HEIGHT})`}>
          <PixelRuns runs={runs} />
        </g>
      </g>
    </>
  );

  // Anyone else is scenery: taps go through to what is behind.
  if (!notable) {
    return (
      <g className="walker pointer-events-none" style={style} aria-hidden="true">
        {drawing}
      </g>
    );
  }

  return (
    <g
      className="walker group cursor-pointer outline-none"
      style={style}
      role="button"
      tabIndex={0}
      aria-label={`${notable.name}, ${notableTitle(notable.title)}`}
      aria-pressed={isSelected}
      onClick={() => onSelect(walker.id)}
      onKeyDown={handleKeyDown}
    >
      {/* Larger than the drawing, to be tapped easily. */}
      <rect x={-8.5} y={-9} width={17} height={17} fill="transparent" />
      <ellipse
        cx={0}
        cy={0}
        rx={5}
        ry={1.6}
        fill="none"
        stroke="#c9a7ff"
        strokeWidth={0.8}
        className={
          isSelected ? "opacity-100" : "opacity-0 group-hover:opacity-60 group-focus-visible:opacity-100"
        }
      />
      {drawing}
    </g>
  );
}

/** The inhabitants walking in front of the buildings. */
export default function SurfaceWalkers({
  walkers,
  selectedId,
  onSelect,
}: {
  walkers: SurfaceWalker[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}) {
  return (
    <>
      {walkers.map((walker) => (
        <Walker
          key={walker.id}
          walker={walker}
          isSelected={walker.id === selectedId}
          onSelect={onSelect}
        />
      ))}
    </>
  );
}
