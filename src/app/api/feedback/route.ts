import { z } from "zod";
import { rejectBots } from "@/lib/bot";
import { discordConfigured, sendTicket } from "@/lib/discord";
import { newTicketId, saveTicket, ticketsConfigured, type Ticket } from "@/lib/tickets";
import { badRequest, readJson } from "@/lib/validate";

const CATEGORIES = ["🐞 Fehler", "💡 Idee", "📖 Falsche Info / Spoiler", "💬 Sonstiges"] as const;

const schema = z.object({
  category: z.enum(CATEGORIES),
  message: z.string().trim().min(10).max(2000),
  /** Optional: E-Mail für eine Antwort */
  contact: z.union([z.email().max(100), z.literal("")]).optional(),
  context: z.string().trim().max(200).optional(),
  // Honeypot: echte Nutzer sehen das Feld nicht und lassen es leer.
  website: z.string().max(0).optional(),
});

export async function POST(req: Request) {
  const blocked = await rejectBots();
  if (blocked) return blocked;

  const body = await readJson(req);
  if (body instanceof Response) return body;
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return badRequest("Bitte schreib mindestens 10 Zeichen (max. 2000) und prüf deine E-Mail-Adresse.");
  }
  const { category, message, contact, context } = parsed.data;

  if (!discordConfigured() || !ticketsConfigured()) {
    return badRequest("Die Feedback-Funktion ist gerade noch nicht eingerichtet.", 503);
  }

  const now = Date.now();
  const ticket: Ticket = {
    id: newTicketId(),
    category,
    message,
    contact: contact || undefined,
    context: context ?? "",
    status: "neu",
    replies: [],
    createdAt: now,
    updatedAt: now,
  };

  try {
    await saveTicket(ticket);
    await sendTicket(ticket);
  } catch (e) {
    console.error("Ticket konnte nicht gespeichert/gesendet werden:", e);
    return badRequest("Senden fehlgeschlagen. Bitte versuch es später nochmal.", 502);
  }
  return Response.json({ ok: true, id: ticket.id });
}
