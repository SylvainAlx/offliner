export type PlanetView = "surface" | "list";

const STORAGE_KEY = "offliner:planet-view";

/** The view last chosen on this device; the surface by default. */
export function loadPlanetView(): PlanetView {
  try {
    return localStorage.getItem(STORAGE_KEY) === "list" ? "list" : "surface";
  } catch {
    return "surface";
  }
}

export function savePlanetView(view: PlanetView): void {
  try {
    localStorage.setItem(STORAGE_KEY, view);
  } catch {
    // Storage unavailable: the choice lasts for this visit.
  }
}
