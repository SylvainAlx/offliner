/**
 * The nation's flag: a small pixel-art grid. It is saved as one character per
 * pixel, row by row: the hexadecimal index of its color in FLAG_PALETTE.
 */

export const FLAG_WIDTH = 24;
export const FLAG_HEIGHT = 16;
export const FLAG_PIXELS = FLAG_WIDTH * FLAG_HEIGHT;

/** The order is part of the save format: never change it. */
export const FLAG_PALETTE = [
  "#ffffff",
  "#cbd5e1",
  "#64748b",
  "#0f172a",
  "#dc2626",
  "#f97316",
  "#facc15",
  "#fef3c7",
  "#16a34a",
  "#065f46",
  "#22d3ee",
  "#2563eb",
  "#1e3a8a",
  "#7c3aed",
  "#ec4899",
  "#78350f",
] as const;

export interface FlagRun {
  x: number;
  y: number;
  width: number;
  color: string;
}

type ColorAt = (x: number, y: number) => number;

function draw(colorAt: ColorAt): string {
  let flag = "";
  for (let y = 0; y < FLAG_HEIGHT; y += 1) {
    for (let x = 0; x < FLAG_WIDTH; x += 1) flag += colorAt(x, y).toString(16);
  }
  return flag;
}

/** Flags to start from, each drawn with three colors. */
export const FLAG_PATTERNS = {
  vertical: (a, b, c) => (x) => (x < 8 ? a : x < 16 ? b : c),
  horizontal: (a, b, c) => (_x, y) => (y < 5 ? a : y < 11 ? b : c),
  disc: (a, b) => (x, y) => ((x - 11.5) ** 2 + (y - 7.5) ** 2 < 24 ? b : a),
  cross: (a, b, c) => (x, y) => {
    if ((x >= 8 && x < 10) || (y >= 7 && y < 9)) return c;
    return (x >= 7 && x < 11) || (y >= 6 && y < 10) ? b : a;
  },
  diagonal: (a, b, c) => (x, y) => {
    const side = x / FLAG_WIDTH + y / FLAG_HEIGHT;
    return side < 0.88 ? a : side < 1.08 ? b : c;
  },
  triangle: (a, b, c) => (x, y) => (x < 8 - Math.abs(y - 7.5) ? a : y < 8 ? b : c),
  stars: (a, b) => (x, y) => ((x % 6 === 2 && y % 6 === 2) || (x % 6 === 5 && y % 6 === 5) ? b : a),
  planet: (a, b, c) => (x, y) => {
    const dx = x - 11.5;
    const dy = y - 7.5;
    const isPlanet = dx * dx + dy * dy < 24;
    // A tilted ring, hidden where it goes behind the planet.
    const tilted = dy + dx * 0.25;
    const distance = (dx / 10.5) ** 2 + (tilted / 2.6) ** 2;
    if (distance > 0.5 && distance <= 1 && (!isPlanet || tilted > 0)) return c;
    return isPlanet ? b : a;
  },
} satisfies Record<string, (a: number, b: number, c: number) => ColorAt>;

export type FlagPattern = keyof typeof FLAG_PATTERNS;
export const FLAG_PATTERN_NAMES = Object.keys(FLAG_PATTERNS) as FlagPattern[];

export function drawFlagPattern(pattern: FlagPattern, a: number, b: number, c: number): string {
  return draw(FLAG_PATTERNS[pattern](a, b, c));
}

/** A pattern and three different colors, all drawn. */
export function generateFlag(random: () => number = Math.random): string {
  const colors = FLAG_PALETTE.map((_, index) => index);
  const pick = () => colors.splice(Math.floor(random() * colors.length), 1)[0];
  const pattern = FLAG_PATTERN_NAMES[Math.floor(random() * FLAG_PATTERN_NAMES.length)];
  return drawFlagPattern(pattern, pick(), pick(), pick());
}

/** A flag read from a save; null when it is not one. */
export function sanitizeFlag(value: unknown): string | null {
  return typeof value === "string" && value.length === FLAG_PIXELS && /^[0-9a-f]+$/.test(value)
    ? value
    : null;
}

function isInside(x: number, y: number): boolean {
  return x >= 0 && y >= 0 && x < FLAG_WIDTH && y < FLAG_HEIGHT;
}

export interface FlagCell {
  x: number;
  y: number;
}

/** Paints every pixel from one cell to another: a quick stroke leaves no gap. */
export function paintFlagLine(flag: string, from: FlagCell, to: FlagCell, color: number): string {
  const pixels = [...flag];
  const steps = Math.max(Math.abs(to.x - from.x), Math.abs(to.y - from.y));
  for (let step = 0; step <= steps; step += 1) {
    const share = steps === 0 ? 0 : step / steps;
    const x = Math.round(from.x + (to.x - from.x) * share);
    const y = Math.round(from.y + (to.y - from.y) * share);
    if (isInside(x, y)) pixels[y * FLAG_WIDTH + x] = color.toString(16);
  }
  return pixels.join("");
}

/** Fills the area of one color around a cell. */
export function fillFlag(flag: string, start: FlagCell, color: number): string {
  if (!isInside(start.x, start.y)) return flag;
  const pixels = [...flag];
  const replaced = pixels[start.y * FLAG_WIDTH + start.x];
  const painted = color.toString(16);
  if (replaced === painted) return flag;
  const waiting = [start];
  while (waiting.length > 0) {
    const { x, y } = waiting.pop()!;
    if (!isInside(x, y) || pixels[y * FLAG_WIDTH + x] !== replaced) continue;
    pixels[y * FLAG_WIDTH + x] = painted;
    waiting.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
  }
  return pixels.join("");
}

/** Horizontal runs of one color, to draw the flag with few shapes. */
export function getFlagRuns(flag: string): FlagRun[] {
  const runs: FlagRun[] = [];
  for (let y = 0; y < FLAG_HEIGHT; y += 1) {
    const row = flag.slice(y * FLAG_WIDTH, (y + 1) * FLAG_WIDTH);
    for (let x = 0; x < FLAG_WIDTH; ) {
      let width = 1;
      while (x + width < FLAG_WIDTH && row[x + width] === row[x]) width += 1;
      runs.push({ x, y, width, color: FLAG_PALETTE[parseInt(row[x], 16)] });
      x += width;
    }
  }
  return runs;
}
