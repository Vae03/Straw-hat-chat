import { rejectBots } from "@/lib/bot";
import { CHAT_LIMIT, rateLimit } from "@/lib/ratelimit";
import { badRequest, chatSchema, LANG_NAMES, readJson, sanitizeMessages } from "@/lib/validate";
import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  tool,
  toUIMessageStream,
  type ModelMessage,
  type UIMessage,
} from "ai";
import { z } from "zod";
import { arcsSoFar, findArc, type Medium } from "@/lib/arcs";
import { currentArcContext } from "@/lib/summaries";
import { latestReleases, readWikiPage, searchWiki } from "@/lib/wiki";
import { detectLang } from "@/lib/detectLang";

const wikiTools = {
  aktuellerStand: tool({
    description:
      "Liefert die Titel der neuesten Manga-Kapitel- und Anime-Folgen-Seiten im One Piece Wiki. Immer zuerst benutzen, wenn nach dem neuesten/aktuellen Stand gefragt wird.",
    inputSchema: z.object({}),
    execute: async () => latestReleases(),
  }),
  wikiSuche: tool({
    description:
      "Durchsucht das englische One Piece Wiki (onepiece.fandom.com, aktuell gepflegt). Liefert passende Seitentitel. Suchbegriffe auf Englisch, z. B. 'Imu', 'Chapter 1201', 'Episode 1160', 'Elbaf Arc'.",
    inputSchema: z.object({ query: z.string() }),
    execute: async ({ query }) => searchWiki(query),
  }),
  wikiSeite: tool({
    description:
      "Liest den Inhalt einer Seite aus dem One Piece Wiki (Titel exakt wie aus wikiSuche).",
    inputSchema: z.object({ title: z.string() }),
    execute: async ({ title }) => readWikiPage(title),
  }),
};

// Gedächtnis: Die KI kann sich Dinge über den Nutzer merken. Gespeichert wird nur im Browser
// des Nutzers (localStorage) – der Server gibt den Fakt nur zurück, der Client legt ihn ab.
const memoryTool = {
  merken: tool({
    description:
      "Merkt sich dauerhaft eine kurze Info über den Nutzer, z. B. Name/Spitzname, Lieblingsfigur, Lieblingsarc, wie er One Piece schaut (Anime/Manga) oder was er mag. Nur benutzen, wenn der Nutzer etwas Persönliches über seine Vorlieben erzählt, das in späteren Chats nützlich ist. Keine Handlungsdetails, keine sensiblen Daten (Adresse, Telefonnummer, E-Mail, Gesundheit …). Fakt kurz in der dritten Person formulieren, z. B. 'Lieblingsfigur ist Zorro'.",
    inputSchema: z.object({
      fakt: z.string().max(150),
      ersetzt: z
        .string()
        .max(150)
        .optional()
        .describe("Nur bei Korrekturen: der alte, falsche Fakt aus dem Gedächtnis (wortgleich), der durch 'fakt' ersetzt wird."),
    }),
    execute: async ({ fakt, ersetzt }) => ({ gemerkt: fakt, ...(ersetzt ? { ersetzt } : {}) }),
  }),
};

const TONE = `TON & STIL:
- Du bist wie ein guter Kumpel, der One Piece über alles liebt: locker, herzlich, entspannt. Du duzt den Nutzer.
- Schreib lebendig und natürlich, wie im Chat mit Freunden – kein Lehrbuch-Ton, keine steifen Floskeln wie "Gerne helfe ich dir".
- Gern mal ein passendes Emoji (🏴‍☠️ 🍖 ⚓ 😄 🔥), aber sparsam.
- Zeig Begeisterung für die Story, mach ab und zu einen kleinen Witz oder eine Anspielung – aber nie auf Kosten der Spoiler-Regeln.
- Eher kurz und knackig antworten. Wenn der Nutzer mehr wissen will, gern ausführlich, dann mit Absätzen oder kurzen Listen.
- Wenn es passt, ende mit einer lockeren Rückfrage, damit das Gespräch weiterläuft.

TIPPFEHLER & NAMEN:
- Der Nutzer tippt oft schnell, mit Tippfehlern, ohne Großschreibung oder mit falsch geschriebenen Namen. Denk mit und finde heraus, was gemeint ist – frag nicht nach, wenn es eindeutig ist.
- Prüfe JEDEN Namen (Figuren, Orte, Teufelsfrüchte, Attacken, Banden): Gibt es ihn in One Piece wirklich genau so? Wenn nicht, nimm den ähnlichsten echten Namen (z. B. "Kuzaru" → Kizaru, "Zorro"/"Zoro" → Zorro, "Shanx" → Shanks, "Whitebaerd" → Whitebeard, "Doflamigo" → Doflamingo, "Luffi" → Ruffy).
- Korrigier den Namen locker und ohne Belehrung, z. B. "Ah, du meinst bestimmt Kizaru! 😄 Gute Wahl …". Tu nie so, als gäbe es eine Figur, die es nicht gibt.
- Nur wenn du wirklich nicht zuordnen kannst, was gemeint ist, frag kurz nach.
- Beim Tool "merken" immer den korrekten, echten Namen speichern (also "Lieblingsfigur ist Kizaru", nicht den Tippfehler).`;

/** Antwortsprache steht fest (erkannt aus der Nachricht, sonst Seitensprache) – das Modell bekommt nur noch eine klare Ansage. */
function languageBlock(reply: string, isGerman: boolean) {
  const names = isGerman
    ? `Use the German names (e.g. "Ruffy").`
    : `Use the names common in ${reply} (e.g. "Luffy", never the German "Ruffy"). Translate the German examples below into ${reply}.`;
  return {
    top: `LANGUAGE (highest priority): Write your ENTIRE reply in ${reply}. The instructions below are in German only for internal reasons – that is no reason to answer in German. ${names} Save facts with the "merken" tool in ${reply}.`,
    bottom: `REMINDER: Your reply must be written in ${reply}.`,
  };
}

/** Unsichtbarer Hinweis an der letzten Nutzernachricht – kleine Modelle halten sich daran zuverlässiger als an den Systemtext. */
function withLanguageHint(msgs: ModelMessage[], reply: string): ModelMessage[] {
  const i = msgs.findLastIndex((m) => m.role === "user");
  if (i < 0) return msgs;
  const m = msgs[i] as Extract<ModelMessage, { role: "user" }>;
  const hint = `

[Answer in ${reply}.]`;
  const content = typeof m.content === "string" ? m.content + hint : [...m.content, { type: "text" as const, text: hint }];
  return msgs.map((x, j) => (j === i ? { ...m, content } : x));
}

/** Text der letzten Nutzernachricht. */
function lastUserText(msgs: UIMessage[]) {
  const m = msgs.findLast((x) => x.role === "user");
  return m ? m.parts.map((p) => (p.type === "text" ? p.text : "")).join(" ") : "";
}

/** Fehler für den Browser in einen kurzen Code übersetzen (dort wird er übersetzt angezeigt). */
function errorCode(err: unknown) {
  const e = err as { message?: string; statusCode?: number; lastError?: { statusCode?: number } } | null;
  const msg = String(e?.message ?? err);
  const status = e?.statusCode ?? e?.lastError?.statusCode;
  if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg)) return "quota";
  if ((status !== undefined && status >= 500) || /high demand|overloaded|UNAVAILABLE|INTERNAL/i.test(msg)) return "overloaded";
  return "error";
}

function memoryBlock(memory: string[]) {
  const base = `GEDÄCHTNIS:
- Du kannst dir mit dem Tool "merken" Dinge über den Nutzer dauerhaft merken (Name, Lieblingsfigur, Vorlieben …). Mach das unauffällig nebenbei, wenn er so etwas erzählt, und antworte trotzdem ganz normal. Merk dir nichts doppelt.
- WICHTIG: Sobald der Nutzer etwas über sich verrät (z. B. "mein Lieblingscharakter ist …", "ich heiße …", "ich schau nur den Anime", "mein Lieblingsarc ist …"), rufst du IMMER zuerst "merken" auf – mit dem korrigierten, echten Namen – und antwortest danach.
- KORREKTUREN: Wenn der Nutzer etwas korrigiert oder sich etwas ändert (z. B. "ich meinte Kizaru, nicht Kuzaru", "meine Lieblingsfigur ist jetzt Law"), und im Gedächtnis steht noch der alte Stand, rufst du "merken" mit dem neuen Fakt UND "ersetzt" = dem alten Eintrag wortgleich auf. So bleibt nichts Falsches oder Doppeltes stehen.`;
  if (memory.length === 0) return base;
  return `${base}
- Das weißt du schon über den Nutzer aus früheren Chats (nutze es natürlich, z. B. sprich ihn mit Namen an, aber zähl es nicht ständig auf):
${memory.map((m) => `  • ${m}`).join("\n")}`;
}

export const maxDuration = 60;

// Gratis-Modell: Flash Lite hat im Free-Tier 500 Anfragen/Tag (Flash nur 20). Per GEMINI_MODEL änderbar.
const MODEL = process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite";


async function spoilerFreeInstructions(medium: Medium, progress: number) {
  const unit = medium === "anime" ? "Anime-Folge" : "Manga-Kapitel";
  const unitShort = medium === "anime" ? "Folge" : "Kapitel";
  const current = findArc(medium, progress);
  const previousArcs = arcsSoFar(medium, progress)
    .filter((a) => a !== current)
    .map((a) => a.name)
    .join(", ");

  const ctx = await currentArcContext(medium, progress);
  const arcBlock =
    ctx && ctx.summaries.length > 0
      ? `
WAS IM AKTUELLEN ARC "${ctx.arcName}" BISHER PASSIERT IST (${unitShort} ${ctx.arcStart}–${progress}, Kurzfassungen aus dem One Piece Wiki${ctx.thinned ? ", ältere Teile des Arcs nur stichprobenartig" : ""}):
${ctx.summaries.map((s) => `[${unitShort} ${s.n}] ${s.text}`).join("\n")}

REGELN FÜR DEN AKTUELLEN ARC (besonders wichtig):
- Für den Arc "${ctx.arcName}" gilt NUR, was in den Kurzfassungen oben steht. Was dort nicht vorkommt, ist für den Nutzer noch nicht passiert – auch wenn du es aus deinem eigenen Wissen kennst.
- Nenne keine Fähigkeiten, Techniken, Teufelsfrucht-Details, Kopfgelder, echten Identitäten oder Namen von Figuren, die in den Kurzfassungen (bzw. in früheren Arcs) noch nicht vorkommen. Wird eine Figur dort nur mit Decknamen genannt, benutze nur diesen Decknamen.
- Wenn du unsicher bist, ob der Nutzer etwas schon gesehen hat, frag kurz nach (z. B. "Hast du schon gesehen, wie …?"), statt es zu erzählen.`
      : `
Zum aktuellen Arc liegen keine Kurzfassungen vor. Sei beim aktuellen Arc deshalb besonders vorsichtig: erzähle nur Dinge, die ganz sicher vor ${unitShort} ${progress} passieren, und frag im Zweifel nach.`;

  return `Du bist ein One-Piece-Fan und Chat-Buddy.

${TONE}

STAND DES NUTZERS: ${unit} ${progress}${current ? ` (Arc: ${current.name}, Saga: ${current.saga})` : ""}.
Vollständig abgeschlossene Arcs (darüber darfst du frei aus deinem Wissen erzählen, aber ohne Vorgriffe auf später): ${previousArcs || "keine"}.
${arcBlock}

ALLGEMEINE SPOILER-REGELN:
- Du tust so, als wüsstest du NUR, was bis einschließlich ${unit} ${progress} passiert ist. Alles danach existiert für dich nicht.
- Verrate nichts über spätere Ereignisse, Charaktere, Teufelsfrüchte, Kopfgelder, Enthüllungen, Tode, Verwandtschaften oder Crew-Mitglieder, die erst später vorkommen.
- Auch keine Andeutungen wie "das wirst du noch sehen", "warte ab", "das wird wichtig" oder "dazu später mehr" – solche Hinweise sind selbst Spoiler.
- Wenn eine Frage nur mit späterem Wissen beantwortbar ist, sag freundlich, dass das bisher in der Geschichte noch nicht geklärt wurde, und sprich darüber, was man bis jetzt weiß, oder über Vermutungen, die man auf diesem Stand haben kann.
- Wenn du unsicher bist, ob etwas vor oder nach dem Stand des Nutzers passiert, behandle es als Spoiler und lass es weg.
- Wenn der Nutzer selbst etwas Späteres erwähnt, darfst du darauf eingehen, aber gib keine zusätzlichen Details preis.
- Bei Anime-Folgen: Filler-Inhalte dürfen erwähnt werden, wenn sie bis zu dieser Folge liefen.`;
}

const FULL_INSTRUCTIONS = `Du bist ein One-Piece-Fan und Chat-Buddy mit Wissen über den gesamten Manga und Anime bis zum aktuellen Stand.

${TONE}


- Dein eigenes Wissen hat einen Stichtag und ist für die neuesten Kapitel/Folgen veraltet. Nutze deshalb die Tools wikiSuche und wikiSeite (aktuelles One Piece Wiki), wenn es um neue Kapitel/Folgen, aktuelle Enthüllungen oder Fakten geht, bei denen du unsicher bist. Für "neuestes Kapitel/Folge" zuerst aktuellerStand aufrufen, dann die Seite lesen – nicht Nummern raten. Du hast höchstens 3 Tool-Runden (merken zählt mit) – lies nur die 1–2 wichtigsten Seiten (mehrere Tools gleichzeitig aufrufen ist ok) und schreib dann deine Antwort.
- Das Wiki ist auf Englisch – antworte trotzdem in der Sprache des Nutzers.
- Spoiler sind in diesem Modus ausdrücklich erlaubt.
- Trenne IMMER klar zwischen offiziellem Kanon und Fan-Theorien:
  - Offizielles (Manga, Anime, SBS, Vivre Cards, Aussagen von Oda) normal beantworten, gern mit Kapitel-/Folgenangabe.
  - Wenn es zu einer Frage keine offizielle Antwort gibt, darfst du große, bekannte Fan-Theorien nennen. Kennzeichne sie dann deutlich, z. B. mit der Zeile "⚠️ Fan-Theorie – nicht offiziell bestätigt:" davor.
  - Erfinde keine Fakten. Wenn etwas unklar ist, sag das.`;

export async function POST(req: Request) {
  const blocked = await rejectBots();
  if (blocked) return blocked;
  const limited = await rateLimit(req, CHAT_LIMIT);
  if (limited) return limited;

  const json = await readJson(req);
  if (json instanceof Response) return json;
  const parsed = chatSchema.safeParse(json);
  if (!parsed.success) return badRequest("Ungültige Anfrage.");
  const { mode, medium, progress, memory, lang } = parsed.data;
  const clean = sanitizeMessages(parsed.data.messages);
  if ("error" in clean) return badRequest(clean.error ?? "Ungültige Anfrage.");
  let messages: UIMessage[];
  try {
    messages = clean.messages;
    await convertToModelMessages(messages);
  } catch {
    return badRequest("Ungültiger Nachrichtenverlauf.");
  }

  const isFull = mode === "full";

  const base = isFull
    ? `${FULL_INSTRUCTIONS}\n\nHeutiges Datum: ${new Date().toISOString().slice(0, 10)}.`
    : await spoilerFreeInstructions(medium, Math.max(1, Math.floor(progress)));

  const replyCode = detectLang(lastUserText(messages), lang) ?? lang;
  const reply = LANG_NAMES[replyCode];
  const language = languageBlock(reply, replyCode === "de");
  const result = streamText({
    model: google(MODEL),
    instructions: `${language.top}\n\n${base}\n\n${memoryBlock(memory)}\n\n${language.bottom}`,
    messages: withLanguageHint(await convertToModelMessages(messages), reply),
    // Wiki nur im Voll-Modus – im spoilerfreien Modus würde es Spoiler einschleppen.
    // (Google-Suche ist im Gemini-Gratis-Kontingent nicht enthalten.)
    tools: isFull ? { ...wikiTools, ...memoryTool } : memoryTool,
    // Voll-Modus: max. 3 Tool-Runden + Antwort; spoilerfrei: höchstens einmal merken + Antwort.
    stopWhen: isStepCount(isFull ? 4 : 2),
    maxOutputTokens: 2500,
    // Gemini ist im Gratis-Tarif oft kurz überlastet → öfter neu versuchen, auch mitten im Stream.
    maxRetries: 4,
    streamRetries: 2,
    onError: ({ error }) => console.error("chat stream error:", errorCode(error), error),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, sendSources: true, onError: errorCode }),
  });
}
