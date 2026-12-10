// Schickt Feedback-Tickets als Direktnachricht (DM) über einen Discord-Bot – mit Knöpfen
// zum Antworten und Status ändern (verarbeitet in /api/discord/interactions).
// Benötigt: DISCORD_BOT_TOKEN (Secret), DISCORD_USER_ID, DISCORD_PUBLIC_KEY.
// Der Bot muss mit dir einen gemeinsamen Server haben, damit er dir schreiben darf.
import type { Ticket, TicketStatus } from "@/lib/tickets";

const API = "https://discord.com/api/v10";

export const discordConfigured = () =>
  Boolean(process.env.DISCORD_BOT_TOKEN && process.env.DISCORD_USER_ID);

async function discord(path: string, body: unknown) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: {
      Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Discord ${path}: ${res.status} ${await res.text()}`);
  return res.json();
}

// DM-Kanal-ID merken (spart eine Anfrage pro Ticket).
let dmChannelId: string | null = null;

export const STATUS: Record<TicketStatus, { label: string; color: number }> = {
  neu: { label: "🆕 Neu", color: 0xfbbf24 },
  in_arbeit: { label: "🔧 In Arbeit", color: 0x38bdf8 },
  erledigt: { label: "✅ Erledigt", color: 0x22c55e },
};

const MAIL_LABEL = {
  wird_gesendet: "📨 Mail wird gesendet …",
  gesendet: "📧 per Mail gesendet",
  fehler: "⚠️ Mail fehlgeschlagen",
  keine_email: "nur auf der Seite (keine E-Mail)",
} as const;

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + "…" : s);

/** Embed + Knöpfe für ein Ticket (auch zum Aktualisieren nach Klicks). */
export function ticketMessage(t: Ticket) {
  const fields = [
    { name: "Kategorie", value: t.category, inline: true },
    { name: "Status", value: STATUS[t.status].label, inline: true },
    { name: "📧 E-Mail", value: t.contact || "— (keine Antwort möglich)", inline: true },
    { name: "Kontext", value: t.context || "—", inline: false },
  ];
  t.replies.forEach((r, i) =>
    fields.push({
      name: `💬 Deine Antwort${t.replies.length > 1 ? ` ${i + 1}` : ""} · ${MAIL_LABEL[r.mail ?? "keine_email"]}`,
      value: cut(r.text, 1000),
      inline: false,
    }),
  );
  return {
    // Keine @everyone/@user-Pings aus Nutzertext zulassen.
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: `🎫 Ticket ${t.id}`,
        color: STATUS[t.status].color,
        description: cut(t.message, 3500),
        fields,
        footer: { text: "One-Piece Chat · Feedback" },
        timestamp: new Date(t.createdAt).toISOString(),
      },
    ],
    components: [
      {
        type: 1,
        components: [
          { type: 2, style: 1, label: "Antworten", emoji: { name: "💬" }, custom_id: `reply:${t.id}` },
          { type: 2, style: 2, label: "In Arbeit", emoji: { name: "🔧" }, custom_id: `status:${t.id}:in_arbeit`, disabled: t.status === "in_arbeit" },
          { type: 2, style: 3, label: "Erledigt", emoji: { name: "✅" }, custom_id: `status:${t.id}:erledigt`, disabled: t.status === "erledigt" },
        ],
      },
    ],
  };
}

/** Die Ticket-Nachricht nach einer Interaktion nachträglich aktualisieren (Interaction-Token, 15 Min. gültig). */
export async function updateInteractionMessage(applicationId: string, token: string, t: Ticket) {
  const res = await fetch(`${API}/webhooks/${applicationId}/${token}/messages/@original`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(ticketMessage(t)),
  });
  if (!res.ok) console.error("Discord-Update fehlgeschlagen:", res.status, await res.text());
}

export async function sendTicket(t: Ticket) {
  if (!dmChannelId) {
    const ch = await discord("/users/@me/channels", { recipient_id: process.env.DISCORD_USER_ID });
    dmChannelId = ch.id as string;
  }
  await discord(`/channels/${dmChannelId}/messages`, ticketMessage(t));
}
