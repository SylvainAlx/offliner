import { describe, expect, it } from "vitest";
import { generateStarName } from "../../src/models/starSystem";
import { drawNewName } from "../../src/utils/randomName";

/** A generator that gives the names in order, then repeats the last one. */
function sequence(...names: string[]): () => string {
  let index = 0;
  return () => names[Math.min(index++, names.length - 1)];
}

describe("drawNewName", () => {
  it("gives the first name drawn when it differs from the current one", () => {
    expect(drawNewName(sequence("Velora IV", "Zenthus II"), "Kornis I")).toBe("Velora IV");
  });

  it("draws again rather than give back the current name, whatever its case", () => {
    expect(drawNewName(sequence("Velora IV", "Zenthus II"), "  velora iv ")).toBe("Zenthus II");
  });

  it("gives up after a few draws when the generator only knows the current name", () => {
    const generate = sequence("Helion");
    expect(drawNewName(generate, "Helion")).toBe("Helion");
  });
});

describe("generateStarName", () => {
  it("joins a start and an end into one capitalized word", () => {
    expect(generateStarName(() => 0)).toBe("Alderis");
    for (let draw = 0; draw < 50; draw++) {
      expect(generateStarName()).toMatch(/^[A-Z][a-z]+$/);
    }
  });
});
