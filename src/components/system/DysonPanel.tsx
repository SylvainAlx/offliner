import { useMemo, useState } from "react";
import { useUser } from "../../stores/userStore";
import { RESOURCE_ICONS, formatAmount } from "../../models/resources";
import {
  DYSON_ENERGY_PER_STAGE,
  DYSON_SPACEPORT_LEVEL,
  DYSON_STAGES,
} from "../../utils/constants";
import { DYSON_SPRITE_SIZE, DYSON_STAR_SIZE } from "../../utils/dysonSprite";
import { STAR_SPRITE_SIZE, generateStarSprite } from "../../utils/starSprite";
import DysonSphere from "../DysonSphere";
import ConfirmModal from "../ui/ConfirmModal";
import PixelRuns from "../planet/PixelRuns";
import i18n from "i18next";
import { formatPercent } from "../../utils/format";

const percent = (stages: number) => formatPercent(DYSON_ENERGY_PER_STAGE * stages);

/**
 * The Dyson sphere's building site: any planet can give it its metal, for
 * good. Shown once the player has a spaceport.
 */
export default function DysonPanel() {
  const user = useUser((state) => state.user);
  const contributeToDyson = useUser((state) => state.contributeToDyson);
  const [amount, setAmount] = useState(0);
  const [isConfirming, setIsConfirming] = useState(false);
  const [done, setDone] = useState<string | null>(null);

  const star = user.galaxy.systems[0].star;
  const starRuns = useMemo(() => generateStarSprite(star), [star]);

  const hasSpaceport = user.maxOverColonies((colony) => colony.planet.levels.spaceport) > 0;
  if (!hasSpaceport && !user.isDysonOpen) return null;

  const colony = user.activeColony;
  const { stage, stageMetal, stageCost, remaining } = user.dyson;
  const isComplete = remaining <= 0;
  const max = Math.min(Math.floor(colony.resources.metal), remaining);
  const metal = Math.min(amount, max);
  const icon = RESOURCE_ICONS.metal;
  const starMargin = (DYSON_SPRITE_SIZE - DYSON_STAR_SIZE) / 2;

  function choose(next: number) {
    setAmount(Math.max(0, Math.min(Math.floor(next), max)));
    setDone(null);
  }

  function confirm() {
    setIsConfirming(false);
    const given = contributeToDyson(metal);
    if (given > 0) {
      setDone(i18n.t("space:dyson.given", { amount: formatAmount(given), icon }));
      setAmount(0);
    }
  }

  return (
    <section
      className="flex w-full flex-col gap-2.5 rounded-2xl border border-(--gray-200) bg-(--surface) p-3"
      aria-label={i18n.t("space:dyson.title")}
    >
      <h3 className="m-0 text-[0.95rem] font-extrabold text-(--gray-900)">
        <span aria-hidden="true">🔆</span> {i18n.t("space:dyson.title")}
      </h3>
      <p className="m-0 text-[0.76rem] leading-snug text-(--gray-700)">
        {i18n.t("space:dyson.intro", { star: star.name, percent: percent(1) })}
      </p>
      {!user.isDysonOpen ? (
        <p className="m-0 rounded-xl border border-dashed border-(--accent-border) bg-(--accent-bg) p-3 text-center text-[0.8rem] text-(--gray-600)">
          <span aria-hidden="true">🔒</span>{" "}
          {i18n.t("space:dyson.locked", { level: DYSON_SPACEPORT_LEVEL })}
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <svg
              className="size-18 shrink-0 rounded-xl bg-[#0b1020] p-1.5"
              viewBox={`0 0 ${DYSON_SPRITE_SIZE} ${DYSON_SPRITE_SIZE}`}
              shapeRendering="crispEdges"
              aria-hidden="true"
            >
              <svg
                x={starMargin}
                y={starMargin}
                width={DYSON_STAR_SIZE}
                height={DYSON_STAR_SIZE}
                viewBox={`0 0 ${STAR_SPRITE_SIZE} ${STAR_SPRITE_SIZE}`}
              >
                <PixelRuns runs={starRuns} />
              </svg>
              <DysonSphere stage={stage} x={0} y={0} size={DYSON_SPRITE_SIZE} />
            </svg>
            <div className="min-w-0 flex-1">
              <strong className="block text-[0.9rem] text-(--gray-900)">
                {isComplete
                  ? i18n.t("space:dyson.complete")
                  : i18n.t("space:dyson.stage", { stage, stages: DYSON_STAGES })}
              </strong>
              <span className="block text-[0.76rem] text-(--gray-600)">
                {i18n.t("space:dyson.energy", { percent: percent(stage) })}
              </span>
              {!isComplete && (
                <>
                  <div
                    className="mt-2 h-2 overflow-hidden rounded-full bg-(--gray-100)"
                    role="progressbar"
                    aria-label={i18n.t("space:dyson.nextStage", { stage: stage + 1 })}
                    aria-valuemin={0}
                    aria-valuemax={stageCost}
                    aria-valuenow={stageMetal}
                  >
                    <div
                      className="h-full rounded-full bg-(--accent-solid)"
                      style={{ width: `${(stageMetal / stageCost) * 100}%` }}
                    />
                  </div>
                  <span className="mt-1 block font-(--mono) text-[0.72rem] text-(--gray-600)">
                    {formatAmount(stageMetal)} / {formatAmount(stageCost)} {icon}
                  </span>
                </>
              )}
            </div>
          </div>

          {!user.isInHomeSystem(colony) && (
            <p className="m-0 text-[0.74rem] text-(--warning-text)">
              {i18n.t("space:dyson.otherSystem", { planet: colony.planet.name })}
            </p>
          )}

          {!isComplete && (
            <>
              <label className="flex flex-col gap-1 text-[0.74rem] font-bold text-(--gray-700)">
                {i18n.t("space:dyson.amount", { planet: colony.planet.name, max: formatAmount(max), icon })}
                <span className="flex gap-2">
                  <input
                    type="number"
                    inputMode="numeric"
                    min={0}
                    max={max}
                    className="min-h-11 w-full min-w-0 rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 font-(--mono) text-[0.9rem] text-(--gray-900) outline-offset-1 focus:outline-2 focus:outline-(--accent-border)"
                    value={amount || ""}
                    placeholder="0"
                    onChange={(event) => choose(Number(event.target.value) || 0)}
                  />
                  <button
                    type="button"
                    className="min-h-11 shrink-0 cursor-pointer rounded-[10px] border border-(--gray-200) bg-(--surface) px-3 text-[0.8rem] font-bold text-(--gray-700) hover:bg-(--gray-100)"
                    onClick={() => choose(max)}
                  >
                    {i18n.t("space:dyson.all")}
                  </button>
                </span>
              </label>
              <button
                type="button"
                className="min-h-11 cursor-pointer rounded-[10px] border-0 bg-(--accent-solid) px-4 text-[0.86rem] font-bold text-(--on-color) disabled:cursor-not-allowed disabled:opacity-40"
                disabled={metal <= 0}
                onClick={() => setIsConfirming(true)}
              >
                {i18n.t("space:dyson.give")}
              </button>
            </>
          )}
          {done && (
            <p className="m-0 text-[0.78rem] font-bold text-(--green-dark)" role="status">
              {done}
            </p>
          )}
        </div>
      )}
      <ConfirmModal
        isOpen={isConfirming}
        title={i18n.t("space:dyson.confirmTitle")}
        message={i18n.t("space:dyson.confirmMessage", {
          amount: formatAmount(metal),
          planet: colony.planet.name,
        })}
        confirmLabel={i18n.t("space:dyson.give")}
        onConfirm={confirm}
        onCancel={() => setIsConfirming(false)}
      />
    </section>
  );
}
