import { useCallback, useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import { useShipPad, type ShipPad } from "../../hooks/useShipPad";
import { usePlanet, type BuildingTileData } from "../../hooks/usePlanet";
import { describeRequirement, type BuildingType } from "../../models/buildings";
import { generateBuildingSprite } from "../../utils/buildingSprite";
import { formatCountdown } from "../../utils/format";
import type { PlanetKind } from "../../utils/planetSprite";
import { generateStarSprite, STAR_SPRITE_SIZE } from "../../utils/starSprite";
import { DYSON_SPRITE_SIZE, DYSON_STAR_SIZE } from "../../utils/dysonSprite";
import {
  BUILDING_HEIGHT,
  BUILDING_WIDTH,
  SCENE_WIDTH,
  CAPITAL_SCENE_HEIGHT,
  PALACE_ROW_HEIGHT,
  SURFACE_SCENE_HEIGHT,
  generateSkyStars,
  generateSurfaceGround,
  getBuildingAnchor,
} from "../../utils/surfaceScene";
import { getBuildingPace, type BuildingPace } from "../../utils/surfaceEffects";
import { WALKER_DEPTH, getSurfaceWalkers } from "../../utils/surfaceWalkers";
import { useUser } from "../../stores/userStore";
import BuildingDetailModal from "./BuildingDetailModal";
import BuildingParts from "./BuildingParts";
import PixelRuns from "./PixelRuns";
import PalaceFlag from "./PalaceFlag";
import SurfaceLanterns from "./SurfaceLanterns";
import SurfaceWalkers from "./SurfaceWalkers";
import DysonSphere from "../DysonSphere";
import { buildingLabel } from "../../i18n/labels";
import { notableTitle } from "../../i18n/notableTexts";
import i18n from "i18next";
import { formatList } from "../../utils/format";
import { Trans } from "react-i18next";

/** Middle of the star in the sky of the scene. */
const SKY_STAR = { x: 118, y: 13 };

function describeTile(tile: BuildingTileData): string {
  const name = buildingLabel(tile.definition.type);
  if (tile.isUnderConstruction) {
    return i18n.t("planet:surface.underConstruction", { building: name, level: tile.nextLevel });
  }
  if (tile.blocker === "locked") {
    return i18n.t("planet:surface.locked", {
      building: name,
      requirements: formatList(tile.missingRequirements.map(describeRequirement)),
    });
  }
  const state =
    tile.blocker === "maxLevel"
      ? i18n.t("planet:surface.built", { building: name })
      : tile.level > 0
      ? i18n.t("planet:surface.level", { building: name, level: tile.level })
      : i18n.t("planet:surface.notBuilt", { building: name });
  return tile.blocker === null ? i18n.t("planet:surface.upgradable", { state }) : state;
}

function SurfaceBuilding({
  tile,
  kind,
  remainingMs,
  pace,
  pad,
  flag,
  onOpen,
}: {
  tile: BuildingTileData;
  kind: PlanetKind;
  remainingMs: number | null;
  pace: BuildingPace;
  pad: ShipPad;
  /** The nation's flag, for its palace. */
  flag?: string;
  onOpen: () => void;
}) {
  // A building not built yet shows what its first level will look like.
  const shownLevel = Math.max(1, tile.level);
  const isSpaceport = tile.type === "spaceport";
  // Only a standing building moves; a ship can leave even when nobody works.
  const animated = tile.level > 0 && (isSpaceport || pace !== "stopped");
  const sprite = useMemo(
    () => generateBuildingSprite(tile.type, shownLevel, kind, { withGround: false, animated }),
    [tile.type, shownLevel, kind, animated],
  );
  const anchor = getBuildingAnchor(tile.type);
  const left = anchor.x - BUILDING_WIDTH / 2;
  const top = anchor.y - BUILDING_HEIGHT;
  const isPreview = tile.level === 0 && !tile.isUnderConstruction;
  const canUpgrade = tile.blocker === null;
  const isLocked = tile.blocker === "locked";

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onOpen();
    }
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={
        isSpaceport && animated && pad.isAway
          ? i18n.t("planet:surface.shipAway", { state: describeTile(tile) })
          : describeTile(tile)
      }
      className="group cursor-pointer outline-none"
      onClick={onOpen}
      onKeyDown={handleKeyDown}
    >
      {/* The whole spot can be tapped, label included. */}
      <rect x={left - 2} y={top - 4} width={BUILDING_WIDTH + 4} height={BUILDING_HEIGHT + 14} fill="transparent" />
      <rect
        x={left - 2}
        y={top - 4}
        width={BUILDING_WIDTH + 4}
        height={BUILDING_HEIGHT + 14}
        rx={3}
        fill="none"
        stroke="#c9a7ff"
        strokeWidth={0.8}
        className="opacity-0 transition-opacity group-hover:opacity-60 group-focus-visible:opacity-100"
      />
      <ellipse cx={anchor.x} cy={anchor.y} rx={13} ry={1.6} fill="rgba(0,0,0,0.3)" />
      <g
        transform={`translate(${left} ${top})`}
        filter={isPreview ? "url(#surface-unbuilt)" : undefined}
        opacity={isLocked ? 0.25 : isPreview ? 0.45 : tile.isUnderConstruction ? 0.8 : 1}
      >
        <PixelRuns runs={sprite.runs} />
        {sprite.parts && (
          // A planet short of energy or staff runs slower.
          <g style={{ "--fx-slowness": pace === "slow" ? 2.5 : 1 } as CSSProperties}>
            <BuildingParts parts={sprite.parts} pad={pad} />
          </g>
        )}
        {flag && tile.level > 0 && <PalaceFlag flag={flag} />}
      </g>

      {tile.isUnderConstruction && (
        <g aria-hidden="true">
          {/* Scaffolding around the building. */}
          <g stroke="#f59e0b" strokeWidth={0.8}>
            <line x1={left + 2} y1={anchor.y} x2={left + 2} y2={top + 2} />
            <line x1={left + BUILDING_WIDTH - 2} y1={anchor.y} x2={left + BUILDING_WIDTH - 2} y2={top + 2} />
            <line x1={left + 2} y1={top + 4} x2={left + BUILDING_WIDTH - 2} y2={top + 4} />
            <line x1={left + 2} y1={top + 10} x2={left + BUILDING_WIDTH - 2} y2={top + 10} />
          </g>
        </g>
      )}

      {canUpgrade && !tile.isUnderConstruction && (
        <g aria-hidden="true">
          <circle cx={left + BUILDING_WIDTH - 2} cy={top + 1} r={3.4} fill="#16a34a" stroke="#ffffff" strokeWidth={0.6} />
          <path
            d={`M ${left + BUILDING_WIDTH - 2} ${top - 1} l 1.8 2 h -1 v 1.6 h -1.6 v -1.6 h -1 z`}
            fill="#ffffff"
          />
        </g>
      )}

      {/* The level, or the time left while the next level is being built. */}
      <g aria-hidden="true">
        <rect
          x={anchor.x - (remainingMs !== null ? 11 : 7)}
          y={anchor.y + 1.5}
          width={remainingMs !== null ? 22 : 14}
          height={6.5}
          rx={3.25}
          fill={remainingMs !== null ? "#7c3aed" : "rgba(17,24,39,0.85)"}
          stroke="rgba(255,255,255,0.35)"
          strokeWidth={0.3}
        />
        <text x={anchor.x} y={anchor.y + 6.2} textAnchor="middle" fontSize={4.2} fontWeight={700} fill="#ffffff">
          {remainingMs !== null
            ? formatCountdown(remainingMs)
            : tile.blocker === "maxLevel"
              ? "★"
              : tile.level > 0
              ? tile.level
              : isLocked
                ? "🔒"
                : "+"}
        </text>
      </g>
    </g>
  );
}

/** The planet's surface, with its buildings standing on it. */
export default function PlanetSurface() {
  const { planet, planetKind, buildings: allBuildings } = usePlanet();
  // The palace takes its place once this planet can have it.
  const hasPalaceRow = allBuildings.some(
    (tile) =>
      tile.type === "palace" &&
      (tile.isUnderConstruction || (tile.blocker !== "locked" && tile.blocker !== "elsewhere")),
  );
  const buildings = hasPalaceRow
    ? allBuildings
    : allBuildings.filter((tile) => tile.type !== "palace");
  const sceneHeight = hasPalaceRow ? CAPITAL_SCENE_HEIGHT : SURFACE_SCENE_HEIGHT;
  const now = useUser((state) => state.user.realTimeSettledAt);
  const [detail, setDetail] = useState<BuildingType | null>(null);
  const closeDetail = useCallback(() => setDetail(null), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const toggleSelected = useCallback(
    (id: string) => setSelectedId((current) => (current === id ? null : id)),
    [],
  );

  const { seed, name } = planet;
  const ground = useMemo(
    () => generateSurfaceGround(planetKind, seed, sceneHeight),
    [planetKind, seed, sceneHeight],
  );
  const stars = useMemo(() => generateSkyStars(seed), [seed]);
  // The star of the system the planet belongs to (the map is kept between ticks).
  const star = useUser((state) => state.user.getColonySystem(state.user.activeColony).star);
  const starRuns = useMemo(() => generateStarSprite(star), [star]);
  const construction = planet.construction;
  const user = useUser((state) => state.user);
  const colony = user.activeColony;
  const pad = useShipPad(colony.id);
  const economy = colony.economy;
  const walkers = getSurfaceWalkers(
    { id: colony.id, population: colony.population, planetSeed: seed },
    user.notables,
    hasPalaceRow ? WALKER_DEPTH + PALACE_ROW_HEIGHT : WALKER_DEPTH,
  );
  // Nobody is shown once they left the scene (another colony, for instance).
  const selected = walkers.find((walker) => walker.id === selectedId)?.notable;

  // The back row is drawn first, so that the front row stands in front of it.
  const ordered = [...buildings].sort(
    (left, right) => getBuildingAnchor(left.type).y - getBuildingAnchor(right.type).y,
  );

  return (
    <>
      <div className="relative w-full overflow-hidden rounded-2xl bg-[linear-gradient(180deg,#070b16_0%,#1b2a48_100%)] shadow-inner">
        <svg
          className="mx-auto block max-h-[520px] w-full overflow-visible [image-rendering:pixelated]"
          viewBox={`0 0 ${SCENE_WIDTH} ${sceneHeight}`}
          preserveAspectRatio="xMidYMax meet"
          shapeRendering="crispEdges"
          role="group"
          aria-label={i18n.t("planet:surface.aria", { planet: name })}
        >
          <defs>
            <filter id="surface-unbuilt">
              <feColorMatrix type="saturate" values="0" />
            </filter>
            <radialGradient id="surface-star-glow">
              <stop offset="0%" stopColor={star.colors.glow} />
              <stop offset="100%" stopColor="transparent" />
            </radialGradient>
          </defs>
          {stars.map((dot, index) => (
            <rect key={index} x={dot.x} y={dot.y} width={0.8} height={0.8} fill="#ffffff" opacity={dot.opacity} />
          ))}
          <circle cx={SKY_STAR.x} cy={SKY_STAR.y} r={14} fill="url(#surface-star-glow)" />
          <svg
            x={SKY_STAR.x - DYSON_STAR_SIZE / 2}
            y={SKY_STAR.y - DYSON_STAR_SIZE / 2}
            width={DYSON_STAR_SIZE}
            height={DYSON_STAR_SIZE}
            viewBox={`0 0 ${STAR_SPRITE_SIZE} ${STAR_SPRITE_SIZE}`}
            aria-hidden="true"
          >
            <PixelRuns runs={starRuns} />
          </svg>
          {user.dysonMetal > 0 && user.isInHomeSystem(colony) && (
            <DysonSphere
              stage={user.dyson.stage}
              x={SKY_STAR.x - DYSON_SPRITE_SIZE / 2}
              y={SKY_STAR.y - DYSON_SPRITE_SIZE / 2}
              size={DYSON_SPRITE_SIZE}
            />
          )}
          <g aria-hidden="true">
            <PixelRuns runs={ground} />
          </g>
          {colony.feastEndsAt !== null && <SurfaceLanterns />}
          {ordered.map((tile) => (
            <SurfaceBuilding
              key={tile.type}
              tile={tile}
              kind={planetKind}
              remainingMs={
                construction?.type === tile.type ? Math.max(0, construction.endsAt - now) : null
              }
              pace={getBuildingPace(tile.type, economy)}
              pad={pad}
              flag={tile.type === "palace" ? user.nation?.flag : undefined}
              onOpen={() => setDetail(tile.type)}
            />
          ))}
          <SurfaceWalkers walkers={walkers} selectedId={selectedId} onSelect={toggleSelected} />
        </svg>
        {/* In HTML over the sky: readable and never cut by the edges. */}
        <div className="pointer-events-none absolute inset-x-2 top-2 flex justify-center" aria-live="polite">
          {selected && (
            <button
              type="button"
              className="pointer-events-auto max-w-full cursor-pointer rounded-full border border-white/20 bg-black/70 px-3 py-1 text-[0.75rem] wrap-anywhere text-[#ffffff]"
              onClick={() => setSelectedId(null)}
              title={i18n.t("common:close")}
            >
              <strong>{selected.name}</strong> · {notableTitle(selected.title)}
            </button>
          )}
        </div>
      </div>
      <p className="m-0 text-center text-[0.72rem] text-(--gray-500)">
        <Trans
          i18nKey="planet:surface.legend"
          components={{
            up: <span aria-hidden="true">⬆</span>,
            lock: (
              <>
                <span aria-hidden="true">🔒</span>
                <span className="sr-only">{i18n.t("planet:surface.lock")}</span>
              </>
            ),
          }}
        />
      </p>
      <BuildingDetailModal
        type={detail}
        level={detail ? planet.levels[detail] : 0}
        onClose={closeDetail}
      />
    </>
  );
}
