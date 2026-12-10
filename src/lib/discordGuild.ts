// Server-Buttons: Regeln akzeptieren (schaltet alle Kanäle frei) und Rollen selbst wählen.
// Läuft komplett über den Interactions-Endpoint – kein dauerhaft laufender Bot nötig.

const API = "https://discord.com/api/v10";

/** Rolle, die man durch "Regeln akzeptieren" bekommt. */
export const MEMBER_ROLE = "🏴‍☠️ Pirat";

/** Rollen, die man sich in #rollen selbst geben/nehmen darf (custom_id → Rollenname). */
export const SELF_ROLES: Record<string, string> = {
  opc: "🍖 One-Piece Chat",
  ping: "📣 Update-Ping",
  beta: "🧪 Beta-Tester",
  anime: "📺 Anime-Schauer",
  manga: "📖 Manga-Leser",
};

async function bot(method: string, path: string) {
  const res = await fetch(API + path, {
    method,
    headers: { Authorization: `Bot ${process.env.DISCORD_BOT_TOKEN}`, "X-Audit-Log-Reason": "Selbst gewählt per Button" },
  });
  if (!res.ok && res.status !== 204) throw new Error(`Discord ${method} ${path}: ${res.status} ${await res.text()}`);
  return res.status === 204 ? null : res.json();
}

// Rollen-IDs nach Name zwischenspeichern (10 Minuten).
let cache: { at: number; guild: string; byName: Map<string, string> } | null = null;
async function roleId(guildId: string, name: string) {
  if (!cache || cache.guild !== guildId || Date.now() - cache.at > 600_000) {
    const roles = (await bot("GET", `/guilds/${guildId}/roles`)) as { id: string; name: string }[];
    cache = { at: Date.now(), guild: guildId, byName: new Map(roles.map((r) => [r.name, r.id])) };
  }
  return cache.byName.get(name) ?? null;
}

type Member = { user?: { id: string }; roles?: string[] };

/** Verarbeitet "verify" und "role:<key>". Gibt den Text für die (nur für den Nutzer sichtbare) Antwort zurück. */
export async function handleGuildButton(guildId: string, member: Member, customId: string): Promise<string> {
  const userId = member.user?.id;
  if (!userId) return "Das hat nicht geklappt.";
  const has = new Set(member.roles ?? []);

  if (customId === "verify") {
    const rid = await roleId(guildId, MEMBER_ROLE);
    if (!rid) return "Die Mitglieder-Rolle fehlt – sag bitte der Crew Bescheid.";
    if (has.has(rid)) return "Du bist schon an Bord! 🏴‍☠️";
    await bot("PUT", `/guilds/${guildId}/members/${userId}/roles/${rid}`);
    return "✅ **Willkommen an Bord, Pirat!** Alle Kanäle sind jetzt freigeschaltet. Hol dir in **#rollen** noch deine Rollen. 🏴‍☠️";
  }

  if (customId.startsWith("role:")) {
    const name = SELF_ROLES[customId.slice(5)];
    if (!name) return "Unbekannte Rolle.";
    const rid = await roleId(guildId, name);
    if (!rid) return `Die Rolle „${name}“ gibt es nicht (mehr).`;
    if (has.has(rid)) {
      await bot("DELETE", `/guilds/${guildId}/members/${userId}/roles/${rid}`);
      return `➖ Rolle **${name}** entfernt.`;
    }
    await bot("PUT", `/guilds/${guildId}/members/${userId}/roles/${rid}`);
    return `➕ Rolle **${name}** hinzugefügt.`;
  }

  return "Unbekannter Button.";
}
