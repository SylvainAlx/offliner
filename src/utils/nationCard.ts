import type { PlanetKind } from "./planetSprite";
import { createRandom, generatePlanetSprite, hashSeed } from "./planetSprite";
import { FLAG_HEIGHT, FLAG_WIDTH, getFlagRuns } from "./flag";

/** The size social networks expect for a shared picture. */
export const CARD_WIDTH = 1200;
export const CARD_HEIGHT = 630;

/** Everything written on the card, already in the player's language. */
export interface NationCardContent {
  flag: string;
  name: string;
  regime: string;
  motto: string;
  /** Capital, head of state…: a label and its value, six at most. */
  facts: Array<{ label: string; value: string }>;
  /** The game and its address. */
  footer: string;
  planetSeed: string;
  planetKind: PlanetKind;
}

const FONT = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
const MARGIN = 60;
const FLAG_SCALE = 18;
const FLAG_Y = 70;
const TEXT_X = MARGIN + FLAG_WIDTH * FLAG_SCALE + 50;
const TEXT_WIDTH = CARD_WIDTH - MARGIN - TEXT_X;

type Measure = (text: string) => number;

/** Cuts a text too wide for its line: "Un nom vraim…". */
export function fitText(text: string, maxWidth: number, measure: Measure): string {
  if (measure(text) <= maxWidth) return text;
  const characters = [...text];
  while (characters.length > 0 && measure(`${characters.join("").trimEnd()}…`) > maxWidth) {
    characters.pop();
  }
  return `${characters.join("").trimEnd()}…`;
}

/** Breaks a text into lines at its spaces; the last line allowed is cut. */
export function wrapText(
  text: string,
  maxWidth: number,
  maxLines: number,
  measure: Measure,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  while (words.length > 0) {
    if (lines.length === maxLines - 1) {
      lines.push(fitText(words.join(" "), maxWidth, measure));
      break;
    }
    let line = words.shift()!;
    while (words.length > 0 && measure(`${line} ${words[0]}`) <= maxWidth) {
      line += ` ${words.shift()}`;
    }
    lines.push(fitText(line, maxWidth, measure));
  }
  return lines;
}

/** The nation's calling card as a PNG picture, made on the device. */
export function renderNationCard(content: NationCardContent): Promise<Blob> {
  const canvas = document.createElement("canvas");
  canvas.width = CARD_WIDTH;
  canvas.height = CARD_HEIGHT;
  const context = canvas.getContext("2d");
  if (!context) return Promise.reject(new Error("Canvas not available"));
  const measure: Measure = (text) => context.measureText(text).width;

  const sky = context.createLinearGradient(0, 0, CARD_WIDTH, CARD_HEIGHT);
  sky.addColorStop(0, "#1a1033");
  sky.addColorStop(1, "#070b16");
  context.fillStyle = sky;
  context.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT);
  const random = createRandom(hashSeed(`${content.planetSeed}:card`));
  for (let star = 0; star < 90; star += 1) {
    context.fillStyle = `rgba(255,255,255,${0.15 + random() * 0.4})`;
    context.fillRect(Math.floor(random() * CARD_WIDTH), Math.floor(random() * CARD_HEIGHT), 3, 3);
  }

  // The capital's planet, behind the texts, partly out of the card.
  const planet = generatePlanetSprite(content.planetSeed, content.planetKind);
  const pixel = Math.round(420 / planet.size);
  context.globalAlpha = 0.3;
  for (const run of planet.runs) {
    context.fillStyle = run.color;
    context.fillRect(900 + run.x * pixel, -130 + run.y * pixel, run.width * pixel, pixel);
  }
  context.globalAlpha = 1;

  context.fillStyle = "#ffffff";
  context.fillRect(
    MARGIN - 5,
    FLAG_Y - 5,
    FLAG_WIDTH * FLAG_SCALE + 10,
    FLAG_HEIGHT * FLAG_SCALE + 10,
  );
  for (const run of getFlagRuns(content.flag)) {
    context.fillStyle = run.color;
    context.fillRect(
      MARGIN + run.x * FLAG_SCALE,
      FLAG_Y + run.y * FLAG_SCALE,
      run.width * FLAG_SCALE,
      FLAG_SCALE,
    );
  }

  context.textBaseline = "alphabetic";
  let y = FLAG_Y + 26;
  context.fillStyle = "#c9a7ff";
  context.font = `700 28px ${FONT}`;
  context.fillText(fitText(content.regime, TEXT_WIDTH, measure), TEXT_X, y);
  // A long name goes smaller before it goes on two lines.
  let size = 68;
  const setNameFont = () => {
    context.font = `800 ${size}px ${FONT}`;
  };
  setNameFont();
  while (size > 46 && measure(content.name) > TEXT_WIDTH) {
    size -= 2;
    setNameFont();
  }
  context.fillStyle = "#ffffff";
  y += 12;
  for (const line of wrapText(content.name, TEXT_WIDTH, 2, measure)) {
    y += size * 1.1;
    context.fillText(line, TEXT_X, y);
  }
  if (content.motto) {
    context.font = `italic 400 30px ${FONT}`;
    context.fillStyle = "#cbd5e1";
    y += 14;
    for (const line of wrapText(content.motto, TEXT_WIDTH, 3, measure)) {
      y += 38;
      context.fillText(line, TEXT_X, y);
    }
  }

  const columnWidth = (CARD_WIDTH - 2 * MARGIN) / 3;
  content.facts.forEach(({ label, value }, index) => {
    const x = MARGIN + (index % 3) * columnWidth;
    const top = 415 + Math.floor(index / 3) * 78;
    context.fillStyle = "#94a3b8";
    context.font = `600 20px ${FONT}`;
    context.fillText(fitText(label, columnWidth - 24, measure), x, top);
    context.fillStyle = "#ffffff";
    context.font = `700 30px ${FONT}`;
    context.fillText(fitText(value, columnWidth - 24, measure), x, top + 34);
  });

  context.fillStyle = "#7c3aed";
  context.fillRect(0, CARD_HEIGHT - 58, CARD_WIDTH, 58);
  context.fillStyle = "#ffffff";
  context.font = `700 24px ${FONT}`;
  context.fillText(fitText(content.footer, CARD_WIDTH - 2 * MARGIN, measure), MARGIN, CARD_HEIGHT - 21);

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("PNG failed"))), "image/png"),
  );
}
