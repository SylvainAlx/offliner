import { describe, expect, it } from "vitest";
import { setLanguage } from "../../src/i18n";
import { achievementTitle, buildingLevelLabel } from "../../src/i18n/labels";
import {
  notableDescription,
  notableTitle,
  toStoredNotableTexts,
} from "../../src/i18n/notableTexts";
import { ACHIEVEMENT_CATEGORIES, ACHIEVEMENT_DEFINITIONS } from "../../src/models/achievement";
import {
  LEADER_TITLE,
  createLeader,
  createRescuedNotable,
  createWeeklyNotable,
} from "../../src/models/notable";
import { describeBuildingEffect } from "../../src/utils/buildingEffects";
import { INTERSTELLAR_BASE_LEVEL } from "../../src/utils/constants";

describe("texts the save keeps", () => {
  it("keeps the default texts of inhabitants in French, as earlier versions did", async () => {
    await setLanguage("en");
    expect(createLeader("Velora II", 0, "home").title).toBe("Chef planétaire");
    expect(createLeader("Velora II", 0, "home").description).toBe(
      "Guide la colonie de Velora II depuis le premier jour.",
    );
    expect(createLeader("Arays IV", 0, "home").description).toBe(
      "Guide la colonie d'Arays IV depuis le premier jour.",
    );
    expect(createRescuedNotable("seed", 1, 0, "home").title).toBe("Venu des étoiles");
  });

  it("gives weekly inhabitants French titles that are recognized as defaults", async () => {
    const titles = [1, 2, 3].map((week) => createWeeklyNotable("planet-seed", 0, week, "home").title);
    expect(new Set(titles).size).toBe(3);
    for (const title of titles) expect(notableTitle(title)).toBe(title);
    await setLanguage("en");
    for (const title of titles) expect(notableTitle(title)).not.toBe(title);
  });
});

describe("texts of inhabitants as shown", () => {
  it("shows the default texts in the player's language", async () => {
    await setLanguage("en");
    expect(notableTitle(LEADER_TITLE)).toBe("Planetary leader");
    expect(notableTitle("Main verte")).toBe("Green thumb");
    expect(notableDescription("Guide la colonie d'Arays IV depuis le premier jour.")).toBe(
      "Has led the colony of Arays IV since day one.",
    );
  });

  it("shows what the player wrote as written", async () => {
    await setLanguage("en");
    expect(notableTitle("Grande prêtresse")).toBe("Grande prêtresse");
    expect(notableDescription("Elle a tout construit.")).toBe("Elle a tout construit.");
  });

  it("saves back a default text left as shown, in French", async () => {
    await setLanguage("en");
    const leader = createLeader("Velora II", 0, "home");
    const stored = toStoredNotableTexts(leader, {
      name: "Ada",
      title: "Planetary leader",
      description: "Has led the colony of Velora II since day one.",
    });
    expect(stored).toEqual({ name: "Ada", title: leader.title, description: leader.description });

    const written = toStoredNotableTexts(leader, { name: "Ada", title: "Queen", description: "" });
    expect(written.title).toBe("Queen");
  });
});

describe("names of the game's things", () => {
  it("has a title for every achievement and a heading for every category", async () => {
    for (const language of ["fr", "en"] as const) {
      await setLanguage(language);
      for (const definition of ACHIEVEMENT_DEFINITIONS) {
        expect(achievementTitle(definition.id)).not.toContain("achievements:");
        expect(ACHIEVEMENT_CATEGORIES).toContain(definition.category);
      }
    }
  });

  it("writes building effects and levels in the language shown", async () => {
    expect(buildingLevelLabel("metalMine", 3)).toBe("Mine de métal niv. 3");
    await setLanguage("en");
    expect(buildingLevelLabel("metalMine", 3)).toBe("Metal mine lvl 3");
    expect(describeBuildingEffect("spaceport", INTERSTELLAR_BASE_LEVEL + 1)).toMatch(
      /^Whole system \+ 1 neighbor · cargo/,
    );
    expect(describeBuildingEffect("spaceport", INTERSTELLAR_BASE_LEVEL + 2)).toMatch(
      /^Whole system \+ 2 neighbors · cargo/,
    );
  });
});
