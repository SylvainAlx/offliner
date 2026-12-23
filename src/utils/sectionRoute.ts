/**
 * The tabs of the app and their address. The address is the hash of the page
 * ("#/empire"): it needs no rule on the server nor in the service worker, so
 * it works offline, and each tab change is an entry of the browser history,
 * which is what the "back" button of a phone walks through.
 */
export type AppSection =
  | "account"
  | "planet"
  | "empire"
  | "nation"
  | "inhabitants"
  | "system"
  | "radar"
  | "achievements"
  | "help"
  | "support";

export const DEFAULT_SECTION: AppSection = "planet";

/** The part of the address that names each tab. */
export const SECTION_SLUGS: Record<AppSection, string> = {
  planet: "planete",
  empire: "empire",
  nation: "nation",
  inhabitants: "habitants",
  system: "systeme",
  radar: "communications",
  achievements: "succes",
  account: "compte",
  help: "aide",
  support: "contact",
};

/** The hash that opens a tab, "#/planete" for instance. */
export function sectionToHash(section: AppSection): string {
  return `#/${SECTION_SLUGS[section]}`;
}

/** The tab an address points to, or null when it points to none. */
export function sectionFromHash(hash: string): AppSection | null {
  const slug = hash.replace(/^#\/?/, "").replace(/\/+$/, "").toLowerCase();
  const found = (Object.keys(SECTION_SLUGS) as AppSection[]).find(
    (section) => SECTION_SLUGS[section] === slug,
  );
  return found ?? null;
}
