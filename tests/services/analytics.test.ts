import { describe, expect, it } from "vitest";
import { CONTENT_SECURITY_POLICY } from "../../vite-plugins/offlinerServiceWorker.ts";
import {
  buildTrackerCommands,
  sectionPageView,
  shouldTrack,
} from "../../src/services/analytics";
import { ANALYTICS_ORIGIN, ANALYTICS_SITE_ID } from "../../src/utils/analyticsConfig";

describe("anonymous audience measurement", () => {
  it("points to the publisher's Matomo, site 12", () => {
    expect(ANALYTICS_ORIGIN).toBe("https://stats.alx-solutions-numeriques.fr");
    expect(ANALYTICS_SITE_ID).toBe(12);
    expect(buildTrackerCommands()).toContainEqual(["setSiteId", "12"]);
    expect(buildTrackerCommands()).toContainEqual([
      "setTrackerUrl",
      `${ANALYTICS_ORIGIN}/matomo.php`,
    ]);
  });

  it("counts the outside links clicked", () => {
    expect(buildTrackerCommands()).toContainEqual(["enableLinkTracking"]);
  });

  it("never uses cookies nor identifies the player", () => {
    const commands = buildTrackerCommands().map(([name]) => name);

    expect(commands).toContain("disableCookies");
    expect(commands).toContain("setDoNotTrack");
    for (const forbidden of ["setUserId", "setCustomDimension", "setCookieDomain"]) {
      expect(commands).not.toContain(forbidden);
    }
  });

  it("counts a tab by its address and title only", () => {
    expect(sectionPageView("https://offliner.vercel.app", "empire")).toEqual({
      url: "https://offliner.vercel.app/empire",
      title: "Offliner : empire",
    });
  });

  it("tracks only in production, and neither against Do Not Track nor after an opt-out", () => {
    const allowed = { isProduction: true, doNotTrack: false, optedOut: false };

    expect(shouldTrack(allowed)).toBe(true);
    expect(shouldTrack({ ...allowed, isProduction: false })).toBe(false);
    expect(shouldTrack({ ...allowed, doNotTrack: true })).toBe(false);
    expect(shouldTrack({ ...allowed, optedOut: true })).toBe(false);
  });

  it("opens the Content-Security-Policy to the Matomo server for scripts, beacons and images only", () => {
    const directives = Object.fromEntries(
      CONTENT_SECURITY_POLICY.split("; ").map((directive) => {
        const [name, ...values] = directive.split(" ");
        return [name, values];
      }),
    );

    for (const name of ["script-src", "connect-src", "img-src"]) {
      expect(directives[name]).toContain(ANALYTICS_ORIGIN);
    }
    for (const [name, values] of Object.entries(directives)) {
      if (["script-src", "connect-src", "img-src"].includes(name)) continue;
      expect(values).not.toContain(ANALYTICS_ORIGIN);
    }
    expect(CONTENT_SECURITY_POLICY).not.toContain("*");
  });
});
