import { rejectBots } from "@/lib/bot";
import { SUMMARY_LIMIT, rateLimit } from "@/lib/ratelimit";
import { google } from "@ai-sdk/google";
import { streamText } from "ai";
import { badRequest, LANG_NAMES, readJson, summarySchema } from "@/lib/validate";
import { clippedVisits, islandById } from "@/lib/islands";
import { fetchSummaries } from "@/lib/summaries";
import { latestReleases } from "@/lib/wiki";

export const maxDuration = 60;

const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";

// Fertige Zusammenfassungen merken (spart Gratis-Kontingent).
const done = new Map<string, string>();

/** Gleichmäßig ausdünnen, wenn ein Bereich sehr lang ist (z. B. Wano). */
function sample(nums: number[], max: number) {
  if (nums.length <= max) return nums;
  const step = nums.length / max;
  return Array.from({ length: max }, (_, i) => nums[Math.floor(i * step)]);
}

export async function POST(req: Request) {
  const blocked = await rejectBots();
  if (blocked) return blocked;
  const limited = await rateLimit(req, SUMMARY_LIMIT);
  if (limited) return limited;

  const json = await readJson(req);
  if (json instanceof Response) return json;
  const parsed = summarySchema.safeParse(json);
  if (!parsed.success) return badRequest("Ungültige Anfrage.");
  const { islandId, medium, limit, length, lang } = parsed.data;
  const island = islandById(islandId);
  if (!island) return new Response("Unbekannte Insel", { status: 400 });

  const unit = medium === "anime" ? "Folge" : "Kapitel";
  const prefix = medium === "anime" ? "Episode" : "Chapter";
  const visits = clippedVisits(island, medium, limit);
  if (visits.length === 0) {
    return new Response(`Diese Insel kommt bis ${unit} ${limit} noch nicht vor.`);
  }

  // Offenes Ende (laufender Arc, ohne Begrenzung) → neueste Wiki-Seite.
  let latest = 0;
  if (visits.some((v) => v.end === null)) {
    const l = await latestReleases();
    const pages = medium === "anime" ? l.neuesteFolgenSeiten : l.neuesteKapitelSeiten;
    latest = Number(pages[0]?.split(" ")[1] ?? 0);
  }

  const numbers: number[] = [];
  for (const v of visits) {
    const end = v.end ?? latest;
    for (let n = v.start; n <= end; n++) numbers.push(n);
  }
  const picked = sample(numbers, length === "long" ? 120 : 70);
  const found = await fetchSummaries(picked.map((n) => `${prefix} ${n}`));
  const material = picked
    .map((n) => ({ n, t: found.get(`${prefix} ${n}`) }))
    .filter((x) => x.t)
    .map((x) => `[${unit} ${x.n}] ${x.t}`)
    .join("\n");

  const rangeText = visits
    .map((v) => `${v.arc}: ${unit} ${v.start}–${v.end ?? (latest || "laufend")}`)
    .join("; ");

  const key = `${islandId}|${medium}|${limit}|${length}|${latest}|${lang}`;
  const cached = done.get(key);
  if (cached) return new Response(cached, { headers: { "X-Range": encodeURIComponent(rangeText) } });

  if (!material) {
    return new Response("Für diesen Bereich konnten keine Zusammenfassungen aus dem Wiki geladen werden.", {
      headers: { "X-Range": encodeURIComponent(rangeText) },
    });
  }

  const style =
    length === "short"
      ? "Schreib eine knappe, lebendige Zusammenfassung in Fließtext (höchstens 20 Sätze, aber nenne diese Zahl nicht): nur die wichtigsten Ereignisse, gern in 2–3 kurzen Absätzen. Hebe die wichtigsten Namen **fett** hervor."
      : `Schreib eine ausführliche Zusammenfassung für jemanden, der Folgen übersprungen hat, aber trotzdem alles wissen will.
Gliedere sie mit Zwischenüberschriften (### …) nach Handlungsabschnitten und gib bei jedem Abschnitt in Klammern die ungefähren ${unit === "Folge" ? "Folgen" : "Kapitel"} an.
Nenne alle wichtigen Ereignisse, Kämpfe (wer gegen wen, wie es ausgeht), Enthüllungen, neue Figuren und was am Ende des Abschnitts der Stand ist.`;

  const result = streamText({
    model: google(MODEL),
    maxOutputTokens: length === "long" ? 6000 : 1500,
    maxRetries: 4,
    streamRetries: 2,
    instructions: `Du fasst One-Piece-Handlung zusammen. Schreibe die GESAMTE Zusammenfassung auf ${LANG_NAMES[lang]} (auch Zwischenüberschriften).
Grundlage sind AUSSCHLIESSLICH die Kurzfassungen der einzelnen ${unit === "Folge" ? "Folgen" : "Kapitel"} aus dem One Piece Wiki, die dir gegeben werden.
${limit !== null ? `Der Nutzer ist bei ${unit} ${limit}. Erwähne NICHTS, was danach passiert – auch keine Andeutungen und kein Wissen aus deinem Gedächtnis, das über die Kurzfassungen hinausgeht. Wenn der Abschnitt noch nicht abgeschlossen ist, ende mit dem Stand bei ${unit} ${limit}.` : "Spoiler sind erlaubt."}
Beginne direkt mit der Zusammenfassung, ohne Einleitungssatz. Benutze die in dieser Sprache gängigen Namen der Figuren und Orte.`,
    prompt: `Insel: ${island.name} (${island.sea})
Abschnitte: ${rangeText}

${style}

Kurzfassungen:
${material}`,
    onFinish: ({ text }) => {
      if (text) done.set(key, text);
    },
  });

  return result.toTextStreamResponse({
    headers: { "X-Range": encodeURIComponent(rangeText) },
  });
}
