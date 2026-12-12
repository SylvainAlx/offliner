import { describe, expect, it } from "vitest";
import { User } from "../../src/models/user";
import { generateGalaxy } from "../../src/models/starSystem";

const T0 = 1_800_000_000_000;

function newUser(): User {
  return new User("Joueur", T0);
}

describe("star names", () => {
  it("rename the star of the player's system, and the planets nobody lives on follow", () => {
    const user = newUser();
    const before = user.system;
    expect(user.renameStar("home", "  Aurore  ")).toBe(true);

    const after = user.system;
    expect(after.star.name).toBe("Aurore");
    for (const planet of after.planets) {
      if (planet.isHome) {
        // The player's planet keeps its own name.
        expect(planet.name).toBe(before.planets.find((item) => item.isHome)!.name);
      } else {
        expect(planet.name).toMatch(/^Aurore (I|II|III|IV|V|VI)$/);
      }
    }
    // Nothing else of the map moves.
    expect(after.planets.map((planet) => planet.seed)).toEqual(
      before.planets.map((planet) => planet.seed),
    );
  });

  it("refuse an empty name, an unknown system and a system not reached yet", () => {
    const user = newUser();
    const original = user.system.star.name;
    expect(user.renameStar("home", "   ")).toBe(false);
    expect(user.renameStar("nowhere", "Aurore")).toBe(false);
    expect(user.isSystemOpen(user.galaxy.systems[1])).toBe(false);
    expect(user.renameStar("n1", "Aurore")).toBe(false);
    expect(user.system.star.name).toBe(original);
    expect(user.starNames).toEqual({});
  });

  it("open a neighbor system once a spaceport reaches it", () => {
    const user = newUser();
    user.homeColony.planet.levels.spaceport = 7;
    const neighbor = user.galaxy.systems[1];
    expect(user.isSystemOpen(neighbor)).toBe(true);
    expect(user.renameStar(neighbor.id, "Lointaine")).toBe(true);
    expect(user.galaxy.systems[1].star.name).toBe("Lointaine");
    expect(user.galaxy.systems[1].planets[0].name).toBe("Lointaine I");
    // The home system is untouched.
    expect(user.system.star.name).toBe(
      generateGalaxy(user.homeColony.planet).systems[0].star.name,
    );
  });

  it("are kept in the save, and an older save has none", () => {
    const user = newUser();
    user.renameStar("home", "Aurore");

    const restored = newUser();
    restored.loadFromSnapshot(JSON.parse(JSON.stringify(user)));
    expect(restored.starNames).toEqual({ home: "Aurore" });
    expect(restored.system.star.name).toBe("Aurore");

    const older = JSON.parse(JSON.stringify(user));
    delete older.starNames;
    const fromOlder = newUser();
    fromOlder.loadFromSnapshot(older);
    expect(fromOlder.starNames).toEqual({});
  });

  it("read back only well-formed names from a save", () => {
    const user = newUser();
    const snapshot = JSON.parse(JSON.stringify(user));
    snapshot.starNames = { home: "Aurore", n1: 42, "../evil": "X", n2: "   ", n3: "<b>Ok</b>" };
    const restored = newUser();
    restored.loadFromSnapshot(snapshot);
    expect(Object.keys(restored.starNames).sort()).toEqual(["home", "n3"]);
    expect(restored.starNames.home).toBe("Aurore");

    snapshot.starNames = "Aurore";
    const again = newUser();
    again.loadFromSnapshot(snapshot);
    expect(again.starNames).toEqual({});
  });

  it("are copied by clone, not shared", () => {
    const user = newUser();
    user.renameStar("home", "Aurore");
    const copy = user.clone();
    copy.renameStar("home", "Crépuscule");
    expect(user.system.star.name).toBe("Aurore");
    expect(copy.system.star.name).toBe("Crépuscule");
  });

  it("do not change where colonized planets are named", () => {
    const user = newUser();
    const home = user.homeColony;
    const planetName = home.planet.name;
    user.renameStar("home", "Aurore");
    expect(home.planet.name).toBe(planetName);
    expect(user.getSystemPlanet(home)!.name).toBe(planetName);
  });
});
