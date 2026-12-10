// Lädt die "Short Summary" einzelner Folgen/Kapitel aus dem One Piece Wiki,
// damit die KI im aktuellen Arc nur weiß, was bis zum Stand des Nutzers passiert ist.
import { findArc, type Medium } from "@/lib/arcs";
import { API, HEADERS, cleanWikitext } from "@/lib/wiki";

/** Höchstens so viele Zusammenfassungen pro Anfrage (hält den Prompt klein). */
const MAX_SUMMARIES = 80;
/** Die letzten N Folgen/Kapitel vor dem Stand immer vollständig. */
const ALWAYS_RECENT = 40;
const BATCH = 50; // MediaWiki erlaubt bis zu 50 Titel pro Abfrage

// Einfacher Speicher-Cache: alte Folgen ändern sich nicht.
const cache = new Map<string, string | null>();

function extractShortSummary(wikitext: string): string | null {
  const m = wikitext.match(/==\s*Short Summary\s*==\s*([\s\S]*?)(?:\n==[^=]|$)/i);
  if (!m) return null;
  const text = cleanWikitext(m[1]).replace(/\s+/g, " ").trim();
  return text || null;
}

export async function fetchSummaries(titles: string[]): Promise<Map<string, string | null>> {
  const missing = titles.filter((t) => !cache.has(t));
  for (let i = 0; i < missing.length; i += BATCH) {
    const chunk = missing.slice(i, i + BATCH);
    const params = new URLSearchParams({
      action: "query",
      prop: "revisions",
      rvprop: "content",
      rvslots: "main",
      titles: chunk.join("|"),
      format: "json",
      formatversion: "2",
    });
    try {
      const res = await fetch(`${API}?${params}`, { headers: HEADERS });
      if (!res.ok) continue;
      const data = await res.json();
      for (const page of data?.query?.pages ?? []) {
        const content: string | undefined = page?.revisions?.[0]?.slots?.main?.content;
        cache.set(page.title, content ? extractShortSummary(content) : null);
      }
    } catch {
      // Wiki nicht erreichbar → ohne Zusammenfassungen weitermachen.
    }
  }
  return new Map(titles.map((t) => [t, cache.get(t) ?? null]));
}

/** Welche Nummern des aktuellen Arcs geladen werden (lange Arcs werden ausgedünnt). */
function pickNumbers(start: number, progress: number): number[] {
  const all: number[] = [];
  for (let n = start; n <= progress; n++) all.push(n);
  if (all.length <= MAX_SUMMARIES) return all;

  const recent = all.slice(-ALWAYS_RECENT);
  const older = all.slice(0, -ALWAYS_RECENT);
  const slots = MAX_SUMMARIES - ALWAYS_RECENT;
  const step = older.length / slots;
  const sampled = Array.from({ length: slots }, (_, i) => older[Math.floor(i * step)]);
  return [...new Set(sampled), ...recent];
}

export type ArcContext = {
  arcName: string;
  arcStart: number;
  thinned: boolean;
  summaries: { n: number; text: string }[];
};

export async function currentArcContext(
  medium: Medium,
  progress: number,
): Promise<ArcContext | null> {
  const arc = findArc(medium, progress);
  const range = arc?.[medium];
  if (!arc || !range) return null;

  const prefix = medium === "anime" ? "Episode" : "Chapter";
  const numbers = pickNumbers(range[0], progress);
  const titles = numbers.map((n) => `${prefix} ${n}`);
  const found = await fetchSummaries(titles);

  const summaries = numbers
    .map((n) => ({ n, text: found.get(`${prefix} ${n}`) ?? "" }))
    .filter((s) => s.text);

  return {
    arcName: arc.name,
    arcStart: range[0],
    thinned: numbers.length < progress - range[0] + 1,
    summaries,
  };
}
