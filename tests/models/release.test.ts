import { describe, expect, it } from "vitest";
import { RELEASE_NOTES } from "../../src/data/releaseNotes";
import {
  compareReleases,
  FIRST_VERSION,
  getReleaseHistory,
  getUnseenNotes,
  isVersion,
  type ReleaseNote,
} from "../../src/models/release";
import { OFFLINER_VERSION } from "../../src/utils/constants";

const note = (version: string): ReleaseNote => ({
  version,
  date: "2027-01-01",
  content: {
    fr: { title: version, changes: ["Nouveauté"] },
    en: { title: version, changes: ["New feature"] },
  },
});

const NOTES = [note("1.1.0"), note("2.0.0"), note("1.2.0")];
const versions = (lastSeen: string, current: string) =>
  getUnseenNotes(NOTES, lastSeen, current).map((item) => item.version);

describe("getUnseenNotes", () => {
  it("gives every note missed, newest first", () => {
    expect(versions("1.0.0", "2.0.0")).toEqual(["2.0.0", "1.2.0", "1.1.0"]);
  });

  it("ignores patches", () => {
    expect(versions("1.1.0", "1.1.3")).toEqual([]);
    expect(versions("1.1.3", "1.2.1")).toEqual(["1.2.0"]);
  });

  it("keeps the news of a minor version first opened at one of its patches", () => {
    expect(versions("1.0.0", "1.1.2")).toEqual(["1.1.0"]);
  });

  it("gives nothing for a later version or after a rollback", () => {
    expect(versions("1.0.0", "1.0.0")).toEqual([]);
    expect(versions("2.0.0", "1.1.0")).toEqual([]);
  });

  it("compares numbers, not text", () => {
    expect(compareReleases("1.10.0", "1.9.0")).toBeGreaterThan(0);
  });
});

describe("getReleaseHistory", () => {
  const history = (current: string) =>
    getReleaseHistory(NOTES, current).map((item) => item.version);

  it("gives every published note, newest first", () => {
    expect(history("2.0.0")).toEqual(["2.0.0", "1.2.0", "1.1.0"]);
    expect(history("2.0.3")).toEqual(["2.0.0", "1.2.0", "1.1.0"]);
  });

  it("hides the notes written ahead for a version not released yet", () => {
    expect(history("1.2.4")).toEqual(["1.2.0", "1.1.0"]);
    expect(history("1.0.0")).toEqual([]);
  });

  it("shows the current version's notes in the app", () => {
    expect(getReleaseHistory(RELEASE_NOTES, OFFLINER_VERSION)[0]?.version).toBe(
      RELEASE_NOTES.find((item) => compareReleases(item.version, OFFLINER_VERSION) === 0)
        ?.version,
    );
  });
});

describe("release notes", () => {
  it("has an entry for the current minor or major version", () => {
    if (compareReleases(OFFLINER_VERSION, FIRST_VERSION) <= 0) return;
    expect(
      RELEASE_NOTES.some((item) => compareReleases(item.version, OFFLINER_VERSION) === 0),
      `Add the notes of ${OFFLINER_VERSION} to src/data/releaseNotes.ts`,
    ).toBe(true);
  });

  it("has well-formed entries, one per minor or major version", () => {
    expect(isVersion(OFFLINER_VERSION)).toBe(true);
    expect(new Set(RELEASE_NOTES.map((item) => item.version)).size).toBe(RELEASE_NOTES.length);
    for (const item of RELEASE_NOTES) {
      expect(isVersion(item.version) && item.version.endsWith(".0")).toBe(true);
      expect(item.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      for (const content of Object.values(item.content)) {
        expect(content.title).not.toBe("");
        expect(content.changes.length).toBeGreaterThan(0);
        expect(content.changes.every((change) => change !== "")).toBe(true);
      }
    }
  });

  it("tells the same changes in every language", () => {
    for (const item of RELEASE_NOTES) {
      const counts = Object.values(item.content).map((content) => content.changes.length);
      expect(new Set(counts).size, `notes of ${item.version}`).toBe(1);
    }
  });
});
