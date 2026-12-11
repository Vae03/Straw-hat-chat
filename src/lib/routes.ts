// Routen einzelner Figuren/Schiffe und Gebiete der Kaiser für die Seekarte.
// Nur Fakten aus der Handlung (Orte, Namen, Kopfgelder) – keine Bilder oder Texte aus Anime/Manga.
// Zeitpunkte [Folge, Kapitel] sind bewusst eher spät gewählt: lieber etwas später zeigen als zu früh spoilern.

import type { Medium } from "@/lib/arcs";
import type { Lang } from "@/lib/i18n";
import { firstStart, islandById } from "@/lib/islands";

/** [Anime-Folge, Manga-Kapitel] */
export type When = [number, number];

/** Orte, die nicht auf der Strohhut-Route liegen (Koordinaten in der Karten-viewBox). */
export type Place = { id: string; name: string; x: number; y: number; at: When };

export const PLACES: Place[] = [
  { id: "kuraigana", name: "Kuraigana", x: 540, y: 402, at: [421, 524] },
  { id: "weatheria", name: "Weatheria", x: 565, y: 300, at: [418, 523] },
  { id: "boin", name: "Boin Archipelago", x: 290, y: 505, at: [420, 524] },
  { id: "momoiro", name: "Momoiro Island", x: 622, y: 398, at: [419, 523] },
  { id: "torino", name: "Torino Kingdom", x: 400, y: 640, at: [419, 524] },
  { id: "tequila", name: "Tequila Wolf", x: 275, y: 130, at: [420, 524] },
  { id: "karakuri", name: "Karakuri Island", x: 742, y: 418, at: [421, 524] },
  { id: "namakura", name: "Namakura Island", x: 160, y: 497, at: [421, 524] },
  { id: "banaro", name: "Banaro Island", x: 450, y: 503, at: [325, 440] },
  { id: "mobydick", name: "Moby Dick", x: 1110, y: 398, at: [316, 432] },
  { id: "hachinosu", name: "Hachinosu", x: 1080, y: 505, at: [917, 925] },
  { id: "karaibari", name: "Karai Bari", x: 1495, y: 400, at: [752, 803] },
];

export const placeById = (id: string) => PLACES.find((p) => p.id === id);

/** Koordinaten + Zeitpunkt der ersten Sichtung für Insel oder Ort. */
export function spot(id: string): { x: number; y: number; at: When } | null {
  const isl = islandById(id);
  if (isl) return { x: isl.x, y: isl.y, at: [firstStart(isl, "anime"), firstStart(isl, "manga")] };
  const p = placeById(id);
  return p ? { x: p.x, y: p.y, at: p.at } : null;
}

type Text = Partial<Record<Lang, string>> & { en: string };
const tx = (t: Text, lang: Lang) => t[lang] ?? t.en;

/** Stopp: Ort-ID (Zeitpunkt = erste Sichtung des Orts) oder [Ort-ID, Folge, Kapitel]. */
type StopDef = string | [string, number, number];

export type Bounty = { amount: number; at: When };

export type Route = {
  id: string;
  group: "crew" | "ship" | "other";
  color: string;
  name: Text;
  epithet?: Text;
  bounties?: Bounty[];
  stops: StopDef[];
};

// Gemeinsame Etappen der Strohhutbande.
const GRAND_LINE = ["reverse", "whiskey", "littlegarden", "drum", "alabasta", "jaya", "skypiea", "jaya", "lrll", "water7", "enies", "water7", "thriller", "sabaody"];
const BACK: StopDef = ["sabaody", 517, 598];
const NEW_WORLD = ["fishman", "punkhazard", "dressrosa", "zou"];
const after = (from: string) => GRAND_LINE.slice(GRAND_LINE.indexOf(from));

// Kopfgeld-Zeitpunkte (Ende des Arcs, in dem sie bekannt werden).
const POST_ALABASTA: When = [152, 236];
const POST_ENIES: When = [325, 441];
const POST_DRESSROSA: When = [751, 802];
const POST_WCI: When = [889, 908];
const POST_WANO: When = [1086, 1058];

export const ROUTES: Route[] = [
  {
    id: "luffy", group: "crew", color: "#fbbf24",
    name: { de: "Monkey D. Ruffy", en: "Monkey D. Luffy" },
    epithet: { de: "Strohhut", en: "Straw Hat" },
    bounties: [
      { amount: 30e6, at: [53, 100] }, { amount: 100e6, at: POST_ALABASTA }, { amount: 300e6, at: POST_ENIES },
      { amount: 400e6, at: [522, 602] }, { amount: 500e6, at: POST_DRESSROSA }, { amount: 1.5e9, at: POST_WCI },
      { amount: 3e9, at: POST_WANO },
    ],
    stops: [], // = Hauptroute (ROUTE in islands.ts)
  },
  {
    id: "zoro", group: "crew", color: "#22c55e",
    name: { de: "Lorenor Zorro", en: "Roronoa Zoro" },
    epithet: { de: "Piratenjäger", en: "Pirate Hunter" },
    bounties: [{ amount: 60e6, at: POST_ALABASTA }, { amount: 120e6, at: POST_ENIES }, { amount: 320e6, at: POST_DRESSROSA }, { amount: 1.111e9, at: POST_WANO }],
    stops: [["shells", 2, 3], "orange", "syrup", "baratie", "arlong", "loguetown", ...GRAND_LINE, "kuraigana", BACK, ...NEW_WORLD, "wano", "egghead", "elbaf"],
  },
  {
    id: "nami", group: "crew", color: "#f97316",
    name: { en: "Nami" },
    epithet: { de: "Diebeskatze", en: "Cat Burglar" },
    bounties: [{ amount: 16e6, at: POST_ENIES }, { amount: 66e6, at: POST_DRESSROSA }, { amount: 366e6, at: POST_WANO }],
    stops: [["orange", 4, 8], "syrup", "baratie", "arlong", "loguetown", ...GRAND_LINE, "weatheria", BACK, ...NEW_WORLD, "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "usopp", group: "crew", color: "#a3e635",
    name: { de: "Lysop", en: "Usopp" },
    bounties: [{ amount: 30e6, at: POST_ENIES }, { amount: 200e6, at: POST_DRESSROSA }, { amount: 500e6, at: POST_WANO }],
    stops: [["syrup", 9, 22], "baratie", "arlong", "loguetown", ...GRAND_LINE, "boin", BACK, ...NEW_WORLD, "wano", "egghead", "elbaf"],
  },
  {
    id: "sanji", group: "crew", color: "#facc15",
    name: { en: "Sanji" },
    epithet: { de: "Schwarzfuß", en: "Black Leg" },
    bounties: [{ amount: 77e6, at: POST_ENIES }, { amount: 177e6, at: POST_DRESSROSA }, { amount: 330e6, at: POST_WCI }, { amount: 1.032e9, at: POST_WANO }],
    stops: [["baratie", 19, 42], "arlong", "loguetown", ...GRAND_LINE, "momoiro", BACK, ...NEW_WORLD, "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "chopper", group: "crew", color: "#f9a8d4",
    name: { en: "Tony Tony Chopper" },
    bounties: [{ amount: 50, at: POST_ENIES }, { amount: 100, at: POST_DRESSROSA }, { amount: 1000, at: POST_WANO }],
    stops: [["drum", 81, 134], ...after("alabasta"), "torino", BACK, ...NEW_WORLD, "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "robin", group: "crew", color: "#a78bfa",
    name: { en: "Nico Robin" },
    epithet: { de: "Teufelskind", en: "Devil Child" },
    bounties: [{ amount: 80e6, at: POST_ENIES }, { amount: 130e6, at: POST_DRESSROSA }, { amount: 930e6, at: POST_WANO }],
    stops: [["alabasta", 130, 217], ...after("jaya"), "tequila", BACK, ...NEW_WORLD, "wano", "egghead", "elbaf"],
  },
  {
    id: "franky", group: "crew", color: "#38bdf8",
    name: { en: "Franky" },
    epithet: { de: "Cyborg", en: "Cyborg" },
    bounties: [{ amount: 44e6, at: POST_ENIES }, { amount: 94e6, at: POST_DRESSROSA }, { amount: 394e6, at: POST_WANO }],
    stops: [["water7", 233, 329], "enies", "water7", "thriller", "sabaody", "karakuri", BACK, ...NEW_WORLD, "wano", "egghead", "elbaf"],
  },
  {
    id: "brook", group: "crew", color: "#e2e8f0",
    name: { en: "Brook" },
    epithet: { de: "Soul King", en: "Soul King" },
    bounties: [{ amount: 33e6, at: [384, 489] }, { amount: 83e6, at: POST_DRESSROSA }, { amount: 383e6, at: POST_WANO }],
    stops: [["thriller", 337, 442], "sabaody", "namakura", BACK, ...NEW_WORLD, "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "jinbe", group: "crew", color: "#2563eb",
    name: { de: "Jinbei", en: "Jinbe" },
    epithet: { de: "Ritter der Meere", en: "Knight of the Sea" },
    bounties: [{ amount: 438e6, at: [578, 653] }, { amount: 1.1e9, at: POST_WANO }],
    stops: [["impeldown", 430, 528], "marineford", "amazonlily", "fishman", "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "merry", group: "ship", color: "#fde68a",
    name: { de: "Flying Lamb", en: "Going Merry" },
    stops: [["syrup", 17, 41], "baratie", "arlong", "loguetown", ...GRAND_LINE.slice(0, GRAND_LINE.indexOf("enies") + 1)],
  },
  {
    id: "sunny", group: "ship", color: "#fb923c",
    name: { en: "Thousand Sunny" },
    stops: [["water7", 321, 437], "thriller", "sabaody", ...NEW_WORLD, "wholecake", "wano", "egghead", "elbaf"],
  },
  {
    id: "shanks", group: "other", color: "#ef4444",
    name: { en: "Shanks" },
    epithet: { de: "Rothaar", en: "Red-Haired" },
    bounties: [{ amount: 4.0489e9, at: [960, 958] }],
    stops: [["dawn", 4, 1], "mobydick", ["marineford", 489, 579], ["marygeoise", 885, 907]],
  },
  {
    id: "whitebeard", group: "other", color: "#f8fafc",
    name: { en: "Edward Newgate" },
    epithet: { en: "Whitebeard" },
    bounties: [{ amount: 5.046e9, at: [960, 958] }],
    stops: ["mobydick", ["marineford", 459, 550]],
  },
  {
    id: "ace", group: "other", color: "#f43f5e",
    name: { de: "Puma D. Ace", en: "Portgas D. Ace" },
    epithet: { de: "Feuerfaust", en: "Fire Fist" },
    stops: [["drum", 91, 154], ["alabasta", 92, 156], "banaro", ["impeldown", 430, 529], ["marineford", 459, 550]],
  },
  {
    id: "buggy", group: "other", color: "#60a5fa",
    name: { en: "Buggy" },
    epithet: { de: "Der Clown", en: "the Clown" },
    bounties: [{ amount: 3.189e9, at: POST_WANO }],
    stops: [["orange", 4, 8], ["loguetown", 47, 97], ["impeldown", 430, 530], ["marineford", 460, 552], "karaibari"],
  },
];

export const routeName = (r: Route, lang: Lang) => tx(r.name, lang);
export const routeEpithet = (r: Route, lang: Lang) => (r.epithet ? tx(r.epithet, lang) : null);

const reached = (at: When, medium: Medium, limit: number | null) =>
  limit === null || at[medium === "anime" ? 0 : 1] <= limit;

/**
 * Sichtbare Stopps einer Route bis zum Stand.
 * Rückkehr zu einem schon besuchten Ort zählt erst, wenn der nächste Stopp erreicht ist.
 */
export function routeStops(r: Route, medium: Medium, limit: number | null) {
  const pts: { id: string; x: number; y: number }[] = [];
  let last: When = [0, 0];
  const seen = new Set<string>();
  const times = r.stops.map((s) => {
    const [id, a, m] = typeof s === "string" ? [s] : s;
    const sp = spot(id)!;
    return { id, sp, at: (a !== undefined ? [a, m!] : sp.at) as When };
  });
  for (let i = 0; i < times.length; i++) {
    const { id, sp } = times[i];
    let at = times[i].at;
    if (seen.has(id) && typeof r.stops[i] === "string") at = times[i + 1]?.at ?? last;
    // Nie zeitlich rückwärts (z. B. später dazugestoßene Figur).
    at = [Math.max(at[0], last[0]), Math.max(at[1], last[1])];
    if (!reached(at, medium, limit)) break;
    seen.add(id);
    last = at;
    pts.push({ id, x: sp.x, y: sp.y });
  }
  return pts;
}

/** Aktuelles Kopfgeld bis zum Stand (oder null). */
export function currentBounty(r: Route, medium: Medium, limit: number | null) {
  const b = (r.bounties ?? []).filter((x) => reached(x.at, medium, limit));
  return b.length ? b[b.length - 1].amount : null;
}

/** Ist die Figur/das Schiff bis zum Stand schon aufgetaucht? */
export function routeKnown(r: Route, medium: Medium, limit: number | null, mainRouteLen: number) {
  return r.id === "luffy" ? mainRouteLen > 0 : routeStops(r, medium, limit).length > 0;
}

// ---- Kaiser-Gebiete ----

export type Area = { at: string; dx?: number; dy?: number; r: number; from: When; until?: When };

export type Territory = { id: string; color: string; name: Text; areas: Area[] };

export const TERRITORIES: Territory[] = [
  {
    id: "whitebeard", color: "#e2e8f0", name: { en: "Whitebeard" },
    areas: [{ at: "mobydick", r: 70, from: [316, 432], until: [489, 580] }],
  },
  {
    id: "kaido", color: "#8b5cf6", name: { en: "Kaido" },
    areas: [{ at: "wano", r: 58, from: [782, 824], until: [1085, 1057] }],
  },
  {
    id: "bigmom", color: "#ec4899", name: { en: "Big Mom" },
    areas: [
      { at: "fishman", r: 40, from: [540, 620], until: [1085, 1057] },
      { at: "wholecake", r: 62, from: [783, 825], until: [1085, 1057] },
    ],
  },
  {
    id: "shanks", color: "#ef4444", name: { en: "Shanks" },
    areas: [{ at: "karaibari", dx: 20, dy: 80, r: 62, from: [151, 234] }],
  },
  {
    id: "blackbeard", color: "#475569", name: { en: "Blackbeard" },
    areas: [
      { at: "mobydick", r: 70, from: [578, 653] },
      { at: "hachinosu", r: 40, from: [917, 925] },
    ],
  },
  {
    id: "luffy", color: "#fbbf24", name: { de: "Ruffy", en: "Luffy" },
    areas: [
      { at: "wano", r: 58, from: POST_WANO },
      { at: "fishman", r: 40, from: POST_WANO },
    ],
  },
  {
    id: "buggy", color: "#60a5fa", name: { en: "Buggy" },
    areas: [{ at: "karaibari", r: 42, from: POST_WANO }],
  },
];

export const territoryName = (t: Territory, lang: Lang) => tx(t.name, lang);

/** Gebiete, die beim Stand bekannt und noch gültig sind. */
export function territoryAreas(t: Territory, medium: Medium, limit: number | null) {
  const k = medium === "anime" ? 0 : 1;
  return t.areas
    .filter((a) => {
      if (!reached(a.from, medium, limit)) return false;
      if (!a.until) return true;
      // „Ganze Welt“ zeigt den heutigen Stand → abgelöste Gebiete ausblenden.
      return limit !== null && limit <= a.until[k];
    })
    .map((a) => {
      const sp = spot(a.at)!;
      return { x: sp.x + (a.dx ?? 0), y: sp.y + (a.dy ?? 0), r: a.r };
    });
}
