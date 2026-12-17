import { useMemo } from "react";
import {
  ACHIEVEMENT_CATEGORIES,
  getAchievements,
  type AchievementCategory,
} from "../models/achievement";
import { formatAmount, RESOURCE_ICONS } from "../models/resources";
import { useOnlineStatus } from "../stores/onlineStatusStore";
import { useUser } from "../stores/userStore";
import { formatDuration } from "../utils/format";
import Button from "./ui/Button";
import Card from "./ui/Card";
import { getLanguage } from "../i18n/locale";
import {
  achievementCategoryDescription,
  achievementCategoryName,
  achievementDescription,
  achievementTierLabel,
  achievementTitle,
} from "../i18n/labels";
import i18n from "i18next";

const CATEGORY_CLASSES: Record<AchievementCategory, string> = {
  offline: "bg-blue-50 text-blue-700",
  streak: "bg-orange-50 text-orange-700",
  planet: "bg-green-50 text-green-700",
  space: "bg-purple-50 text-purple-700",
  inhabitants: "bg-amber-50 text-amber-700",
  community: "bg-blue-50 text-blue-700",
  score: "bg-yellow-50 text-yellow-700",
};

/** The icon of each category's heading. */
const CATEGORY_ICONS: Record<AchievementCategory, string> = {
  score: "🏆",
  planet: "🪐",
  space: "🚀",
  inhabitants: "👑",
  community: "📡",
  offline: "⏱️",
  streak: "📅",
};

export default function Achievements() {
  const user = useUser((state) => state.user);
  const claimAchievement = useUser((state) => state.claimAchievement);
  const claimAllAchievements = useUser((state) => state.claimAllAchievements);
  const totalOfflineMs = useOnlineStatus((state) => state.totalOfflineMs);
  const achievements = useMemo(
    () => getAchievements(user, totalOfflineMs),
    [user, totalOfflineMs],
  );
  const unlockedCount = achievements.filter((achievement) => achievement.unlocked).length;
  const claimable = achievements.filter((achievement) => achievement.claimable);
  const claimableOfflinium = claimable.reduce(
    (total, achievement) => total + achievement.reward,
    0,
  );

  return (
    <Card
      ariaLabel={i18n.t("achievements:ui.title")}
      title={i18n.t("achievements:ui.title")}
      subtitle={i18n.t("achievements:ui.subtitle")}
    >
      <div className="flex w-full flex-wrap items-center justify-between gap-3 border-b border-(--gray-100) pb-3">
        <p className="m-0 text-[0.82rem] font-medium text-(--gray-600)">
          {i18n.t("achievements:ui.unlocked", { count: unlockedCount, total: achievements.length })}
        </p>
        {claimable.length > 1 && (
          <Button onClick={claimAllAchievements}>
            {i18n.t("achievements:ui.claimAll", {
              amount: formatAmount(claimableOfflinium),
              icon: RESOURCE_ICONS.offlinium,
            })}
          </Button>
        )}
      </div>

      {ACHIEVEMENT_CATEGORIES.map((category) => {
        const items = achievements.filter((achievement) => achievement.category === category);
        if (items.length === 0) return null;
        const done = items.filter((achievement) => achievement.unlocked).length;

        return (
          <section
            key={category}
            className="flex w-full flex-col gap-2.5"
            aria-labelledby={`achievements-${category}`}
          >
            <header className="flex items-center gap-2.5">
              <span
                className={`grid size-8 shrink-0 place-items-center rounded-lg text-base ${CATEGORY_CLASSES[category]}`}
                aria-hidden="true"
              >
                {CATEGORY_ICONS[category]}
              </span>
              <div className="min-w-0 flex-1">
                <h2
                  id={`achievements-${category}`}
                  className="m-0 text-[0.95rem] font-extrabold text-(--gray-900)"
                >
                  {achievementCategoryName(category)}
                </h2>
                <p className="m-0 text-[0.7rem] text-(--gray-600)">
                  {achievementCategoryDescription(category)}
                </p>
              </div>
              <span
                className={`shrink-0 rounded-full px-2.5 py-0.5 font-(--mono) text-[0.72rem] font-bold ${CATEGORY_CLASSES[category]}`}
              >
                {done} / {items.length}
              </span>
            </header>

            <div className="grid w-full gap-3 sm:grid-cols-2">
              {items.map((achievement) => {
                const progressLabel =
                  achievement.category === "offline"
                    ? `${formatDuration(achievement.progress)} / ${formatDuration(achievement.target)}`
                    : `${achievement.progress.toLocaleString(getLanguage())} / ${achievement.target.toLocaleString(getLanguage())}`;

                return (
                  <article
                    className={`flex gap-3 rounded-xl border p-3 transition-colors ${
                      achievement.unlocked
                        ? "border-green-200 bg-green-50/70"
                        : "border-(--gray-100) bg-(--gray-50)/60 opacity-80"
                    }`}
                    key={achievement.id}
                  >
                    <span
                      className={`grid size-11 shrink-0 place-items-center rounded-xl text-xl ${
                        achievement.unlocked ? "bg-white" : "bg-(--gray-100) grayscale"
                      }`}
                      aria-hidden="true"
                    >
                      {achievement.icon}
                    </span>
                    <div className="min-w-0 flex-1">
                      <h3 className="m-0 text-[0.9rem] font-extrabold text-(--gray-900)">
                        {achievementTitle(achievement.id)}
                      </h3>
                      <p className="mt-1.5 mb-0 text-[0.74rem] leading-snug text-(--gray-600)">
                        {achievementDescription(achievement.id)}
                      </p>
                      <p className="mt-1.5 mb-0 text-[0.68rem] font-semibold text-(--gray-600)">
                        {achievementTierLabel(achievement.tier)} · {formatAmount(achievement.reward)}{" "}
                        <span aria-hidden="true">{RESOURCE_ICONS.offlinium}</span>
                        <span className="sr-only">Offlinium</span>
                        {achievement.claimed && i18n.t("achievements:ui.rewardReceived")}
                      </p>
                      <div className="mt-2 flex items-center justify-between gap-2 text-[0.68rem] font-semibold text-(--gray-600)">
                        <span>
                          {achievement.unlocked
                            ? i18n.t("achievements:ui.done")
                            : i18n.t("achievements:ui.inProgress")}
                        </span>
                        <span className="font-(--mono)">{progressLabel}</span>
                      </div>
                      {!achievement.unlocked && (
                        <div
                          className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-(--gray-200)"
                          role="progressbar"
                          aria-label={i18n.t("achievements:ui.progress", { progress: progressLabel })}
                          aria-valuemax={achievement.target}
                          aria-valuemin={0}
                          aria-valuenow={achievement.progress}
                        >
                          <div
                            className="h-full rounded-full bg-(--green-primary) transition-[width] duration-300"
                            style={{
                              width: `${Math.min(100, (achievement.progress / achievement.target) * 100)}%`,
                            }}
                          />
                        </div>
                      )}
                      {achievement.claimable && (
                        <Button
                          className="mt-2 w-full"
                          onClick={() => claimAchievement(achievement.id)}
                          ariaLabel={i18n.t("achievements:ui.claimAria", {
                            amount: formatAmount(achievement.reward),
                            title: achievementTitle(achievement.id),
                          })}
                        >
                          {i18n.t("achievements:ui.claim", {
                            amount: formatAmount(achievement.reward),
                            icon: RESOURCE_ICONS.offlinium,
                          })}
                        </Button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        );
      })}
    </Card>
  );
}
