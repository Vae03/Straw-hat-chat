// Kostenloser Zugriff auf das One Piece Wiki (Fandom, MediaWiki-API, kein Key nötig).
export const API = "https://onepiece.fandom.com/api.php";
export const HEADERS = { "User-Agent": "one-piece-chat/0.1 (private Fan-Projekt)" };

export const wikiUrl = (title: string) =>
  `https://onepiece.fandom.com/wiki/${encodeURIComponent(title.replace(/ /g, "_"))}`;

export async function searchWiki(query: string) {
  const params = new URLSearchParams({
    action: "query",
    list: "search",
    srsearch: query,
    srlimit: "6",
    format: "json",
  });
  const res = await fetch(`${API}?${params}`, { headers: HEADERS });
  if (!res.ok) return { error: `Wiki-Suche fehlgeschlagen (${res.status})` };
  const data = await res.json();
  const seen = new Set<string>();
  const results = (data?.query?.search ?? [])
    .map((r: { title: string; timestamp: string }) => r)
    .filter((r: { title: string }) => !seen.has(r.title) && seen.add(r.title))
    .map((r: { title: string; timestamp: string }) => ({
      title: r.title,
      url: wikiUrl(r.title),
      lastEdited: r.timestamp,
    }));
  return { results };
}

/** Höchste Nummern der Wiki-Seiten "Chapter N" und "Episode N". */
export async function latestReleases() {
  async function highest(prefix: "Chapter" | "Episode") {
    const params = new URLSearchParams({
      action: "query",
      list: "allpages",
      apprefix: `${prefix} 1`,
      aplimit: "500",
      format: "json",
    });
    const res = await fetch(`${API}?${params}`, { headers: HEADERS });
    if (!res.ok) return [];
    const data = await res.json();
    const nums: number[] = (data?.query?.allpages ?? [])
      .map((p: { title: string }) => p.title.match(new RegExp(`^${prefix} (\\d+)$`))?.[1])
      .filter(Boolean)
      .map(Number);
    return nums.sort((a, b) => b - a).slice(0, 2).map((n) => `${prefix} ${n}`);
  }
  const [chapters, episodes] = await Promise.all([highest("Chapter"), highest("Episode")]);
  return {
    hinweis:
      "Die höchste Seite kann ein noch nicht erschienenes Kapitel/eine angekündigte Folge sein – Erscheinungsdatum auf der Seite prüfen.",
    neuesteKapitelSeiten: chapters,
    neuesteFolgenSeiten: episodes,
  };
}

/** Wikitext grob in lesbaren Text umwandeln und kürzen. */
export function cleanWikitext(text: string) {
  return text
    .replace(/<ref[^>]*\/>/g, "")
    .replace(/<ref[^>]*>[\s\S]*?<\/ref>/g, "")
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/\[\[(?:File|Datei|Image|Category):[^\]]*\]\]/gi, "")
    .replace(/\[\[([^\]|]*)\|([^\]]*)\]\]/g, "$2")
    .replace(/\[\[([^\]]*)\]\]/g, "$1")
    .replace(/'''?/g, "")
    .replace(/<[^>]+>/g, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export async function readWikiPage(title: string, maxChars = 9000) {
  const params = new URLSearchParams({
    action: "parse",
    page: title,
    prop: "wikitext",
    redirects: "1",
    format: "json",
    formatversion: "2",
  });
  const res = await fetch(`${API}?${params}`, { headers: HEADERS });
  if (!res.ok) return { error: `Seite konnte nicht geladen werden (${res.status})` };
  const data = await res.json();
  if (data.error) return { error: data.error.info ?? "Seite nicht gefunden" };
  const realTitle: string = data.parse.title;
  const text = cleanWikitext(data.parse.wikitext ?? "");
  return {
    title: realTitle,
    url: wikiUrl(realTitle),
    content: text.slice(0, maxChars),
    truncated: text.length > maxChars,
  };
}
