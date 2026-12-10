// Arc-Grenzen für den Spoilerschutz.
// Anime-Folgen (inkl. Filler) und Manga-Kapitel. Werte sind Näherungen –
// das letzte Arc ist offen (end: null), da es noch läuft.

export type Arc = {
  name: string;
  saga: string;
  anime: [number, number | null] | null; // null = reines Manga-Arc / nicht im Anime
  manga: [number, number | null] | null; // null = Filler-Arc
  filler?: boolean;
};

export const ARCS: Arc[] = [
  { name: "Romance Dawn", saga: "East Blue", anime: [1, 3], manga: [1, 7] },
  { name: "Orange Town", saga: "East Blue", anime: [4, 8], manga: [8, 21] },
  { name: "Syrup Village", saga: "East Blue", anime: [9, 18], manga: [22, 41] },
  { name: "Baratie", saga: "East Blue", anime: [19, 30], manga: [42, 68] },
  { name: "Arlong Park", saga: "East Blue", anime: [31, 44], manga: [69, 95] },
  { name: "Loguetown", saga: "East Blue", anime: [45, 53], manga: [96, 100] },
  { name: "Warship Island (Filler)", saga: "East Blue", anime: [54, 61], manga: null, filler: true },
  { name: "Reverse Mountain", saga: "Alabasta", anime: [62, 63], manga: [101, 105] },
  { name: "Whiskey Peak", saga: "Alabasta", anime: [64, 67], manga: [106, 114] },
  { name: "Little Garden", saga: "Alabasta", anime: [68, 77], manga: [115, 129] },
  { name: "Drum Island", saga: "Alabasta", anime: [78, 91], manga: [130, 154] },
  { name: "Alabasta", saga: "Alabasta", anime: [92, 130], manga: [155, 217] },
  { name: "Post-Alabasta / Goat Island / Ruluka (Filler)", saga: "Alabasta", anime: [131, 143], manga: null, filler: true },
  { name: "Jaya", saga: "Skypiea", anime: [144, 152], manga: [218, 236] },
  { name: "Skypiea", saga: "Skypiea", anime: [153, 195], manga: [237, 302] },
  { name: "G-8 (Filler)", saga: "Skypiea", anime: [196, 206], manga: null, filler: true },
  { name: "Long Ring Long Land", saga: "Water 7", anime: [207, 219], manga: [303, 321] },
  { name: "Ocean's Dream / Foxy's Return (Filler)", saga: "Water 7", anime: [220, 228], manga: null, filler: true },
  { name: "Water 7", saga: "Water 7", anime: [229, 263], manga: [322, 374] },
  { name: "Enies Lobby", saga: "Water 7", anime: [264, 312], manga: [375, 430] },
  { name: "Post-Enies Lobby", saga: "Water 7", anime: [313, 325], manga: [431, 441] },
  { name: "Ice Hunter (Filler)", saga: "Thriller Bark", anime: [326, 336], manga: null, filler: true },
  { name: "Thriller Bark", saga: "Thriller Bark", anime: [337, 384], manga: [442, 489] },
  { name: "Sabaody Archipelago", saga: "Summit War", anime: [385, 407], manga: [490, 513] },
  { name: "Amazon Lily", saga: "Summit War", anime: [408, 421], manga: [514, 524] },
  { name: "Impel Down", saga: "Summit War", anime: [422, 456], manga: [525, 549] },
  { name: "Marineford", saga: "Summit War", anime: [457, 489], manga: [550, 580] },
  { name: "Post-War", saga: "Summit War", anime: [490, 516], manga: [581, 597] },
  { name: "Return to Sabaody", saga: "Fischmenscheninsel", anime: [517, 522], manga: [598, 602] },
  { name: "Fischmenscheninsel", saga: "Fischmenscheninsel", anime: [523, 578], manga: [603, 653] },
  { name: "Punk Hazard", saga: "Dressrosa", anime: [579, 628], manga: [654, 699] },
  { name: "Dressrosa", saga: "Dressrosa", anime: [629, 750], manga: [700, 801] },
  { name: "Zou", saga: "Four Emperors", anime: [751, 782], manga: [802, 824] },
  { name: "Whole Cake Island", saga: "Four Emperors", anime: [783, 877], manga: [825, 902] },
  { name: "Reverie (Levely)", saga: "Four Emperors", anime: [878, 889], manga: [903, 908] },
  { name: "Wano", saga: "Four Emperors", anime: [890, 1085], manga: [909, 1057] },
  { name: "Egghead", saga: "Final Saga", anime: [1086, 1155], manga: [1058, 1125] },
  { name: "Elbaf", saga: "Final Saga", anime: [1156, null], manga: [1126, null] },
];

export type Medium = "anime" | "manga";

export function findArc(medium: Medium, n: number): Arc | undefined {
  // Letztes passendes Arc (bei Überschneidungen gewinnt das spätere).
  let hit: Arc | undefined;
  for (const arc of ARCS) {
    const range = arc[medium];
    if (!range) continue;
    const [start, end] = range;
    if (n >= start && (end === null || n <= end)) hit = arc;
  }
  return hit;
}

/** Liste aller Arcs, die bis zum Stand des Nutzers schon (ganz oder teilweise) dran waren. */
export function arcsSoFar(medium: Medium, n: number): Arc[] {
  return ARCS.filter((arc) => {
    const range = arc[medium];
    return range !== null && range[0] <= n;
  });
}
