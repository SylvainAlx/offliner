import { ANALYTICS_ORIGIN, ANALYTICS_SITE_ID } from "../utils/analyticsConfig";
import { SECTION_SLUGS, type AppSection } from "../utils/sectionRoute";

/**
 * Anonymous audience measurement with Matomo: no cookie, no identifier, and
 * nothing from the game itself. Only the tabs opened and the outside links
 * clicked are counted. It is off
 * in development, when the browser asks not to be tracked, and when the player
 * turned it off in the Compte tab.
 */

const OPT_OUT_KEY = "offliner:analytics-opt-out";

type Command = unknown[];

/** What the tracker is told before it loads: cookie-free, one site. */
export function buildTrackerCommands(): Command[] {
  return [
    ["disableCookies"],
    ["setDoNotTrack", true],
    ["setTrackerUrl", `${ANALYTICS_ORIGIN}/matomo.php`],
    ["setSiteId", String(ANALYTICS_SITE_ID)],
    // Which outside links are clicked (GitHub, PayPal…): the address of the
    // link, nothing about the player.
    ["enableLinkTracking"],
  ];
}

/** The page view sent when a tab opens: its address and a readable title. */
export function sectionPageView(
  origin: string,
  section: AppSection,
): { url: string; title: string } {
  const slug = SECTION_SLUGS[section];
  return { url: `${origin}/${slug}`, title: `Offliner : ${slug}` };
}

export function shouldTrack(options: {
  isProduction: boolean;
  doNotTrack: boolean;
  optedOut: boolean;
}): boolean {
  return options.isProduction && !options.doNotTrack && !options.optedOut;
}

export function isAnalyticsEnabled(): boolean {
  try {
    return localStorage.getItem(OPT_OUT_KEY) !== "1";
  } catch {
    return true;
  }
}

function browserAsksNotToBeTracked(): boolean {
  return navigator.doNotTrack === "1" || (window as { doNotTrack?: string }).doNotTrack === "1";
}

function canTrack(): boolean {
  return shouldTrack({
    isProduction: import.meta.env.PROD,
    doNotTrack: browserAsksNotToBeTracked(),
    optedOut: !isAnalyticsEnabled(),
  });
}

const queue = () => {
  const target = window as unknown as { _paq?: Command[] };
  return (target._paq ??= []);
};

let started = false;

function loadScript(): void {
  const script = document.createElement("script");
  script.async = true;
  script.src = `${ANALYTICS_ORIGIN}/matomo.js`;
  // Offline, or the server unreachable: the game does not need it.
  script.onerror = () => script.remove();
  document.head.appendChild(script);
}

/** Starts the tracker once, if allowed; waits for a connection when offline. */
export function setupAnalytics(): void {
  if (started || !canTrack()) return;
  started = true;
  queue().push(...buildTrackerCommands());
  if (navigator.onLine) loadScript();
  else window.addEventListener("online", loadScript, { once: true });
}

/** The player's choice, applied at once and kept on this device. */
export function setAnalyticsEnabled(enabled: boolean): void {
  try {
    if (enabled) localStorage.removeItem(OPT_OUT_KEY);
    else localStorage.setItem(OPT_OUT_KEY, "1");
  } catch {
    // Storage unavailable: the choice lasts for this visit only.
  }
  if (enabled) setupAnalytics();
}

/** Counts the opening of a tab. */
export function trackSection(section: AppSection): void {
  if (!started || !isAnalyticsEnabled()) return;
  const { url, title } = sectionPageView(window.location.origin, section);
  queue().push(["setCustomUrl", url], ["setDocumentTitle", title], ["trackPageView"]);
}
