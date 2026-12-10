// Inseln und Route der Strohhutbande für die (schematische, selbst gezeichnete) Weltkarte.
// Koordinaten beziehen sich auf die SVG-viewBox 0 0 1600 900.
// Folgen-/Kapitelbereiche entsprechen den Arcs aus arcs.ts (Näherungen).

import type { Medium } from "@/lib/arcs";

export type Range = [number, number | null];

export type Visit = {
  arc: string;
  anime: Range;
  manga: Range;
};

export type Island = {
  id: string;
  name: string;
  /** Englischer Name im One Piece Wiki (für Kontext). */
  wiki: string;
  sea: "East Blue" | "Paradise" | "Calm Belt" | "Red Line" | "Neue Welt" | "Himmel";
  x: number;
  y: number;
  visits: Visit[];
  /** Liegt nicht auf der Route der Strohhüte (z. B. Reverie). */
  offRoute?: boolean;
};

export const ISLANDS: Island[] = [
  { id: "dawn", name: "Dawn Island (Windmühlendorf)", wiki: "Dawn Island", sea: "East Blue", x: 740, y: 120,
    visits: [{ arc: "Romance Dawn", anime: [1, 3], manga: [1, 7] }] },
  { id: "shells", name: "Shells Town", wiki: "Shells Town", sea: "East Blue", x: 655, y: 175,
    visits: [{ arc: "Romance Dawn", anime: [2, 3], manga: [3, 7] }] },
  { id: "orange", name: "Orange Town", wiki: "Orange Town", sea: "East Blue", x: 570, y: 110,
    visits: [{ arc: "Orange Town", anime: [4, 8], manga: [8, 21] }] },
  { id: "syrup", name: "Syrup Village", wiki: "Syrup Village", sea: "East Blue", x: 500, y: 190,
    visits: [{ arc: "Syrup Village", anime: [9, 18], manga: [22, 41] }] },
  { id: "baratie", name: "Baratie", wiki: "Baratie", sea: "East Blue", x: 420, y: 140,
    visits: [{ arc: "Baratie", anime: [19, 30], manga: [42, 68] }] },
  { id: "arlong", name: "Kokos / Arlong Park", wiki: "Arlong Park", sea: "East Blue", x: 350, y: 225,
    visits: [{ arc: "Arlong Park", anime: [31, 44], manga: [69, 95] }] },
  { id: "loguetown", name: "Loguetown", wiki: "Loguetown", sea: "East Blue", x: 220, y: 285,
    visits: [{ arc: "Loguetown", anime: [45, 53], manga: [96, 100] }] },
  { id: "reverse", name: "Reverse Mountain", wiki: "Reverse Mountain", sea: "Red Line", x: 100, y: 450,
    visits: [{ arc: "Reverse Mountain", anime: [62, 63], manga: [101, 105] }] },
  { id: "whiskey", name: "Whiskey Peak", wiki: "Whisky Peak", sea: "Paradise", x: 170, y: 425,
    visits: [{ arc: "Whiskey Peak", anime: [64, 67], manga: [106, 114] }] },
  { id: "littlegarden", name: "Little Garden", wiki: "Little Garden", sea: "Paradise", x: 225, y: 480,
    visits: [{ arc: "Little Garden", anime: [68, 77], manga: [115, 129] }] },
  { id: "drum", name: "Drum Island", wiki: "Drum Island", sea: "Paradise", x: 285, y: 418,
    visits: [{ arc: "Drum Island", anime: [78, 91], manga: [130, 154] }] },
  { id: "alabasta", name: "Alabasta", wiki: "Arabasta Kingdom", sea: "Paradise", x: 355, y: 475,
    visits: [{ arc: "Alabasta", anime: [92, 130], manga: [155, 217] }] },
  { id: "jaya", name: "Jaya", wiki: "Jaya", sea: "Paradise", x: 430, y: 440,
    visits: [{ arc: "Jaya", anime: [144, 152], manga: [218, 236] }] },
  { id: "skypiea", name: "Skypiea", wiki: "Skypiea", sea: "Himmel", x: 470, y: 330,
    visits: [{ arc: "Skypiea", anime: [153, 195], manga: [237, 302] }] },
  { id: "lrll", name: "Long Ring Long Land", wiki: "Long Ring Long Land", sea: "Paradise", x: 505, y: 485,
    visits: [{ arc: "Long Ring Long Land", anime: [207, 219], manga: [303, 321] }] },
  { id: "water7", name: "Water 7", wiki: "Water 7", sea: "Paradise", x: 570, y: 440,
    visits: [
      { arc: "Water 7", anime: [229, 263], manga: [322, 374] },
      { arc: "Post-Enies Lobby", anime: [313, 325], manga: [431, 441] },
    ] },
  { id: "enies", name: "Enies Lobby", wiki: "Enies Lobby", sea: "Paradise", x: 615, y: 490,
    visits: [{ arc: "Enies Lobby", anime: [264, 312], manga: [375, 430] }] },
  { id: "thriller", name: "Thriller Bark", wiki: "Thriller Bark", sea: "Paradise", x: 675, y: 430,
    visits: [{ arc: "Thriller Bark", anime: [337, 384], manga: [442, 489] }] },
  { id: "sabaody", name: "Sabaody Archipel", wiki: "Sabaody Archipelago", sea: "Paradise", x: 790, y: 455,
    visits: [
      { arc: "Sabaody Archipelago", anime: [385, 407], manga: [490, 513] },
      { arc: "Return to Sabaody", anime: [517, 522], manga: [598, 602] },
    ] },
  { id: "amazonlily", name: "Amazon Lily", wiki: "Amazon Lily", sea: "Calm Belt", x: 720, y: 365,
    visits: [{ arc: "Amazon Lily", anime: [408, 421], manga: [514, 524] }] },
  { id: "impeldown", name: "Impel Down", wiki: "Impel Down", sea: "Calm Belt", x: 690, y: 535,
    visits: [{ arc: "Impel Down", anime: [422, 456], manga: [525, 549] }] },
  { id: "marineford", name: "Marineford", wiki: "Marineford", sea: "Paradise", x: 755, y: 500,
    visits: [{ arc: "Marineford", anime: [457, 489], manga: [550, 580] }] },
  { id: "rusukaina", name: "Rusukaina", wiki: "Rusukaina", sea: "Calm Belt", x: 640, y: 365,
    visits: [{ arc: "Post-War", anime: [490, 516], manga: [581, 597] }] },
  { id: "fishman", name: "Fischmenscheninsel", wiki: "Fish-Man Island", sea: "Red Line", x: 850, y: 470,
    visits: [{ arc: "Fischmenscheninsel", anime: [523, 578], manga: [603, 653] }] },
  { id: "punkhazard", name: "Punk Hazard", wiki: "Punk Hazard", sea: "Neue Welt", x: 925, y: 425,
    visits: [{ arc: "Punk Hazard", anime: [579, 628], manga: [654, 699] }] },
  { id: "dressrosa", name: "Dressrosa", wiki: "Dressrosa", sea: "Neue Welt", x: 995, y: 480,
    visits: [{ arc: "Dressrosa", anime: [629, 750], manga: [700, 801] }] },
  { id: "zou", name: "Zou", wiki: "Zou", sea: "Neue Welt", x: 1065, y: 420,
    visits: [{ arc: "Zou", anime: [751, 782], manga: [802, 824] }] },
  { id: "wholecake", name: "Whole Cake Island", wiki: "Whole Cake Island", sea: "Neue Welt", x: 1150, y: 485,
    visits: [{ arc: "Whole Cake Island", anime: [783, 877], manga: [825, 902] }] },
  { id: "marygeoise", name: "Mary Geoise (Reverie)", wiki: "Mary Geoise", sea: "Red Line", x: 850, y: 380,
    offRoute: true,
    visits: [{ arc: "Reverie (Levely)", anime: [878, 889], manga: [903, 908] }] },
  { id: "wano", name: "Wano", wiki: "Wano Country", sea: "Neue Welt", x: 1235, y: 425,
    visits: [{ arc: "Wano", anime: [890, 1085], manga: [909, 1057] }] },
  { id: "egghead", name: "Egghead", wiki: "Egghead", sea: "Neue Welt", x: 1325, y: 480,
    visits: [{ arc: "Egghead", anime: [1086, 1155], manga: [1058, 1125] }] },
  { id: "elbaf", name: "Elbaf", wiki: "Elbaph", sea: "Neue Welt", x: 1410, y: 425,
    visits: [{ arc: "Elbaf", anime: [1156, null], manga: [1126, null] }] },
];

/** Reihenfolge der Route (Luffys Weg). */
export const ROUTE: string[] = [
  "dawn", "shells", "orange", "syrup", "baratie", "arlong", "loguetown",
  "reverse", "whiskey", "littlegarden", "drum", "alabasta", "jaya", "skypiea", "jaya",
  "lrll", "water7", "enies", "water7", "thriller", "sabaody",
  "amazonlily", "impeldown", "marineford", "amazonlily", "rusukaina", "sabaody",
  "fishman", "punkhazard", "dressrosa", "zou", "wholecake", "wano", "egghead", "elbaf",
];

export const islandById = (id: string) => ISLANDS.find((i) => i.id === id);

/** Erster Folgen-/Kapitelbeginn einer Insel. */
export const firstStart = (island: Island, medium: Medium) =>
  Math.min(...island.visits.map((v) => v[medium][0]));

/** Insel bis zum Stand schon erreicht? (limit = null → ohne Begrenzung) */
export const isReached = (island: Island, medium: Medium, limit: number | null) =>
  limit === null || firstStart(island, medium) <= limit;

/** Ist der Nutzer gerade auf dieser Insel (Stand liegt in einem Besuch)? */
export const isCurrent = (island: Island, medium: Medium, limit: number | null) =>
  limit !== null &&
  island.visits.some((v) => {
    const [s, e] = v[medium];
    return limit >= s && (e === null || limit <= e);
  });

/** Besuche, auf den Stand gekürzt. */
export function clippedVisits(island: Island, medium: Medium, limit: number | null) {
  return island.visits
    .map((v) => {
      const [s, e] = v[medium];
      if (limit !== null && s > limit) return null;
      const end = limit === null ? e : e === null ? limit : Math.min(e, limit);
      return { arc: v.arc, start: s, end };
    })
    .filter((v): v is { arc: string; start: number; end: number | null } => v !== null);
}
