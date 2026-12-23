import i18n from "i18next";
import { getLanguage } from "../i18n/locale";

function formatDate(date: Date | null): string {
  if (!date) return "—";
  return new Intl.DateTimeFormat(getLanguage(), {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  }).format(date);
}

function formatDateTime(ts: number): string {
  return new Intl.DateTimeFormat(getLanguage(), {
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(ts));
}

function formatDay(ts: number): string {
  const value = new Intl.DateTimeFormat(getLanguage(), {
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(ts));
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** "23 déc. 2026", "Dec 23, 2026". */
export function formatCalendarDate(ts: number): string {
  return new Intl.DateTimeFormat(getLanguage(), { dateStyle: "medium" }).format(new Date(ts));
}

function formatMonth(ts: number): string {
  const value = new Intl.DateTimeFormat(getLanguage(), {
    month: "long",
    year: "numeric",
  }).format(new Date(ts));
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** "today", "yesterday", "3 days ago" in the language shown: calendar days, local time. */
function formatDaysAgo(ts: number, now: number): string {
  const startOfDay = (value: number) => {
    const date = new Date(value);
    return new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  };
  const days = Math.round((startOfDay(now) - startOfDay(ts)) / (24 * 60 * 60 * 1000));
  return new Intl.RelativeTimeFormat(getLanguage(), { numeric: "auto" }).format(
    -Math.max(0, days),
    "day",
  );
}

function formatDuration(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts: string[] = [];
  if (hours > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (hours === 0) parts.push(`${seconds}s`);
  else if (seconds > 0) parts.push(`${seconds}s`);

  if (parts.length === 0) return "0s";
  return parts.join(" ");
}

/** A gain or a loss in whole units, "+63" or "−12": below one unit, just "0". */
export function formatSigned(value: number): string {
  const units = Math.floor(Math.abs(value));
  if (units === 0) return "0";
  return `${value > 0 ? "+" : "−"}${units.toLocaleString(getLanguage())}`;
}

/** A chance in percent with at most one decimal: "11,1 %", "11.1%". */
export function formatChance(percent: number): string {
  return new Intl.NumberFormat(getLanguage(), {
    style: "percent",
    maximumFractionDigits: 1,
  }).format(percent / 100);
}

/** A share as a whole percentage: 0.85 gives "85 %" or "85%". */
export function formatPercent(share: number): string {
  return new Intl.NumberFormat(getLanguage(), {
    style: "percent",
    maximumFractionDigits: 0,
  }).format(share);
}

/** "métal et alimentation", "metal and food". */
export function formatList(items: string[]): string {
  return new Intl.ListFormat(getLanguage(), { type: "conjunction" }).format(items);
}

export const formatCountdown =(milliseconds: number): string => {
  const totalSeconds = Math.max(0, Math.ceil(milliseconds / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const mmss = `${minutes}:${seconds.toString().padStart(2, "0")}`;
  return hours > 0
    ? `${hours}:${minutes.toString().padStart(2, "0")}:${seconds.toString().padStart(2, "0")}`
    : mmss;
};

/** A rounded length of time, such as "35 min" or "2 h 05". */
function formatLength(ms: number): string {
  const totalMinutes = Math.round(ms / 60_000);
  if (totalMinutes < 1) return i18n.t("format:lessThanMinute");
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  if (hours === 0) return i18n.t("format:minutes", { minutes });
  if (minutes === 0) return i18n.t("format:hours", { hours });
  return i18n.t("format:hoursMinutes", { hours, minutes: String(minutes).padStart(2, "0") });
}

/** A wait counted in days, such as "3 j 04 h" or "3 d 04 h", or in hours below a day. */
function formatWait(ms: number): string {
  const totalHours = Math.floor(Math.max(0, ms) / 3_600_000);
  if (totalHours < 24) return formatLength(ms);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return hours === 0
    ? i18n.t("format:days", { days })
    : i18n.t("format:daysHours", { days, hours: String(hours).padStart(2, "0") });
}

export {
  formatWait,
  formatLength,
  formatDate,
  formatDateTime,
  formatDay,
  formatMonth,
  formatDuration,
  formatDaysAgo,
};
