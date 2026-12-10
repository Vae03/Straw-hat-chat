// Schickt Feedback-Tickets als Direktnachricht (DM) über einen Discord-Bot.
// Benötigt: DISCORD_BOT_TOKEN (Secret) und DISCORD_USER_ID (deine Discord-User-ID).
// Der Bot muss mit dir einen gemeinsamen Server haben, damit er dir schreiben darf.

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

export type Ticket = {
  id: string;
  category: string;
  message: string;
  contact?: string;
  context: string;
};

const COLORS: Record<string, number> = {
  "🐞 Fehler": 0xef4444,
  "💡 Idee": 0xfbbf24,
  "📖 Falsche Info / Spoiler": 0x38bdf8,
  "💬 Sonstiges": 0x94a3b8,
};

export async function sendTicket(t: Ticket) {
  if (!dmChannelId) {
    const ch = await discord("/users/@me/channels", { recipient_id: process.env.DISCORD_USER_ID });
    dmChannelId = ch.id as string;
  }
  await discord(`/channels/${dmChannelId}/messages`, {
    // Keine @everyone/@user-Pings aus Nutzertext zulassen.
    allowed_mentions: { parse: [] },
    embeds: [
      {
        title: `🎫 Neues Ticket ${t.id}`,
        color: COLORS[t.category] ?? 0x94a3b8,
        description: t.message,
        fields: [
          { name: "Kategorie", value: t.category, inline: true },
          { name: "Kontakt", value: t.contact || "—", inline: true },
          { name: "Kontext", value: t.context || "—", inline: false },
        ],
        footer: { text: "One-Piece Chat · Feedback" },
        timestamp: new Date().toISOString(),
      },
    ],
  });
}
