import { describe, expect, it } from "vitest";
import { formatSigned } from "../../src/utils/format";

describe("formatSigned", () => {
  it("signs gains and losses, in whole units", () => {
    expect(formatSigned(63.9)).toBe("+63");
    expect(formatSigned(-12.4)).toBe("−12");
  });

  it("gives a bare 0 below one unit, either way", () => {
    expect(formatSigned(0)).toBe("0");
    expect(formatSigned(0.4)).toBe("0");
    expect(formatSigned(-0.4)).toBe("0");
  });

  it("separates the thousands the French way", () => {
    expect(formatSigned(1500)).toBe(`+${(1500).toLocaleString("fr-FR")}`);
  });
});
