import { describe, expect, it } from "vitest";
import {
  DEFAULT_SECTION,
  SECTION_SLUGS,
  sectionFromHash,
  sectionToHash,
  type AppSection,
} from "../../src/utils/sectionRoute";

const SECTIONS = Object.keys(SECTION_SLUGS) as AppSection[];

describe("section addresses", () => {
  it("gives every tab its own address, and finds the tab back from it", () => {
    for (const section of SECTIONS) {
      expect(sectionFromHash(sectionToHash(section))).toBe(section);
    }
    expect(new Set(Object.values(SECTION_SLUGS)).size).toBe(SECTIONS.length);
  });

  it("writes readable hashes", () => {
    expect(sectionToHash("planet")).toBe("#/planete");
    expect(sectionToHash("empire")).toBe("#/empire");
    expect(sectionToHash("radar")).toBe("#/communications");
  });

  it("forgives a missing slash, a trailing slash and capitals", () => {
    expect(sectionFromHash("#empire")).toBe("empire");
    expect(sectionFromHash("#/empire/")).toBe("empire");
    expect(sectionFromHash("#/Empire")).toBe("empire");
  });

  it("points to no tab when the address names none", () => {
    expect(sectionFromHash("")).toBeNull();
    expect(sectionFromHash("#")).toBeNull();
    expect(sectionFromHash("#/inconnu")).toBeNull();
    expect(sectionFromHash("#/empire/extra")).toBeNull();
  });

  it("opens the planet by default", () => {
    expect(DEFAULT_SECTION).toBe("planet");
  });
});
