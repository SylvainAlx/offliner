import { getCompanionPalette } from "./companionSprite";
import { createRandom, hashSeed } from "./planetSprite";

/**
 * The inhabitants seen from afar, walking on the surface: far smaller than
 * their portrait (utils/companionSprite), which would stand as tall as a
 * building. They keep its colors, so that a notable inhabitant is recognized.
 */

export const WALKER_WIDTH = 7;
export const WALKER_HEIGHT = 8;

export interface WalkerSpriteRun {
  x: number;
  y: number;
  width: number;
  color: string;
}

type Point = [number, number];

/** The first and last column of each body row, from the top (row 2). */
const BODIES: Point[][] = [
  [[2, 4], [1, 5], [1, 5], [1, 5], [2, 4]],
  [[1, 5], [1, 5], [1, 5], [1, 5], [1, 5]],
  [[2, 4], [2, 4], [1, 5], [1, 5], [1, 5]],
];
const BODY_TOP = 2;

export function generateWalkerSprite(seed: string): WalkerSpriteRun[] {
  const palette = getCompanionPalette(seed);
  const random = createRandom(hashSeed(`${seed}:walker`));
  const pick = (count: number) => Math.floor(random() * count);

  const grid: Array<Array<string | null>> = Array.from({ length: WALKER_HEIGHT }, () =>
    Array.from({ length: WALKER_WIDTH }, () => null),
  );
  const paint = (points: Point[], color: string) => {
    for (const [x, y] of points) grid[y][x] = color;
  };

  const body = BODIES[pick(BODIES.length)];
  body.forEach(([first, last], row) => {
    const color = row === body.length - 1 ? palette.shadow : palette.body;
    for (let x = first; x <= last; x += 1) grid[BODY_TOP + row][x] = color;
  });

  // A dark outline above and beside the body, to stand out on any ground.
  const isBody = (x: number, y: number) => {
    const columns = body[y - BODY_TOP];
    return columns !== undefined && x >= columns[0] && x <= columns[1];
  };
  for (let y = 1; y < WALKER_HEIGHT - 1; y += 1) {
    for (let x = 0; x < WALKER_WIDTH; x += 1) {
      if (isBody(x, y)) continue;
      if (isBody(x - 1, y) || isBody(x + 1, y) || isBody(x, y + 1)) grid[y][x] = palette.outline;
    }
  }

  // Head: an antenna, two antennae, horns, or nothing.
  const head = pick(4);
  if (head === 0) paint([[3, 0], [3, 1]], palette.accent);
  if (head === 1) paint([[1, 0], [2, 1], [4, 1], [5, 0]], palette.accent);
  if (head === 2) paint([[1, 1], [5, 1]], palette.accent);

  // One eye or two, each above its pupil.
  const isCyclops = pick(3) === 0;
  paint(isCyclops ? [[3, 3]] : [[2, 3], [4, 3]], palette.eye);
  paint(isCyclops ? [[3, 4]] : [[2, 4], [4, 4]], palette.outline);

  paint([[3, 5]], palette.highlight);
  paint([[2, 7], [4, 7]], palette.outline);

  return grid.flatMap((row, y) => {
    const runs: WalkerSpriteRun[] = [];
    let x = 0;
    while (x < WALKER_WIDTH) {
      const color = row[x];
      let width = 1;
      while (x + width < WALKER_WIDTH && row[x + width] === color) width += 1;
      if (color) runs.push({ x, y, width, color });
      x += width;
    }
    return runs;
  });
}
