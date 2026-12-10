import { z } from "zod";
import { rejectBots } from "@/lib/bot";
import { discordConfigured, sendTicket } from "@/lib/discord";
import { badRequest, readJson } from "@/lib/validate";

const CATEGORIES = ["🐞 Fehler", "💡 Idee", "📖 Falsche Info / Spoiler", "💬 Sonstiges"] as const;

const schema = z.object({
  category: z.enum(CATEGORIES),
  message: z.string().trim().min(10).max(2000),
  contact: z.string().trim().max(100).optional(),
  context: z.string().trim().max(200).optional(),
  // Honeypot: echte Nutzer sehen das Feld nicht und lassen es leer.
  website: z.string().max(0).optional(),
});

const json = (data: unknown, status = 200) => Response.json(data, { status });

export async function POST(req: Request) {
  const blocked = await rejectBots();
  if (blocked) return blocked;

  const body = await readJson(req);
  if (body instanceof Response) return body;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    if (process.env.NODE_ENV === "development") console.warn("Feedback ungültig:", JSON.stringify(parsed.error.issues));
    return badRequest("Bitte wähle eine Kategorie und schreib mindestens 10 Zeichen (max. 2000).");
  }
  const { category, message, contact, context } = parsed.data;

  if (!discordConfigured()) {
    return badRequest("Die Feedback-Funktion ist gerade noch nicht eingerichtet.", 503);
  }

  // Kurze, gut lesbare Ticket-Nummer, z. B. OPC-K3F9Q2.
  const id = `OPC-${Date.now().toString(36).slice(-4).toUpperCase()}${Math.random().toString(36).slice(2, 4).toUpperCase()}`;

  try {
    await sendTicket({ id, category, message, contact, context: context ?? "" });
  } catch (e) {
    console.error("Feedback konnte nicht an Discord gesendet werden:", e);
    return badRequest("Senden fehlgeschlagen. Bitte versuch es später nochmal.", 502);
  }
  return json({ ok: true, id });
}
