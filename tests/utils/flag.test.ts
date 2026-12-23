import { describe, expect, it } from "vitest";
import {
  FLAG_HEIGHT,
  FLAG_PATTERN_NAMES,
  FLAG_PIXELS,
  FLAG_WIDTH,
  drawFlagPattern,
  fillFlag,
  generateFlag,
  getFlagRuns,
  paintFlagLine,
  sanitizeFlag,
} from "../../src/utils/flag";
import { createRandom } from "../../src/utils/planetSprite";
import { fitText, wrapText } from "../../src/utils/nationCard";
import { slugify } from "../../src/utils/download";

const WHITE = "0".repeat(FLAG_PIXELS);
const count = (flag: string, color: string) => [...flag].filter((pixel) => pixel === color).length;

describe("flag", () => {
  it("draws every pattern as a valid flag, with at least two colors, all different", () => {
    const flags = FLAG_PATTERN_NAMES.map((pattern) => drawFlagPattern(pattern, 12, 6, 0));
    for (const flag of flags) {
      expect(sanitizeFlag(flag)).toBe(flag);
      expect(new Set(flag).size).toBeGreaterThan(1);
    }
    expect(new Set(flags).size).toBe(flags.length);
  });

  it("draws valid flags at random", () => {
    const random = createRandom(7);
    for (let draw = 0; draw < 50; draw += 1) {
      const flag = generateFlag(random);
      expect(sanitizeFlag(flag)).toBe(flag);
      expect(new Set(flag).size).toBeGreaterThan(1);
    }
  });

  it("refuses what is not a flag", () => {
    for (const value of [null, 12, "", WHITE.slice(1), `${WHITE.slice(1)}g`, `${WHITE}0`]) {
      expect(sanitizeFlag(value)).toBeNull();
    }
  });

  it("paints a stroke without gaps, and nothing outside", () => {
    const flag = paintFlagLine(WHITE, { x: 0, y: 0 }, { x: FLAG_WIDTH - 1, y: 5 }, 4);
    expect(count(flag, "4")).toBe(FLAG_WIDTH);
    expect(paintFlagLine(WHITE, { x: -3, y: 0 }, { x: -1, y: 0 }, 4)).toBe(WHITE);
    expect(WHITE).not.toContain("4");
  });

  it("fills one area, up to its border", () => {
    const bordered = paintFlagLine(WHITE, { x: 10, y: 0 }, { x: 10, y: FLAG_HEIGHT - 1 }, 3);
    const filled = fillFlag(bordered, { x: 0, y: 0 }, 10);
    expect(count(filled, "a")).toBe(10 * FLAG_HEIGHT);
    expect(count(filled, "0")).toBe((FLAG_WIDTH - 11) * FLAG_HEIGHT);
    expect(fillFlag(filled, { x: 0, y: 0 }, 10)).toBe(filled);
  });

  it("covers every pixel once with its runs", () => {
    const runs = getFlagRuns(drawFlagPattern("vertical", 1, 2, 3));
    expect(runs).toHaveLength(3 * FLAG_HEIGHT);
    expect(runs.reduce((total, run) => total + run.width, 0)).toBe(FLAG_PIXELS);
  });
});

describe("calling card texts", () => {
  const measure = (text: string) => text.length;

  it("cuts what is too wide", () => {
    expect(fitText("Velora", 6, measure)).toBe("Velora");
    expect(fitText("Velora la grande", 8, measure)).toBe("Velora…");
  });

  it("breaks lines at spaces and cuts the last one", () => {
    expect(wrapText("un deux trois", 7, 3, measure)).toEqual(["un deux", "trois"]);
    expect(wrapText("un deux trois quatre", 8, 2, measure)).toEqual(["un deux", "trois q…"]);
    expect(wrapText("", 8, 2, measure)).toEqual([]);
  });

  it("names files without accents or symbols", () => {
    expect(slugify("Zélande du Nord !")).toBe("zelande-du-nord");
    expect(slugify("★")).toBe("");
  });
});
