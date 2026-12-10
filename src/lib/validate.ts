import type { UIMessage } from "ai";
import { z } from "zod";

/** Maximale Größe eines Request-Bodys in Bytes (schützt vor Riesen-Anfragen). */
export const MAX_BODY_BYTES = 200_000;
/** Maximale Länge einer einzelnen Nutzer-Nachricht. */
export const MAX_USER_TEXT = 2_000;
/** So viele Nachrichten gehen höchstens an die KI (ältere werden abgeschnitten). */
export const MAX_HISTORY = 20;

export const badRequest = (msg: string, status = 400) =>
  new Response(msg, { status, headers: { "content-type": "text/plain; charset=utf-8" } });

/** Body lesen, Größe begrenzen, JSON parsen. Gibt bei Fehler eine Response zurück. */
export async function readJson(req: Request): Promise<unknown | Response> {
  const len = Number(req.headers.get("content-length") ?? 0);
  if (len > MAX_BODY_BYTES) return badRequest("Anfrage zu groß.", 413);
  const raw = await req.text();
  if (raw.length > MAX_BODY_BYTES) return badRequest("Anfrage zu groß.", 413);
  try {
    return JSON.parse(raw);
  } catch {
    return badRequest("Ungültige Anfrage.");
  }
}

const medium = z.enum(["anime", "manga"]);
const progress = z.number().int().min(1).max(5000);
/** UI-Sprache (Fallback, falls aus der Nachricht keine Sprache erkennbar ist) */
export const LANG_NAMES = {
  de: "Deutsch",
  en: "English",
  es: "Español",
  fr: "Français",
  it: "Italiano",
  pt: "Português (Brasil)",
  pl: "Polski",
  tr: "Türkçe",
  ja: "日本語",
} as const;
type LangCode = keyof typeof LANG_NAMES;
const lang = z.enum(Object.keys(LANG_NAMES) as [LangCode, ...LangCode[]]).default("de");

export const chatSchema = z.object({
  mode: z.enum(["spoilerfree", "full"]),
  lang,
  medium: medium.default("anime"),
  progress: progress.default(1),
  /** Gedächtnis aus dem Browser des Nutzers */
  memory: z.array(z.string().trim().min(1).max(150)).max(30).default([]),
  messages: z
    .array(
      z.object({
        id: z.string().max(100),
        role: z.enum(["user", "assistant"]),
        parts: z.array(z.looseObject({ type: z.string().max(60) })).max(40),
      }),
    )
    .min(1)
    .max(200),
});

/** Prüft die Nutzer-Texte und kürzt den Verlauf. Gibt Fehlertext oder bereinigte Nachrichten zurück. */
export function sanitizeMessages(messages: z.infer<typeof chatSchema>["messages"]) {
  const last = messages[messages.length - 1];
  if (last.role !== "user") return { error: "Letzte Nachricht muss vom Nutzer sein." };
  for (const m of messages) {
    if (m.role !== "user") continue;
    // Nutzer-Nachrichten dürfen nur Text enthalten.
    for (const p of m.parts) {
      if (p.type !== "text") return { error: "Ungültiger Nachrichteninhalt." };
      const text = (p as { text?: unknown }).text;
      if (typeof text !== "string") return { error: "Ungültiger Nachrichteninhalt." };
      if (text.length > MAX_USER_TEXT)
        return { error: `Nachricht zu lang (max. ${MAX_USER_TEXT} Zeichen).` };
    }
  }
  return { messages: messages.slice(-MAX_HISTORY) as unknown as UIMessage[] };
}

export const summarySchema = z.object({
  islandId: z.string().regex(/^[a-z0-9]{1,30}$/),
  medium,
  limit: progress.nullable(),
  length: z.enum(["short", "long"]),
  lang,
});
