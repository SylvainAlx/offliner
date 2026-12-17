import { useMemo, useRef, useState, type KeyboardEvent } from "react";
import { flushSync } from "react-dom";
import Card from "../ui/Card";
import Tabs from "../ui/Tabs";
import PlanetSprite from "../PlanetSprite";
import { useUser } from "../../stores/userStore";
import type { GalaxySystem, StarSystem, SystemPlanet } from "../../models/starSystem";
import { generateStarName } from "../../models/starSystem";
import type { User } from "../../models/user";
import ExpeditionPanel from "./ExpeditionPanel";
import CargoPanel from "./CargoPanel";
import ExpeditionsOverview from "./ExpeditionsOverview";
import ExplorationPanel from "./ExplorationPanel";
import StellarMap, { type SystemMarker } from "./StellarMap";
import {
  generatePlanetSprite,
} from "../../utils/planetSprite";
import { STAR_SPRITE_SIZE, generateStarSprite } from "../../utils/starSprite";
import { DYSON_SPRITE_SIZE, DYSON_STAR_SIZE } from "../../utils/dysonSprite";
import DysonSphere from "../DysonSphere";
import DysonPanel from "./DysonPanel";
import RenameButton from "../ui/RenameButton";
import { createRandom, hashSeed } from "../../utils/planetSprite";
import { getLanguage } from "../../i18n/locale";
import { planetKindLabel, starLabel } from "../../i18n/labels";
import i18n from "i18next";

const MAP_SIZE = 400;
const CENTER = MAP_SIZE / 2;
const INNER_ORBIT = 70;
const OUTER_ORBIT = 166;
const STAR_SIZE = 72;
const SPHERE_SIZE = (STAR_SIZE * DYSON_SPRITE_SIZE) / DYSON_STAR_SIZE;

function orbitRadius(orbit: number, count: number): number {
  if (count <= 1) return INNER_ORBIT;
  return INNER_ORBIT + (orbit * (OUTER_ORBIT - INNER_ORBIT)) / (count - 1);
}

/** Bigger planets look bigger on the map, between 32 and 48 units. */
function mapSize(planet: SystemPlanet): number {
  return Math.round(
    32 + Math.min(1, Math.max(0, (planet.fields - 80) / 160)) * 16,
  );
}

function formatAu(value: number): string {
  return i18n.t("space:units.au", {
    value: value.toLocaleString(getLanguage(), { maximumFractionDigits: 1 }),
  });
}

function formatLightYears(value: number): string {
  return i18n.t("space:units.lightYears", { value: value.toLocaleString(getLanguage()) });
}

function Stars({ seed }: { seed: string }) {
  const dots = useMemo(() => {
    const random = createRandom(hashSeed(`${seed}:sky`));
    return Array.from({ length: 46 }, () => ({
      x: Math.floor(random() * MAP_SIZE),
      y: Math.floor(random() * MAP_SIZE),
      size: random() < 0.15 ? 2 : 1,
      opacity: 0.35 + random() * 0.6,
    }));
  }, [seed]);
  return (
    <g aria-hidden="true">
      {dots.map((dot, index) => (
        <rect
          key={index}
          x={dot.x}
          y={dot.y}
          width={dot.size}
          height={dot.size}
          fill="#ffffff"
          opacity={dot.opacity}
        />
      ))}
    </g>
  );
}

/** What the map shows about a planet besides its look. */
interface PlanetStatus {
  /** The player's starting planet, one of their colonies, or neither. */
  owner: "home" | "colony" | null;
  name: string;
  /** A colony ship is on its way there. */
  isEnRoute: boolean;
  /** One of the player's spaceports reaches it. */
  isReachable: boolean;
}

function getPlanetStatus(user: User, planet: SystemPlanet): PlanetStatus {
  const colony = user.getColonyAt(planet.id);
  const owner = colony ? (colony.id === user.homeColonyId ? "home" : "colony") : null;
  const isReachable = owner !== null || user.canReach(planet.id);
  return {
    owner,
    name: colony?.planet.name ?? planet.name,
    isEnRoute: user.expeditions.some(
      (item) => item.kind === "colonization" && item.targetId === planet.id,
    ),
    isReachable,
  };
}

const OWNER_COLORS = { home: "#4ade80", colony: "#67e8f9" } as const;

function MapPlanet({
  planet,
  status,
  count,
  isSelected,
  onSelect,
}: {
  planet: SystemPlanet;
  status: PlanetStatus;
  count: number;
  isSelected: boolean;
  onSelect: () => void;
}) {
  const sprite = useMemo(
    () => generatePlanetSprite(planet.seed, planet.kind),
    [planet.seed, planet.kind],
  );
  const radius = orbitRadius(planet.orbit, count);
  const angle = (planet.angle * Math.PI) / 180;
  const x = CENTER + Math.cos(angle) * radius;
  const y = CENTER + Math.sin(angle) * radius;
  const size = mapSize(planet);

  function handleKeyDown(event: KeyboardEvent<SVGGElement>) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      onSelect();
    }
  }

  return (
    <g
      role="button"
      tabIndex={0}
      aria-label={
        status.owner === "home"
          ? i18n.t("space:marker.home", { name: status.name })
          : status.owner === "colony"
            ? i18n.t("space:marker.colony", { name: status.name })
            : status.isEnRoute
              ? i18n.t("space:marker.enRoute", { name: status.name })
              : status.isReachable
                ? status.name
                : i18n.t("space:marker.outOfRange", { name: status.name })
      }
      aria-pressed={isSelected}
      className="cursor-pointer outline-none [&:focus-visible>circle]:stroke-(--accent)"
      opacity={status.isReachable || isSelected ? 1 : 0.45}
      onClick={onSelect}
      onKeyDown={handleKeyDown}
    >
      {/* A larger invisible target, easier to tap. */}
      <circle cx={x} cy={y} r={size / 2 + 8} fill="transparent" />
      <circle
        cx={x}
        cy={y}
        r={size / 2 + 5}
        fill="none"
        stroke={
          isSelected
            ? "#c9a7ff"
            : status.owner
              ? OWNER_COLORS[status.owner]
              : status.isEnRoute
                ? "#c9a7ff"
                : "transparent"
        }
        strokeWidth={2}
        strokeDasharray={isSelected ? undefined : "3 3"}
      />
      <svg
        x={x - size / 2}
        y={y - size / 2}
        width={size}
        height={size}
        viewBox={`0 0 ${sprite.size} ${sprite.size}`}
        shapeRendering="crispEdges"
      >
        {sprite.runs.map((run) => (
          <rect
            key={`${run.x}-${run.y}`}
            x={run.x}
            y={run.y}
            width={run.width}
            height="1"
            fill={run.color}
          />
        ))}
      </svg>
      {(status.owner || status.isEnRoute) && (
        <text
          x={x}
          y={y + size / 2 + 16}
          textAnchor="middle"
          fontSize="11"
          fontWeight="700"
          fill={status.owner ? OWNER_COLORS[status.owner] : "#c9a7ff"}
        >
          {status.owner === "home"
            ? i18n.t("space:marker.you")
            : status.owner === "colony"
              ? i18n.t("space:marker.colonyShort")
              : i18n.t("space:marker.enRouteShort")}
        </text>
      )}
    </g>
  );
}

function SystemMap({
  system,
  seed,
  statuses,
  sphereStage,
  selectedId,
  onSelect,
}: {
  system: StarSystem;
  seed: string;
  /** Stages of the Dyson sphere around this star; null when it has none. */
  sphereStage: number | null;
  statuses: Record<string, PlanetStatus>;
  selectedId: string;
  onSelect: (id: string) => void;
}) {
  const starRuns = useMemo(
    () => generateStarSprite(system.star),
    [system.star],
  );
  const count = system.planets.length;

  return (
    <svg
      className="block aspect-square w-full rounded-2xl bg-[radial-gradient(circle_at_50%_50%,#1e2a4a_0%,#0b1020_72%)]"
      viewBox={`0 0 ${MAP_SIZE} ${MAP_SIZE}`}
      role="group"
      aria-label={i18n.t("space:system.mapAria", { star: system.star.name })}
    >
      <Stars seed={seed} />
      {system.planets.map((planet) => (
        <circle
          key={`orbit-${planet.orbit}`}
          cx={CENTER}
          cy={CENTER}
          r={orbitRadius(planet.orbit, count)}
          fill="none"
          stroke="rgba(203, 213, 225, 0.22)"
          strokeWidth={1}
          strokeDasharray={planet.isHome ? undefined : "2 4"}
          aria-hidden="true"
        />
      ))}
      <defs>
        <radialGradient id="star-glow">
          <stop offset="0%" stopColor={system.star.colors.glow} />
          <stop offset="55%" stopColor={system.star.colors.glow} />
          <stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <circle
        cx={CENTER}
        cy={CENTER}
        r={STAR_SIZE * 0.9}
        fill="url(#star-glow)"
        aria-hidden="true"
      />
      <svg
        x={CENTER - STAR_SIZE / 2}
        y={CENTER - STAR_SIZE / 2}
        width={STAR_SIZE}
        height={STAR_SIZE}
        viewBox={`0 0 ${STAR_SPRITE_SIZE} ${STAR_SPRITE_SIZE}`}
        shapeRendering="crispEdges"
        aria-hidden="true"
      >
        {starRuns.map((run) => (
          <rect
            key={`${run.x}-${run.y}`}
            x={run.x}
            y={run.y}
            width={run.width}
            height="1"
            fill={run.color}
          />
        ))}
      </svg>
      {sphereStage !== null && (
        <DysonSphere
          stage={sphereStage}
          x={CENTER - SPHERE_SIZE / 2}
          y={CENTER - SPHERE_SIZE / 2}
          size={SPHERE_SIZE}
        />
      )}
      {system.planets.map((planet) => (
        <MapPlanet
          key={planet.id}
          planet={planet}
          status={statuses[planet.id]}
          count={count}
          isSelected={planet.id === selectedId}
          onSelect={() => onSelect(planet.id)}
        />
      ))}
    </svg>
  );
}

function PlanetDetails({
  planet,
  status,
  system,
  onOpenPlanet,
  onSendCargo,
}: {
  planet: SystemPlanet;
  status: PlanetStatus;
  system: GalaxySystem;
  onOpenPlanet: () => void;
  /** Left out when no other planet can send this one a cargo. */
  onSendCargo?: () => void;
}) {
  const starName = system.star.name;
  const rows: Array<[string, React.ReactNode]> = [
    [i18n.t("space:details.type"), planetKindLabel(planet.kind)],
    [i18n.t("space:details.size"), i18n.t("space:details.fields", { count: planet.fields })],
    [i18n.t("space:details.starDistance"), formatAu(planet.distanceAu)],
    ...(planet.isHome
      ? []
      : planet.distanceFromHomeAu !== null
        ? ([
            [
              i18n.t("space:details.homeDistance"),
              formatAu(planet.distanceFromHomeAu),
            ],
          ] as Array<[string, React.ReactNode]>)
        : ([
            [
              i18n.t("space:details.systemDistance"),
              formatLightYears(system.distanceLy),
            ],
          ] as Array<[string, React.ReactNode]>)),
    [
      i18n.t("space:details.temperature"),
      i18n.t("space:units.celsius", {
        value: `${planet.temperatureC > 0 ? "+" : ""}${planet.temperatureC}`,
      }),
    ],
  ];

  return (
    <section
      className="flex w-full flex-col gap-3 rounded-2xl border border-(--gray-200) bg-(--surface) p-3"
      aria-live="polite"
      aria-label={i18n.t("space:details.aria", { planet: status.name })}
    >
      <div className="flex items-center gap-3">
        <div className="grid size-20 shrink-0 place-items-center rounded-xl bg-[#0b1020]">
          <PlanetSprite
            seed={planet.seed}
            kind={planet.kind}
            className="block size-18 [image-rendering:pixelated] [shape-rendering:crispEdges]"
          />
        </div>
        <div className="min-w-0">
          <strong className="block text-[1rem] text-(--gray-900) [overflow-wrap:anywhere]">
            {status.name}
          </strong>
          <span className="block text-[0.74rem] text-(--gray-600)">
            {i18n.t("space:details.orbit", { orbit: planet.orbit + 1, star: starName })}
          </span>
          <div className="mt-1 flex flex-wrap gap-1">
            {status.owner && (
              <span className="rounded-full bg-green-50 px-2 py-0.5 text-[0.62rem] font-extrabold text-green-700 uppercase">
                {status.owner === "home"
                  ? i18n.t("space:details.yourPlanet")
                  : i18n.t("space:details.yourColony")}
              </span>
            )}
            {status.isEnRoute && (
              <span className="rounded-full bg-(--accent-bg) px-2 py-0.5 text-[0.62rem] font-extrabold text-(--accent) uppercase">
                {i18n.t("space:details.colonistsEnRoute")}
              </span>
            )}
          </div>
        </div>
      </div>

      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5 text-[0.78rem]">
        {rows.map(([label, value]) => (
          <div key={label} className="contents">
            <dt className="text-(--gray-500)">{label}</dt>
            <dd className="m-0 font-(--mono) text-(--gray-900)">{value}</dd>
          </div>
        ))}
      </dl>

      {status.owner && (
        <button
          type="button"
          className="min-h-10 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 text-[0.8rem] font-bold text-(--gray-700) hover:bg-(--gray-100)"
          onClick={onOpenPlanet}
        >
          {i18n.t("space:details.manage")}
        </button>
      )}
      {onSendCargo && (
        <button
          type="button"
          className="min-h-10 cursor-pointer rounded-[10px] border border-(--accent-border) bg-transparent px-3 text-[0.8rem] font-bold text-(--accent)"
          onClick={onSendCargo}
        >
          {i18n.t("space:details.sendCargo")}
        </button>
      )}
      {/* Colonizing is picking a planet: it is done from the map. */}
      {!status.owner && <ExpeditionPanel key={planet.id} target={planet} />}
    </section>
  );
}

/** The player's star system: where the next targets will be chosen. */
/** A system of the map: its orbits, its planets and their sheets. */
function SystemPanel({
  system,
  onOpenPlanet,
  onSendCargo,
}: {
  system: GalaxySystem;
  onOpenPlanet: (colonyId: string) => void;
  onSendCargo: (planetId: string) => void;
}) {
  const user = useUser((state) => state.user);
  const renameStar = useUser((state) => state.renameStar);
  const seed = `${user.homeColony.planet.seed}:${system.id}`;
  const statuses = Object.fromEntries(
    system.planets.map((planet) => [planet.id, getPlanetStatus(user, planet)]),
  );
  // The player's planet first, else one of their colonies, else the first one.
  const [selectedId, setSelectedId] = useState(
    () =>
      system.planets.find((planet) => planet.isHome)?.id ??
      system.planets.find((planet) => user.getColonyAt(planet.id))?.id ??
      system.planets[0].id,
  );
  const selected =
    system.planets.find((item) => item.id === selectedId) ?? system.planets[0];
  const colonyThere = user.getColonyAt(selected.id);

  return (
    <section className="flex w-full flex-col gap-3" aria-label={i18n.t("space:system.sectionAria", { star: system.star.name })}>
      <div className="flex items-center gap-1.5">
        <h3 className="m-0 min-w-0 text-[0.95rem] font-extrabold text-(--gray-900)">
          {i18n.t("space:system.heading", { star: system.star.name })}
          <span className="ml-2 text-[0.75rem] font-bold text-(--gray-500)">
            {i18n.t("space:system.headingDetail", {
              type: starLabel(system.star.type),
              count: system.planets.length,
            })}
            {system.isHome
              ? ""
              : ` · ${i18n.t("space:units.ly", { value: system.distanceLy.toLocaleString(getLanguage()) })}`}
          </span>
        </h3>
        <RenameButton
          label={i18n.t("space:system.renameStar")}
          currentName={system.star.name}
          onRename={(name) => renameStar(system.id, name)}
          generateName={generateStarName}
        />
      </div>
      <SystemMap
        system={system}
        seed={seed}
        statuses={statuses}
        sphereStage={system.isHome && user.dysonMetal > 0 ? user.dyson.stage : null}
        selectedId={selected.id}
        onSelect={setSelectedId}
      />

      <div
        className="flex flex-wrap gap-1.5"
        role="group"
        aria-label={i18n.t("space:system.planetsAria")}
      >
        {system.planets.map((item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={item.id === selected.id}
            className={`min-h-9 cursor-pointer rounded-full border px-3 text-[0.75rem] font-bold focus-visible:outline-2 focus-visible:outline-(--accent) focus-visible:outline-offset-1 ${
              item.id === selected.id
                ? "border-(--accent-solid) bg-(--accent-solid) text-(--on-color)"
                : "border-(--gray-200) bg-(--surface) text-(--gray-700) hover:bg-(--gray-100)"
            }`}
            onClick={() => setSelectedId(item.id)}
          >
            {statuses[item.id].owner === "home"
              ? "🏠 "
              : statuses[item.id].owner === "colony"
                ? "🏳️ "
                : ""}
            {statuses[item.id].name}
          </button>
        ))}
      </div>

      <PlanetDetails
        planet={selected}
        status={statuses[selected.id]}
        system={system}
        onOpenPlanet={() => {
          if (colonyThere) onOpenPlanet(colonyThere.id);
        }}
        onSendCargo={
          colonyThere && user.canReceiveCargo(colonyThere.id)
            ? () => onSendCargo(selected.id)
            : undefined
        }
      />
    </section>
  );
}

/** A neighbor system the player's spaceports do not reach yet. */
function LockedSystem({ system, levelToReach }: { system: GalaxySystem; levelToReach: number }) {
  return (
    <section
      className="flex w-full flex-col items-center gap-2 rounded-2xl border border-dashed border-(--accent-border) bg-(--accent-bg) p-4 text-center"
      aria-label={i18n.t("space:system.lockedAria", { star: system.star.name })}
    >
      <span className="text-[1.6rem]" aria-hidden="true">
        🔒
      </span>
      <strong className="text-[0.95rem] text-(--gray-900)">
        {i18n.t("space:system.heading", { star: system.star.name })}
      </strong>
      <p className="m-0 max-w-90 text-[0.8rem] leading-normal text-(--gray-600)">
        {i18n.t("space:system.lockedText", {
          type: starLabel(system.star.type),
          distance: system.distanceLy.toLocaleString(getLanguage()),
          level: levelToReach,
        })}
      </p>
    </section>
  );
}

type SystemTab = "map" | "flights" | "dyson";

export default function StarSystemView({
  onOpenPlanet,
}: {
  onOpenPlanet: (colonyId: string) => void;
}) {
  const user = useUser((state) => state.user);
  const [tab, setTab] = useState<SystemTab>("map");
  const [cargoTargetId, setCargoTargetId] = useState<string | null>(null);
  const cargoRef = useRef<HTMLDivElement>(null);
  const { systems } = user.galaxy;
  const markers: Record<string, SystemMarker> = Object.fromEntries(
    systems.map((system) => [
      system.id,
      {
        isOpen: user.isSystemOpen(system),
        levelToReach: user.getLevelToReach(system),
        colonies: user.colonies.filter((colony) => user.getColonySystem(colony).id === system.id)
          .length,
      },
    ]),
  );
  // Where the planet shown is, to begin with.
  const [systemId, setSystemId] = useState(() => user.getColonySystem(user.activeColony).id);
  const selected = systems.find((system) => system.id === systemId) ?? systems[0];
  const openNeighbors = systems.filter((system) => !system.isHome && markers[system.id].isOpen).length;

  /** From a planet's sheet: the cargo form, already aimed at it. */
  function sendCargoTo(planetId: string) {
    // Rendered at once, so that the form is there to scroll to.
    flushSync(() => {
      setCargoTargetId(planetId);
      setTab("flights");
    });
    cargoRef.current?.scrollIntoView({ block: "center" });
  }

  return (
    <Card
      ariaLabel={i18n.t("space:system.aria")}
      title={i18n.t("space:system.title")}
      subtitle={
        openNeighbors > 0
          ? i18n.t("space:system.subtitleInRange", {
              count: systems.length - 1,
              inRange: openNeighbors,
            })
          : i18n.t("space:system.subtitle", { count: systems.length - 1 })
      }
    >
      <Tabs<SystemTab>
        items={[
          { id: "map", label: i18n.t("space:system.tabs.map") },
          {
            id: "flights",
            label: i18n.t("space:system.tabs.flights"),
            count: user.expeditions.length,
          },
          { id: "dyson", label: i18n.t("space:system.tabs.dyson") },
        ]}
        active={tab}
        onChange={setTab}
      />

      {/* The map and the flights are hidden rather than removed: they keep the
          planet picked and the cargo being prepared. */}
      <div className="flex w-full flex-col gap-6" role="tabpanel" hidden={tab !== "map"}>
        <p className="m-0 text-center text-[0.78rem] leading-snug text-(--gray-600)">
          {i18n.t("space:system.hint")}
        </p>

        <StellarMap
          systems={systems}
          markers={markers}
          seed={user.homeColony.planet.seed}
          selectedId={selected.id}
          onSelect={setSystemId}
        />

        {markers[selected.id].isOpen ? (
          <SystemPanel
            key={selected.id}
            system={selected}
            onOpenPlanet={onOpenPlanet}
            onSendCargo={sendCargoTo}
          />
        ) : (
          <LockedSystem system={selected} levelToReach={markers[selected.id].levelToReach} />
        )}
      </div>

      <div className="flex w-full flex-col gap-6" role="tabpanel" hidden={tab !== "flights"}>
        <ExpeditionsOverview />
        <div ref={cargoRef}>
          <CargoPanel targetId={cargoTargetId} onTargetChange={setCargoTargetId} />
        </div>
        <ExplorationPanel />
      </div>

      {tab === "dyson" && (
        <div className="w-full" role="tabpanel">
          {/* The form starts again from the planet shown in the header. */}
          <DysonPanel key={user.activeColonyId} />
        </div>
      )}
    </Card>
  );
}
