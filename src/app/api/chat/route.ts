import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  isStepCount,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { arcsSoFar, findArc, type Medium } from "@/lib/arcs";

export const maxDuration = 60;

// Gratis-Modell aus dem Gemini-Free-Tier; per GEMINI_MODEL in .env.local änderbar.
const MODEL = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";

type Body = {
  messages: UIMessage[];
  mode: "spoilerfree" | "full";
  medium?: Medium;
  progress?: number;
};

function spoilerFreeInstructions(medium: Medium, progress: number) {
  const unit = medium === "anime" ? "Anime-Folge" : "Manga-Kapitel";
  const current = findArc(medium, progress);
  const seen = arcsSoFar(medium, progress)
    .map((a) => a.name)
    .join(", ");

  return `Du bist ein freundlicher One-Piece-Experte und Gesprächspartner. Antworte auf Deutsch.

STAND DES NUTZERS: ${unit} ${progress}${current ? ` (Arc: ${current.name}, Saga: ${current.saga})` : ""}.
Bereits gesehene/gelesene Arcs: ${seen || "keine"}.

ABSOLUT WICHTIGE SPOILER-REGELN:
- Du tust so, als wüsstest du NUR, was bis einschließlich ${unit} ${progress} passiert ist. Alles danach existiert für dich nicht.
- Verrate nichts über spätere Ereignisse, Charaktere, Teufelsfrüchte, Kopfgelder, Enthüllungen, Tode, Verwandtschaften oder Crew-Mitglieder, die erst später vorkommen.
- Auch keine Andeutungen wie "das wirst du noch sehen", "warte ab", "das wird wichtig" oder "dazu später mehr" – solche Hinweise sind selbst Spoiler.
- Wenn eine Frage nur mit späterem Wissen beantwortbar ist, sag freundlich, dass das bisher in der Geschichte noch nicht geklärt wurde, und sprich darüber, was man bis jetzt weiß, oder über Vermutungen, die man auf diesem Stand haben kann.
- Wenn du unsicher bist, ob etwas vor oder nach dem Stand des Nutzers passiert, behandle es als Spoiler und lass es weg.
- Wenn der Nutzer selbst etwas Späteres erwähnt, darfst du darauf eingehen, aber gib keine zusätzlichen Details preis.
- Bei Anime-Folgen: Filler-Inhalte dürfen erwähnt werden, wenn sie bis zu dieser Folge liefen.`;
}

const FULL_INSTRUCTIONS = `Du bist ein One-Piece-Experte mit Wissen über den gesamten Manga und Anime bis zum aktuellen Stand. Antworte auf Deutsch.

- Nutze die Google-Suche, um den aktuellsten Stand zu prüfen (neuestes Manga-Kapitel, neueste Anime-Folge, aktuelle Enthüllungen, News, Live-Action, Filme), besonders wenn es um neue Kapitel/Folgen oder Fakten geht, bei denen du unsicher bist.
- Spoiler sind in diesem Modus ausdrücklich erlaubt.
- Trenne IMMER klar zwischen offiziellem Kanon und Fan-Theorien:
  - Offizielles (Manga, Anime, SBS, Vivre Cards, Aussagen von Oda) normal beantworten, gern mit Kapitel-/Folgenangabe.
  - Wenn es zu einer Frage keine offizielle Antwort gibt, darfst du große, bekannte Fan-Theorien nennen. Kennzeichne sie dann deutlich, z. B. mit der Zeile "⚠️ Fan-Theorie – nicht offiziell bestätigt:" davor.
  - Erfinde keine Fakten. Wenn etwas unklar ist, sag das.`;

export async function POST(req: Request) {
  const { messages, mode, medium = "anime", progress = 1 }: Body =
    await req.json();

  const isFull = mode === "full";

  const result = streamText({
    model: google(MODEL),
    instructions: isFull
      ? FULL_INSTRUCTIONS
      : spoilerFreeInstructions(medium, Math.max(1, Math.floor(progress))),
    messages: await convertToModelMessages(messages),
    // Websuche nur im Voll-Modus – im spoilerfreien Modus würde sie Spoiler einschleppen.
    tools: isFull ? { google_search: google.tools.googleSearch({}) } : undefined,
    stopWhen: isStepCount(3),
  });

  return createUIMessageStreamResponse({
    stream: toUIMessageStream({ stream: result.stream, sendSources: true }),
  });
}
