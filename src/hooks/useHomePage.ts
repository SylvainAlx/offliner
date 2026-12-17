import { useState } from "react";
import { generatePlanetName } from "../models/planet";
import { generateInhabitantName } from "../models/notable";
import i18n from "i18next";

export interface HomeScene {
  planetSeed: string;
  planetName: string;
  /** The three inhabitants standing in front, the middle one first. */
  inhabitantIds: string[];
  /** The middle inhabitant's name: they sign the sample radar signal. */
  leaderName: string;
  /** The sample radar signal's message. */
  message: string;
  drawnAt: number;
}

/** Sample messages of the radar signal shown on the home page. */
const SAMPLE_MESSAGES = ["farms", "ship", "population", "night"] as const;

function drawScene(): HomeScene {
  const planetName = generatePlanetName();
  const sample = SAMPLE_MESSAGES[Math.floor(Math.random() * SAMPLE_MESSAGES.length)];
  return {
    planetSeed: crypto.randomUUID(),
    planetName,
    inhabitantIds: Array.from({ length: 3 }, () => crypto.randomUUID()),
    leaderName: generateInhabitantName(),
    message: i18n.t(`home:samples.${sample}`, { planet: planetName }),
    drawnAt: Date.now(),
  };
}

/** A new random planet and its inhabitants on every visit, or on demand. */
export function useHomePage() {
  const [scene, setScene] = useState(drawScene);
  return { scene, drawAnotherScene: () => setScene(drawScene()) };
}
