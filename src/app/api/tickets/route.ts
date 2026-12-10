// Status und Antworten der eigenen Tickets abrufen (Ticket-Nummern liegen im Browser des Nutzers).
import { z } from "zod";
import { rejectBots } from "@/lib/bot";
import { getTickets, ticketIdPattern, ticketsConfigured } from "@/lib/tickets";
import { badRequest, readJson } from "@/lib/validate";

const schema = z.object({ ids: z.array(z.string().regex(ticketIdPattern)).min(1).max(20) });

export async function POST(req: Request) {
  const blocked = await rejectBots();
  if (blocked) return blocked;

  const body = await readJson(req);
  if (body instanceof Response) return body;
  const parsed = schema.safeParse(body);
  if (!parsed.success) return badRequest("Ungültige Anfrage.");
  if (!ticketsConfigured()) return badRequest("Tickets sind gerade nicht verfügbar.", 503);

  const ids = [...new Set(parsed.data.ids)];
  const list = await getTickets(ids);
  // Nur das Nötigste zurückgeben (keine Kontaktdaten).
  const tickets = ids.map((id, n) => {
    const t = list[n];
    return t
      ? { id, found: true, status: t.status, category: t.category, message: t.message, replies: t.replies, createdAt: t.createdAt }
      : { id, found: false };
  });
  return Response.json({ tickets });
}
