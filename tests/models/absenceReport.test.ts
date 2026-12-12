import { describe, expect, it } from "vitest";
import { buildAbsenceReport } from "../../src/models/absenceReport";
import { User } from "../../src/models/user";
import {
  ABSENCE_REPORT_MIN_MS,
  EXPLORATION_DURATION_MS,
} from "../../src/utils/constants";
import { HOUR, MINUTE } from "../helpers/time";

const T0 = 1_800_000_000_000;
const DAY = 24 * HOUR;

/** The game as the player leaves it, and a copy that lives on until `until`. */
function leave(user: User, until: number): { before: User; after: User } {
  const before = user.clone();
  const after = user.clone();
  after.advance(until, 0);
  return { before, after };
}

describe("absence report", () => {
  it("says nothing for a short absence", () => {
    const { before, after } = leave(new User("Joueur", T0), T0 + ABSENCE_REPORT_MIN_MS - 1);
    expect(buildAbsenceReport(before, after)).toBeNull();
  });

  it("tells what the planets produced", () => {
    const { before, after } = leave(new User("Joueur", T0), T0 + 2 * HOUR);
    const report = buildAbsenceReport(before, after)!;
    expect(report.from).toBe(T0);
    expect(report.to).toBe(T0 + 2 * HOUR);
    expect(report.gains.metal).toBeGreaterThanOrEqual(1);
    // Offlinium comes from offline time, none here.
    expect(report.gains.offlinium).toBeUndefined();
  });

  it("counts the Offlinium earned, from offline time or from a find", () => {
    const user = new User("Joueur", T0);
    const before = user.clone();
    user.offlinium += 40;
    const report = buildAbsenceReport(before, withTime(user, T0 + HOUR))!;
    expect(report.gains.offlinium).toBe(40);
  });

  it("lists the levels reached and the achievement they unlock", () => {
    const user = new User("Joueur", T0);
    user.homeColony.planet.construction = {
      type: "farm", targetLevel: 1, startedAt: T0, endsAt: T0 + HOUR / 2, cost: {},
    };
    const { before, after } = leave(user, T0 + HOUR);
    const report = buildAbsenceReport(before, after)!;
    expect(report.constructions).toEqual([
      { planetName: user.homeColony.planet.name, type: "farm", level: 1 },
    ]);
    expect(report.achievements).toHaveLength(Object.keys(after.achievements).length);
    expect(report.achievements.length).toBeGreaterThan(0);
  });

  it("lists the ships that landed, not the ones already reported", () => {
    const user = new User("Joueur", T0);
    user.homeColony.planet.seed = "test-seed";
    user.homeColony.planet.levels.spaceport = 2;
    user.offlinium = 10_000;
    expect(user.launchExploration(user.homeColonyId, T0)).toBe(true);
    const { before, after } = leave(user, T0 + EXPLORATION_DURATION_MS + MINUTE);
    const report = buildAbsenceReport(before, after)!;
    expect(report.flights).toHaveLength(1);
    expect(report.flights[0]).toMatchObject({ kind: "exploration", outcome: "explored" });

    // Away again: the first report is known, only the new landing counts.
    const again = after.clone();
    again.advance(after.realTimeSettledAt + HOUR, 0);
    expect(buildAbsenceReport(after, again)?.flights ?? []).toEqual([]);
  });

  it("lists the inhabitants who arrived, with their planet", () => {
    const { before, after } = leave(new User("Joueur", T0), T0 + 8 * DAY);
    const report = buildAbsenceReport(before, after)!;
    expect(report.inhabitants).toHaveLength(after.notables.length - before.notables.length);
    expect(report.inhabitants.length).toBeGreaterThan(0);
    expect(report.inhabitants[0].planetName).toBe(after.homeColony.planet.name);
  });

  it("tells how much the population changed", () => {
    const user = new User("Joueur", T0);
    user.homeColony.population = 5;
    user.homeColony.resources = { metal: 0, food: 200 };
    const { before, after } = leave(user, T0 + 3 * DAY);
    expect(buildAbsenceReport(before, after)!.population).toBeCloseTo(5);
  });
});

/** A copy of `value` brought to `until`. */
function withTime(value: User, until: number): User {
  const copy = value.clone();
  copy.advance(until, 0);
  return copy;
}
