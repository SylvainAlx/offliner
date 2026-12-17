import { useState } from "react";
import Card from "../ui/Card";
import CompanionSprite from "../CompanionSprite";
import NotableEditModal from "./NotableEditModal";
import { useUser } from "../../stores/userStore";
import { getNotableWeek, type Notable } from "../../models/notable";
import {
  SPECIALTIES,
  describeSpecialtyBonus,
  getSpecialty,
} from "../../models/specialty";
import { NOTABLE_INTERVAL_MS } from "../../utils/constants";
import { formatWait } from "../../utils/format";
import { formatResources, missingResources } from "../../models/resources";
import { getLanguage } from "../../i18n/locale";
import { specialtyLabel } from "../../i18n/labels";
import { notableDescription, notableTitle } from "../../i18n/notableTexts";
import i18n from "i18next";
import { Trans } from "react-i18next";

const spriteClass =
  "block [image-rendering:pixelated] [shape-rendering:crispEdges]";

function formatFeaturedDay(ts: number): string {
  return new Intl.DateTimeFormat(getLanguage(), {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(ts));
}

function NewBadge() {
  return (
    <span className="inline-block rounded-full bg-(--green-solid) px-2 py-0.5 text-[0.6rem] font-extrabold tracking-wide text-(--on-color) uppercase">
      {i18n.t("inhabitants:ui.new")}
    </span>
  );
}

/** The planetary leader, in the spotlight since the first day. */
function LeaderHero({
  leader,
  onEdit,
}: {
  leader: Notable;
  onEdit: () => void;
}) {
  return (
    <section
      className="flex w-full items-center gap-4 rounded-2xl border border-(--accent-border) bg-[linear-gradient(135deg,var(--accent-bg)_0%,var(--surface)_100%)] p-4 max-sm:flex-col max-sm:text-center"
      aria-label={i18n.t("inhabitants:ui.leaderAria")}
    >
      <div className="relative grid size-28 shrink-0 place-items-center rounded-2xl bg-(--surface) shadow-(--shadow-sm)">
        <span className="absolute -top-3 text-[1.4rem]" aria-hidden="true">
          👑
        </span>
        <CompanionSprite
          id={leader.seed}
          className={`${spriteClass} size-24`}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 max-sm:justify-center">
          <span className="inline-block rounded-full bg-(--accent-solid) px-2 py-0.5 text-[0.62rem] font-extrabold tracking-wide text-(--on-color) uppercase">
            {notableTitle(leader.title)}
          </span>
          {!leader.isCustomized && <NewBadge />}
        </div>
        <strong className="mt-1.5 block text-[1.2rem] text-(--gray-900) [overflow-wrap:anywhere]">
          {leader.name}
        </strong>
        <p className="m-0 mt-1 text-[0.82rem] leading-snug text-(--gray-600) [overflow-wrap:anywhere]">
          {notableDescription(leader.description) || i18n.t("inhabitants:ui.noStory")}
        </p>
        <span className="mt-1.5 block text-[0.7rem] text-(--gray-500)">
          {i18n.t("inhabitants:ui.leadingSince", { date: formatFeaturedDay(leader.featuredAt) })}
        </span>
        <span className="mt-1.5 inline-block rounded-full bg-(--accent-bg) px-2 py-0.5 text-[0.68rem] font-bold text-(--gray-800)">
          {i18n.t("inhabitants:ui.signs")}
        </span>
      </div>
      <button
        type="button"
        className="min-h-10 shrink-0 cursor-pointer self-start rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 py-2 text-[0.78rem] font-bold text-(--gray-700) hover:bg-(--gray-100) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent) max-sm:self-center"
        onClick={onEdit}
      >
        {leader.isCustomized ? i18n.t("inhabitants:ui.edit") : i18n.t("inhabitants:ui.customize")}
      </button>
    </section>
  );
}

/** How long until the next inhabitant is put in the spotlight. */
/**
 * Every weekly slot is taken: the next inhabitants wait. One more slot can be
 * bought with the food of the planet shown.
 */
function WeeklySlotOffer({ isWaiting }: { isWaiting: boolean }) {
  const user = useUser((state) => state.user);
  const unlockWeeklySlot = useUser((state) => state.unlockWeeklySlot);
  const slot = user.planWeeklySlot(user.activeColonyId);
  const from = slot.from;
  if (!from) return null;
  const missing =
    slot.blocker === "food"
      ? formatResources(missingResources(user.getResources(from), slot.cost))
      : null;

  return (
    <div className="flex w-full flex-col gap-2 rounded-2xl border border-dashed border-(--gray-200) bg-(--gray-50) p-3.5">
      <strong className="text-[0.88rem] text-(--gray-900)">
        {isWaiting
          ? i18n.t("inhabitants:ui.waitingTitle")
          : i18n.t("inhabitants:ui.fullTitle")}
      </strong>
      <p className="m-0 text-[0.74rem] leading-snug text-(--gray-600)">
        {isWaiting
          ? i18n.t("inhabitants:ui.waitingText")
          : i18n.t("inhabitants:ui.fullText")}{" "}
        {i18n.t("inhabitants:ui.freeOne", { planet: from.planet.name })}
      </p>
      {missing && (
        <p className="m-0 text-[0.74rem] leading-snug text-(--red-dark)">
          {i18n.t("inhabitants:ui.missing", { missing })}
        </p>
      )}
      <button
        type="button"
        className="min-h-10 cursor-pointer rounded-[10px] border border-(--accent-border) bg-transparent px-3 text-[0.8rem] font-bold text-(--accent) disabled:cursor-not-allowed disabled:opacity-50"
        disabled={slot.blocker !== null}
        onClick={() => unlockWeeklySlot(from.id)}
      >
        {i18n.t("inhabitants:ui.unlockSlot", { slot: slot.slots, cost: formatResources(slot.cost) })}
      </button>
    </div>
  );
}

function NextNotable({ nextAt, now }: { nextAt: number; now: number }) {
  const remaining = Math.max(0, nextAt - now);
  const progress = 1 - remaining / NOTABLE_INTERVAL_MS;
  return (
    <div className="w-full rounded-2xl border border-dashed border-(--gray-200) bg-(--gray-50) p-3.5">
      <div className="flex items-center gap-3">
        <div
          className="grid size-12 shrink-0 place-items-center rounded-xl bg-(--surface) text-[1.4rem] text-(--gray-400)"
          aria-hidden="true"
        >
          ?
        </div>
        <div className="min-w-0 flex-1">
          <strong className="block text-[0.88rem] text-(--gray-900)">
            {i18n.t("inhabitants:ui.nextIn", { time: formatWait(remaining) })}
          </strong>
          <span className="block text-[0.72rem] text-(--gray-600)">
            {i18n.t("inhabitants:ui.nextOn", { date: formatFeaturedDay(nextAt) })}
          </span>
        </div>
      </div>
      <div
        className="mt-2.5 h-2 overflow-hidden rounded-full bg-(--gray-200)"
        role="progressbar"
        aria-label={i18n.t("inhabitants:ui.weekProgress")}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(progress * 100)}
      >
        <div
          className="h-full rounded-full bg-(--green-solid) transition-[width] duration-500"
          style={{ width: `${Math.round(progress * 1000) / 10}%` }}
        />
      </div>
    </div>
  );
}

function NotableTile({
  notable,
  label,
  planetName,
  onEdit,
}: {
  notable: Notable;
  /** "Semaine 3", "Rescapé", or the planet a colony leader runs. */
  label: string;
  /** Where a weekly or rescued inhabitant lives, shown once the player has colonies. */
  planetName?: string;
  onEdit: () => void;
}) {
  const specialty = getSpecialty(notable);
  return (
    <li>
      <button
        type="button"
        className={[
          "flex h-full w-full cursor-pointer flex-col items-center gap-1.5 rounded-2xl border bg-(--surface) p-3 text-center font-[inherit]",
          "transition-[transform,border-color] duration-150 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent)",
          notable.isCustomized
            ? "border-(--gray-200)"
            : "border-(--accent-border) shadow-(--shadow-sm)",
        ].join(" ")}
        onClick={onEdit}
        aria-label={`${i18n.t("inhabitants:ui.tileAria", {
          name: notable.name,
          title: notableTitle(notable.title),
          label,
        })}${notable.role === "leader" ? i18n.t("inhabitants:ui.tileSigns") : ""}${
          specialty ? `, ${specialtyLabel(specialty)}` : ""
        }${notable.isCustomized ? "" : i18n.t("inhabitants:ui.tileToCustomize")}`}
      >
        <div className="flex w-full items-center justify-between gap-1">
          <span className="font-(--mono) text-[0.62rem] font-bold text-(--gray-500) [overflow-wrap:anywhere] text-left">
            {label}
          </span>
          {!notable.isCustomized && <NewBadge />}
        </div>
        <div className="grid size-18 place-items-center rounded-xl bg-(--gray-50)">
          <CompanionSprite
            id={notable.seed}
            className={`${spriteClass} size-15`}
          />
        </div>
        <strong className="text-[0.85rem] leading-tight text-(--gray-900) [overflow-wrap:anywhere]">
          {notable.name}
        </strong>
        <span className="text-[0.68rem] font-bold text-(--accent) [overflow-wrap:anywhere]">
          {notableTitle(notable.title)}
        </span>
        {specialty && (
          <span
            className="rounded-full bg-(--accent-bg) px-2 py-0.5 text-[0.64rem] font-bold text-(--gray-800)"
            title={describeSpecialtyBonus(specialty)}
          >
            {SPECIALTIES[specialty].icon} {specialtyLabel(specialty)}
          </span>
        )}
        {notable.role === "leader" && (
          <span className="rounded-full bg-(--accent-bg) px-2 py-0.5 text-[0.64rem] font-bold text-(--gray-800)">
            {i18n.t("inhabitants:ui.communicates")}
          </span>
        )}
        {planetName && (
          <span className="text-[0.62rem] text-(--gray-500) [overflow-wrap:anywhere]">
            📍 {planetName}
          </span>
        )}
        <p className="m-0 line-clamp-3 text-[0.72rem] leading-snug text-(--gray-600) [overflow-wrap:anywhere]">
          {notableDescription(notable.description) ||
            (notable.isCustomized ? "" : i18n.t("inhabitants:ui.tellStory"))}
        </p>
      </button>
    </li>
  );
}

/** The inhabitants in the spotlight: the leader, then one per week. */
export default function Inhabitants() {
  const user = useUser((state) => state.user);
  const [editingId, setEditingId] = useState<string | null>(null);
  const now = user.realTimeSettledAt;
  const leader = user.leader;
  const weekly = user.weeklyNotables;
  const rescued = user.rescuedNotables;
  const editing = user.notables.find((notable) => notable.id === editingId);
  const colony = user.activeColony;
  const population = Math.floor(colony.population);
  // Every planet has its leader: those of the other planets stay reachable
  // here, or a leader waiting for a story could never be found.
  const otherLeaders = user.colonies.flatMap((other) => {
    const otherLeader =
      other.id === colony.id ? undefined : user.getLeader(other.id);
    return otherLeader
      ? [{ leader: otherLeader, planetName: other.planet.name }]
      : [];
  });

  return (
    <Card
      ariaLabel={i18n.t("inhabitants:ui.aria")}
      title={i18n.t("inhabitants:ui.title")}
      subtitle={i18n.t("inhabitants:ui.subtitle", { count: population, planet: colony.planet.name })}
    >
      {user.notablesToCustomize > 0 && (
        <p className="m-0 w-full rounded-xl bg-(--green-bg) px-3.5 py-2.5 text-[0.8rem] leading-snug text-(--green-dark)">
          <Trans
            i18nKey="inhabitants:ui.toCustomize"
            count={user.notablesToCustomize}
            components={{ strong: <strong /> }}
          />
        </p>
      )}

      {leader && (
        <LeaderHero leader={leader} onEdit={() => setEditingId(leader.id)} />
      )}

      {weekly.length >= user.weeklySlots ? (
        <WeeklySlotOffer isWaiting={user.hasWaitingNotable(now)} />
      ) : (
        <NextNotable nextAt={user.getNextNotableAt(now)} now={now} />
      )}

      <section className="w-full" aria-label={i18n.t("inhabitants:ui.weekly")}>
        <h3 className="m-0 mb-2.5 flex items-baseline justify-between text-[0.95rem] font-extrabold text-(--gray-900)">
          {i18n.t("inhabitants:ui.weekly")}
          <span className="text-[0.75rem] font-bold text-(--gray-500)">
            {weekly.length} / {user.weeklySlots}
          </span>
        </h3>
        {weekly.length === 0 ? (
          <p className="m-0 rounded-2xl bg-(--gray-50) p-4 text-center text-[0.82rem] leading-normal text-(--gray-600)">
            {i18n.t("inhabitants:ui.noWeekly")}
          </p>
        ) : (
          <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3">
            {weekly.map((notable) => (
              <NotableTile
                key={notable.id}
                notable={notable}
                label={i18n.t("inhabitants:ui.week", { week: getNotableWeek(notable, user.createdAt) })}
                planetName={
                  user.colonies.length > 1
                    ? user.getColony(notable.colonyId)?.planet.name
                    : undefined
                }
                onEdit={() => setEditingId(notable.id)}
              />
            ))}
          </ul>
        )}
      </section>

      {rescued.length > 0 && (
        <section className="w-full" aria-label={i18n.t("inhabitants:ui.rescued")}>
          <h3 className="m-0 mb-2.5 flex items-baseline justify-between text-[0.95rem] font-extrabold text-(--gray-900)">
            {i18n.t("inhabitants:ui.rescued")}
            <span className="text-[0.75rem] font-bold text-(--gray-500)">
              {rescued.length}
            </span>
          </h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3">
            {rescued.map((notable) => (
              <NotableTile
                key={notable.id}
                notable={notable}
                label={i18n.t("inhabitants:ui.rescuedLabel")}
                planetName={
                  user.colonies.length > 1
                    ? user.getColony(notable.colonyId)?.planet.name
                    : undefined
                }
                onEdit={() => setEditingId(notable.id)}
              />
            ))}
          </ul>
        </section>
      )}

      {otherLeaders.length > 0 && (
        <section className="w-full" aria-label={i18n.t("inhabitants:ui.otherLeaders")}>
          <h3 className="m-0 mb-2.5 flex items-baseline justify-between text-[0.95rem] font-extrabold text-(--gray-900)">
            {i18n.t("inhabitants:ui.otherLeaders")}
            <span className="text-[0.75rem] font-bold text-(--gray-500)">
              {otherLeaders.length}
            </span>
          </h3>
          <ul className="m-0 grid list-none grid-cols-2 gap-2.5 p-0 sm:grid-cols-3">
            {otherLeaders.map(({ leader: other, planetName }) => (
              <NotableTile
                key={other.id}
                notable={other}
                label={`👑 ${planetName}`}
                onEdit={() => setEditingId(other.id)}
              />
            ))}
          </ul>
        </section>
      )}

      {editing && (
        <NotableEditModal
          notable={editing}
          onClose={() => setEditingId(null)}
        />
      )}
    </Card>
  );
}
