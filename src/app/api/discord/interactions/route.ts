// Discord "Interactions Endpoint": verarbeitet Klicks auf die Ticket-Knöpfe in der DM
// und das Antwort-Fenster. Jede Anfrage wird mit Discords Ed25519-Signatur geprüft.
import { createPublicKey, verify } from "node:crypto";
import { after } from "next/server";
import { STATUS, ticketMessage, updateInteractionMessage } from "@/lib/discord";
import { handleGuildButton } from "@/lib/discordGuild";
import { mailConfigured, sendReplyMail } from "@/lib/mail";
import { getTicket, saveTicket, ticketIdPattern, type Ticket, type TicketStatus } from "@/lib/tickets";

const ED25519_SPKI_PREFIX = Buffer.from("302a300506032b6570032100", "hex");

function isValidSignature(body: string, signature: string | null, timestamp: string | null) {
  const hex = process.env.DISCORD_PUBLIC_KEY;
  if (!hex || !signature || !timestamp || !/^[0-9a-f]{64}$/i.test(hex) || !/^[0-9a-f]{128}$/i.test(signature)) return false;
  // Alte Anfragen (Replay) ablehnen.
  if (Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
  try {
    const key = createPublicKey({ key: Buffer.concat([ED25519_SPKI_PREFIX, Buffer.from(hex, "hex")]), format: "der", type: "spki" });
    return verify(null, Buffer.from(timestamp + body), key, Buffer.from(signature, "hex"));
  } catch {
    return false;
  }
}

const reply = (data: unknown) => Response.json(data);
/** Nur für dich sichtbare Kurzmeldung. */
const note = (content: string) => reply({ type: 4, data: { content, flags: 64 } });

/** Wert eines Textfelds aus einem Modal holen (alte und neue Komponenten-Struktur). */
function modalValue(components: unknown, id: string): string | null {
  if (!Array.isArray(components)) return null;
  for (const c of components as Record<string, unknown>[]) {
    if (c?.custom_id === id && typeof c.value === "string") return c.value;
    const inner = modalValue(c?.components, id) ?? modalValue(c?.component ? [c.component] : null, id);
    if (inner !== null) return inner;
  }
  return null;
}

type Interaction = {
  type: number;
  application_id?: string;
  token?: string;
  user?: { id: string };
  guild_id?: string;
  member?: { user?: { id: string }; roles?: string[] };
  data?: { custom_id?: string; components?: unknown };
};

export async function POST(req: Request) {
  const body = await req.text();
  if (body.length > 50_000) return new Response("zu groß", { status: 413 });
  if (!isValidSignature(body, req.headers.get("x-signature-ed25519"), req.headers.get("x-signature-timestamp"))) {
    return new Response("Ungültige Signatur", { status: 401 });
  }

  const i = JSON.parse(body) as Interaction;

  // PING von Discord beim Einrichten der URL.
  if (i.type === 1) return reply({ type: 1 });

  // Server-Buttons (Regeln akzeptieren, Rollen wählen) – für alle Mitglieder.
  const cid = i.data?.custom_id ?? "";
  if (i.type === 3 && i.guild_id && i.member && (cid === "verify" || cid.startsWith("role:"))) {
    try {
      return note(await handleGuildButton(i.guild_id, i.member, cid));
    } catch (e) {
      console.error("Server-Button fehlgeschlagen:", e);
      return note("Da ist etwas schiefgelaufen – versuch es gleich nochmal.");
    }
  }

  // Nur du darfst Tickets bearbeiten.
  const userId = i.user?.id ?? i.member?.user?.id;
  if (userId !== process.env.DISCORD_USER_ID) return note("Das darfst du nicht.");

  const [action, id, value] = (i.data?.custom_id ?? "").split(":");
  if (!id || !ticketIdPattern.test(id)) return note("Unbekanntes Ticket.");

  // Knopf "Antworten" → Fenster zum Schreiben öffnen.
  if (i.type === 3 && action === "reply") {
    return reply({
      type: 9,
      data: {
        custom_id: `replymodal:${id}`,
        title: `Antwort auf ${id}`.slice(0, 45),
        components: [
          {
            type: 1,
            components: [
              {
                type: 4,
                custom_id: "text",
                label: "Deine Antwort",
                style: 2,
                min_length: 2,
                max_length: 1000,
                required: true,
                placeholder: "Danke für dein Feedback! …",
              },
            ],
          },
        ],
      },
    });
  }

  const ticket = await getTicket(id);
  if (!ticket) return note("Ticket nicht gefunden (evtl. nach 90 Tagen gelöscht).");

  // Knöpfe "In Arbeit" / "Erledigt".
  if (i.type === 3 && action === "status" && value && value in STATUS) {
    ticket.status = value as TicketStatus;
    await saveTicket(ticket);
    return reply({ type: 7, data: ticketMessage(ticket) });
  }

  // Antwort aus dem Fenster speichern.
  if (i.type === 5 && action === "replymodal") {
    const text = modalValue(i.data?.components, "text")?.trim();
    if (!text) return note("Leere Antwort – nichts gespeichert.");
    const canMail = Boolean(ticket.contact) && mailConfigured();
    const entry: Ticket["replies"][number] = { text: text.slice(0, 1000), at: Date.now(), mail: canMail ? "wird_gesendet" : "keine_email" };
    ticket.replies.push(entry);
    if (ticket.status === "neu") ticket.status = "in_arbeit";
    await saveTicket(ticket);

    // Mail erst nach der Antwort an Discord senden (Discord wartet nur 3 Sekunden).
    if (canMail && i.application_id && i.token) {
      const { application_id, token } = i;
      after(async () => {
        try {
          await sendReplyMail(ticket, entry.text);
          entry.mail = "gesendet";
        } catch (e) {
          console.error("Antwort-Mail fehlgeschlagen:", e);
          entry.mail = "fehler";
        }
        await saveTicket(ticket);
        await updateInteractionMessage(application_id, token, ticket);
      });
    }
    return reply({ type: 7, data: ticketMessage(ticket) });
  }

  return note("Unbekannte Aktion.");
}
