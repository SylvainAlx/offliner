import { useUser } from "../../stores/userStore";
import CompanionSprite from "../CompanionSprite";
import { notableTitle } from "../../i18n/notableTexts";
import { useTranslation } from "react-i18next";

/**
 * The planetary leader, as a discreet chip under the planet's name. The full
 * story, and the inhabitants of each week, are in the Habitants section.
 */
export default function PlanetLeader({
  onOpenInhabitants,
}: {
  onOpenInhabitants: () => void;
}) {
  const { t } = useTranslation(["planet", "common"]);
  const leader = useUser((state) => state.user.leader);
  const toCustomize = useUser((state) => state.user.notablesToCustomize);

  if (!leader) return null;

  const label = t("common:withStatus", { label: notableTitle(leader.title), status: leader.name });

  return (
    <button
      type="button"
      className="mt-2.5 inline-flex max-w-full cursor-pointer items-center gap-1.5 rounded-full border border-(--gray-200) bg-(--gray-50) py-0.5 pr-2.5 pl-0.5 text-left font-[inherit] text-[0.74rem] text-(--gray-700) transition-colors duration-150 hover:border-(--accent-border) hover:bg-(--accent-bg) focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-(--accent)"
      onClick={onOpenInhabitants}
      title={t("leader.title", { label })}
      aria-label={
        toCustomize > 0
          ? t("leader.ariaToCustomize", { label, count: toCustomize })
          : t("leader.aria", { label })
      }
    >
      <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--surface) shadow-(--shadow-sm)">
        <CompanionSprite
          id={leader.seed}
          className="block size-5 [image-rendering:pixelated] [shape-rendering:crispEdges]"
        />
      </span>
      <span aria-hidden="true" className="shrink-0 text-[0.7rem]">
        👑
      </span>
      <span className="min-w-0 truncate font-bold">{leader.name}</span>
      {toCustomize > 0 && (
        <span
          className="grid h-4 min-w-4 shrink-0 place-items-center rounded-full bg-(--green-solid) px-1 text-[0.62rem] leading-none font-black text-(--on-color)"
          aria-hidden="true"
        >
          {toCustomize}
        </span>
      )}
    </button>
  );
}
