import { useUser } from "../stores/userStore";
import { useOnlineStatus } from "../stores/onlineStatusStore";
import { UNOBSERVED_OFFLINE_CREDIT_CAP_MS } from "../utils/constants";
import { getLanguage } from "../i18n/locale";
import i18n from "i18next";
import { formatLength } from "../utils/format";

const HOUR_MS = 60 * 60 * 1000;

function formatSince(timestamp: number, now: number): string {
  const date = new Date(timestamp);
  const time = new Intl.DateTimeFormat(getLanguage(), {
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
  const sameDay = new Date(now).toDateString() === date.toDateString();
  if (sameDay) return i18n.t("common:gap.today", { time });

  const yesterday = new Date(now);
  yesterday.setDate(yesterday.getDate() - 1);
  if (yesterday.toDateString() === date.toDateString()) {
    return i18n.t("common:gap.yesterday", { time });
  }

  const day = new Intl.DateTimeFormat(getLanguage(), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(date);
  return i18n.t("common:gap.onDay", { day, time });
}

export function useUnobservedGapPrompt() {
  const gaps = useUser((state) => state.user.periodList.unconfirmedGaps);
  const resolveUnconfirmedGaps = useUser(
    (state) => state.resolveUnconfirmedGaps,
  );
  const refreshFromUser = useOnlineStatus((state) => state.refreshFromUser);

  const isOpen = gaps.length > 0;
  const since = isOpen ? Math.min(...gaps.map((gap) => gap.start)) : 0;
  // A gap ends when the app notices it, so the latest end is when the prompt
  // was raised: a pure stand-in for Date.now() that keeps render stable.
  const detectedAt = isOpen ? Math.max(...gaps.map((gap) => gap.end)) : 0;
  const totalMs = gaps.reduce((total, gap) => total + (gap.end - gap.start), 0);

  function answer(stayedOffline: boolean) {
    resolveUnconfirmedGaps(stayedOffline);
    refreshFromUser();
  }

  return {
    isOpen,
    sinceLabel: isOpen ? formatSince(since, detectedAt) : "",
    durationLabel: formatLength(totalMs),
    capLabel: i18n.t("format:hours", { hours: UNOBSERVED_OFFLINE_CREDIT_CAP_MS / HOUR_MS }),
    isCapped: gaps.some(
      (gap) => gap.end - gap.start > UNOBSERVED_OFFLINE_CREDIT_CAP_MS,
    ),
    answer,
  };
}
