import { describe, expect, it } from "vitest";
import i18n, { getLanguage, setLanguage } from "../../src/i18n";
import { formatChance, formatSigned, formatWait } from "../../src/utils/format";

describe("the interface language", () => {
  it("formats numbers and words in the language shown", async () => {
    expect(formatChance(11.1)).toBe(new Intl.NumberFormat("fr", { style: "percent", maximumFractionDigits: 1 }).format(0.111));
    expect(formatWait(76 * 3_600_000)).toBe("3 j 04 h");

    await setLanguage("en");
    expect(getLanguage()).toBe("en");
    expect(formatChance(11.1)).toBe("11.1%");
    expect(formatSigned(1500)).toBe("+1,500");
    expect(formatWait(76 * 3_600_000)).toBe("3 d 04 h");
  });

  it("falls back to English for a language the game does not speak", async () => {
    await i18n.changeLanguage("de");
    expect(getLanguage()).toBe("en");
  });

  it("speaks French to a French-speaking region", async () => {
    await i18n.changeLanguage("fr-CA");
    expect(getLanguage()).toBe("fr");
  });
});
