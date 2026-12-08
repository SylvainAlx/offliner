import { DYSON_STAGES } from "./constants";

/**
 * The Dyson sphere in pixel art, to be drawn over the star: a rim, an equator
 * and a meridian, cut in one slice per stage. It stays open between them, so
 * that the star still shines through once it is complete.
 */

export const DYSON_SPRITE_SIZE = 18;
/** The star, drawn in a square of this size, sits in the middle of the sphere. */
export const DYSON_STAR_SIZE = 16;

export interface DysonSpriteRun {
  x: number;
  y: number;
  width: number;
  color: string;
}

export interface DysonSprite {
  runs: DysonSpriteRun[];
  /** Where the slice being built is, for its blinking light; null once complete. */
  site: { x: number; y: number } | null;
}

const CENTER = DYSON_SPRITE_SIZE / 2;
const RADIUS = DYSON_SPRITE_SIZE / 2;
const SLICE = (2 * Math.PI) / DYSON_STAGES;
const RIM = ["#cbd5e1", "#94a3b8"];
const STRUT = "#64748b";
const SOLAR_CELL = "#38bdf8";

/** The slice of a pixel: clockwise from the top, from 0. */
function sliceOf(dx: number, dy: number): number {
  const angle = (Math.atan2(dx, -dy) + 2 * Math.PI) % (2 * Math.PI);
  return Math.floor(angle / SLICE);
}

function colorAt(x: number, y: number, stage: number): string | null {
  const dx = x + 0.5 - CENTER;
  const dy = y + 0.5 - CENTER;
  const radius = Math.hypot(dx, dy);
  const slice = sliceOf(dx, dy);
  if (radius > RADIUS || slice >= stage) return null;
  if (radius > RADIUS - 1.5) return (x + y) % 5 === 0 ? SOLAR_CELL : RIM[slice % RIM.length];
  const isEquator = Math.abs(Math.hypot(dx / RADIUS, dy / 3.2) - 1) < 0.16;
  const isMeridian = Math.abs(Math.hypot(dx / 3.6, dy / RADIUS) - 1) < 0.14;
  return isEquator || isMeridian ? STRUT : null;
}

export function generateDysonSprite(stage: number): DysonSprite {
  const runs: DysonSpriteRun[] = [];
  for (let y = 0; y < DYSON_SPRITE_SIZE; y += 1) {
    let x = 0;
    while (x < DYSON_SPRITE_SIZE) {
      const color = colorAt(x, y, stage);
      if (!color) {
        x += 1;
        continue;
      }
      let width = 1;
      while (x + width < DYSON_SPRITE_SIZE && colorAt(x + width, y, stage) === color) width += 1;
      runs.push({ x, y, width, color });
      x += width;
    }
  }
  const angle = (stage + 0.5) * SLICE;
  return {
    runs,
    site:
      stage >= DYSON_STAGES
        ? null
        : {
            x: Math.floor(CENTER + Math.sin(angle) * (RADIUS - 0.8)),
            y: Math.floor(CENTER - Math.cos(angle) * (RADIUS - 0.8)),
          },
  };
}
