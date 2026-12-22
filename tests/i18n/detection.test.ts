import { afterEach, describe, expect, it, vi } from "vitest";

/** Starts the game's translations on a device speaking `languages`. */
async function launch(languages: string[], storage: Map<string, string>) {
  vi.resetModules();
  const localStorage = {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => void storage.set(key, value),
    removeItem: (key: string) => void storage.delete(key),
  };
  vi.stubGlobal("window", { localStorage });
  vi.stubGlobal("localStorage", localStorage);
  vi.stubGlobal("navigator", { languages, language: languages[0] });
  return import("../../src/i18n");
}

describe("language at launch", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("follows the device as long as the player has not chosen", async () => {
    const storage = new Map<string, string>();
    expect((await launch(["fr-CA"], storage)).getLanguage()).toBe("fr");
    expect((await launch(["de-DE"], storage)).getLanguage()).toBe("en");
    expect((await launch(["en-US"], storage)).getLanguage()).toBe("en");
    expect(storage.size).toBe(0);
  });

  it("stores the player's choice, and only that", async () => {
    const storage = new Map<string, string>();
    const first = await launch(["en-US"], storage);
    await first.setLanguage("fr");
    expect([...storage]).toEqual([[first.LANGUAGE_STORAGE_KEY, "fr"]]);
  });
});
