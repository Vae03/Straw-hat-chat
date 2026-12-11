// Richtet den Discord-Server "Server von Jstn" komplett ein – über deinen Bot (Discord-API).
// Start:  node scripts/discord-setup.mjs
// Der Bot-Token wird verdeckt abgefragt und nirgends gespeichert.
import { createInterface } from "node:readline";
import sharp from "sharp";

const API = "https://discord.com/api/v10";
const SITE = "https://straw-hat-chat.vercel.app";
const GITHUB = "https://github.com/Vae03/one-piece-chat";
const GUILD_NAME = "Server von Jstn";
const NEW_NAME = "Jstn's Grand Line";

// ---------- kleine Helfer ----------
const P = {
  CREATE_INVITE: 1n << 0n, KICK: 1n << 1n, BAN: 1n << 2n, ADMIN: 1n << 3n, ADD_REACTIONS: 1n << 6n,
  VIEW_AUDIT_LOG: 1n << 7n, STREAM: 1n << 9n, VIEW: 1n << 10n, SEND: 1n << 11n, MANAGE_MESSAGES: 1n << 13n,
  EMBED_LINKS: 1n << 14n, ATTACH: 1n << 15n, HISTORY: 1n << 16n, MENTION_EVERYONE: 1n << 17n,
  EXT_EMOJIS: 1n << 18n, CONNECT: 1n << 20n, SPEAK: 1n << 21n, MUTE: 1n << 22n, DEAFEN: 1n << 23n,
  MOVE: 1n << 24n, VAD: 1n << 25n, CHANGE_NICK: 1n << 26n, MANAGE_NICKS: 1n << 27n, APP_COMMANDS: 1n << 31n,
  MANAGE_THREADS: 1n << 34n, PUBLIC_THREADS: 1n << 35n, THREAD_SEND: 1n << 38n, TIMEOUT: 1n << 40n,
};
const bits = (...l) => l.reduce((a, b) => a | b, 0n).toString();

const MEMBER = bits(P.VIEW, P.SEND, P.HISTORY, P.ADD_REACTIONS, P.EMBED_LINKS, P.ATTACH, P.EXT_EMOJIS,
  P.CONNECT, P.SPEAK, P.VAD, P.STREAM, P.CHANGE_NICK, P.APP_COMMANDS, P.PUBLIC_THREADS, P.THREAD_SEND, P.CREATE_INVITE);
const MOD = bits(P.KICK, P.TIMEOUT, P.MANAGE_MESSAGES, P.MANAGE_THREADS, P.MANAGE_NICKS, P.MUTE, P.DEAFEN,
  P.MOVE, P.VIEW_AUDIT_LOG, P.MENTION_EVERYONE);

let TOKEN = "";
async function api(method, path, body) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(API + path, {
      method,
      headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json", "X-Audit-Log-Reason": "Server-Setup" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
    if (res.status === 429) {
      const { retry_after = 1 } = await res.json().catch(() => ({}));
      await new Promise((r) => setTimeout(r, retry_after * 1000 + 250));
      continue;
    }
    if (res.status === 204) return null;
    const data = await res.json().catch(() => null);
    if (!res.ok) throw new Error(`${method} ${path} → ${res.status} ${JSON.stringify(data)}`);
    return data;
  }
  throw new Error(`${method} ${path}: zu viele Rate-Limits`);
}

function askHidden(q) {
  return new Promise((resolve) => {
    process.stdout.write(q);
    const stdin = process.stdin;
    stdin.setRawMode?.(true);
    stdin.resume();
    let s = "";
    const on = (buf) => {
      for (const ch of buf.toString("utf8")) {
        if (ch === "\r" || ch === "\n") {
          stdin.setRawMode?.(false);
          stdin.pause();
          stdin.off("data", on);
          process.stdout.write("\n");
          return resolve(s.trim());
        }
        if (ch === "\u0003") process.exit(1);
        if (ch === "\u007f" || ch === "\b") s = s.slice(0, -1);
        else s += ch;
      }
      process.stdout.write("\r" + q + "•".repeat(Math.min(s.length, 40)));
    };
    stdin.on("data", on);
  });
}
function ask(q) {
  const rl = createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((r) => rl.question(q, (a) => (rl.close(), r(a.trim()))));
}
const ok = (m) => console.log("  ✅ " + m);
const warn = (m) => console.log("  ⚠️  " + m);

// ---------- Server-Icon (eigene Zeichnung: Steuerrad + Kompass) ----------
async function iconDataUri() {
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    const x1 = 256 + Math.cos(a) * 70, y1 = 256 + Math.sin(a) * 70;
    const x2 = 256 + Math.cos(a) * 215, y2 = 256 + Math.sin(a) * 215;
    return `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#7c4a1e" stroke-width="22" stroke-linecap="round"/>
            <circle cx="${x2}" cy="${y2}" r="20" fill="#b45309" stroke="#3b1d07" stroke-width="5"/>`;
  }).join("");
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <defs>
      <radialGradient id="sea" cx="50%" cy="40%" r="70%"><stop offset="0" stop-color="#1e88c7"/><stop offset="1" stop-color="#062a47"/></radialGradient>
      <linearGradient id="gold" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fde68a"/><stop offset="1" stop-color="#d97706"/></linearGradient>
    </defs>
    <rect width="512" height="512" fill="url(#sea)"/>
    <path d="M0 400 q 64 -30 128 0 t 128 0 t 128 0 t 128 0 V512 H0 Z" fill="#0b3a5c" opacity="0.8"/>
    ${spokes}
    <circle cx="256" cy="256" r="170" fill="none" stroke="#7c4a1e" stroke-width="30"/>
    <circle cx="256" cy="256" r="170" fill="none" stroke="#a16207" stroke-width="10"/>
    <circle cx="256" cy="256" r="78" fill="#0b3a5c" stroke="url(#gold)" stroke-width="12"/>
    <path d="M256 186 L272 256 L256 326 L240 256 Z" fill="url(#gold)"/>
    <path d="M186 256 L256 240 L326 256 L256 272 Z" fill="#e2e8f0"/>
    <path d="M256 186 L272 256 L256 256 Z" fill="#ef4444"/>
    <circle cx="256" cy="256" r="12" fill="#1e293b" stroke="#fde68a" stroke-width="4"/>
  </svg>`;
  const png = await sharp(Buffer.from(svg)).png().toBuffer();
  return "data:image/png;base64," + png.toString("base64");
}

// ---------- Texte ----------
const COLORS = { gold: 0xfbbf24, sea: 0x0ea5e9, red: 0xef4444, green: 0x22c55e };

const welcome = {
  embeds: [
    {
      title: "🏴‍☠️ Willkommen auf Jstn's Grand Line!",
      color: COLORS.gold,
      description:
        "Ahoi, Pirat! Das hier ist der Heimathafen für meine Projekte – angefangen mit dem **Straw Hat Chat**: " +
        "spoilerfrei mit einer KI über One Piece quatschen, mit Weltkarte und Insel-Zusammenfassungen.\n\n" +
        "**So geht's los:**\n" +
        "1️⃣ Lies kurz die <#RULES>\n" +
        "2️⃣ Hol dir in **Kanäle & Rollen** (oben in der Kanalliste) deine Rollen\n" +
        "3️⃣ Sag Hallo in <#GENERAL>\n\n" +
        "🍖 Ideen & Wünsche → <#IDEAS>\n🐞 Fehler gefunden → <#BUGS>",
      footer: { text: "Hinweis: Inoffizielles Fan-Projekt – One Piece © Eiichiro Oda / Shueisha / Toei Animation" },
    },
  ],
  components: [
    {
      type: 1,
      components: [
        { type: 2, style: 5, label: "Straw Hat Chat öffnen", emoji: { name: "🌊" }, url: SITE },
        { type: 2, style: 5, label: "Quellcode", emoji: { name: "💻" }, url: GITHUB },
      ],
    },
  ],
};

const rules = {
  embeds: [
    {
      title: "📜 Der Piraten-Kodex",
      color: COLORS.red,
      description: [
        "**1. Respekt** – Kein Hate, keine Beleidigungen, kein Rassismus/Sexismus. Wir sind eine Crew.",
        "**2. Spoiler markieren** – Neues aus Manga/Anime nur mit ||Spoiler-Tags|| oder im passenden Kanal. Nicht jeder ist auf dem gleichen Stand!",
        "**3. Kein Spam & keine Werbung** – Keine Fremd-Einladungen, keine Massen-Pings, keine Eigenwerbung ohne Absprache.",
        "**4. Passende Kanäle** – Bugs in <#BUGS>, Ideen in <#IDEAS>, Smalltalk in <#GENERAL>.",
        "**5. Keine NSFW-/illegalen Inhalte** – Keine Raubkopie-Links, Scans oder Leaks von Manga/Anime und keine offiziellen Bilder als Emojis/Sticker.",
        "**6. Datenschutz** – Keine persönlichen Daten von dir oder anderen posten.",
        "**7. Discord-Regeln gelten** – [Community-Richtlinien](https://discord.com/guidelines) & [Nutzungsbedingungen](https://discord.com/terms).",
        "",
        "Verstöße → Verwarnung, Timeout oder Bann. Die ⚓ **Crew** entscheidet. Fragen? Schreib einfach die Crew an.",
      ].join("\n"),
    },
  ],
};

const projects = {
  embeds: [
    {
      title: "🗺️ Projekte",
      color: COLORS.sea,
      description: "Alle Projekte auf einen Blick. Neue Projekte bekommen hier ihren eigenen Eintrag und eine eigene Kategorie.",
      fields: [
        {
          name: "🍖 Straw Hat Chat  ·  🟢 Live",
          value:
            "KI-Chat über One Piece – **spoilerfrei** bis zu deiner Folge/deinem Kapitel oder mit allem Wissen inkl. Fan-Theorien. " +
            "Dazu eine **interaktive Weltkarte** mit Insel-Zusammenfassungen.\n" +
            `🌐 ${SITE}\n📰 Updates: <#OPC_UPDATES> · 💡 Ideen: <#IDEAS> · 🐞 Bugs: <#BUGS>`,
        },
        { name: "🧪 Nächstes Projekt  ·  🔒 In Planung", value: "Ideen sammeln wir im <#LAB>. Beta-Tester bekommen früh Zugang." },
      ],
    },
  ],
  components: [{ type: 1, components: [{ type: 2, style: 5, label: "Straw Hat Chat", emoji: { name: "🌊" }, url: SITE }] }],
};

const firstUpdate = {
  embeds: [
    {
      title: "🚀 Straw Hat Chat ist live!",
      color: COLORS.green,
      url: SITE,
      description: [
        "🛡️ **Spoilerfrei-Chat** – Folge/Kapitel eingeben, die KI weiß nur bis dahin Bescheid",
        "🌊 **Alles-Chat** – voller Durchblick inkl. Fan-Theorien (klar markiert) und Live-Wiki",
        "🗺️ **Weltkarte** – illustrierte Inseln, Route bis zu deinem Stand, Zusammenfassungen kurz oder ausführlich",
        "🧠 **Gedächtnis** – die KI merkt sich deine Lieblingsfigur & Co. (nur in deinem Browser)",
        "🎫 **Feedback-Tickets** – direkt auf der Seite, Antworten kommen per Mail",
        "",
        "Ohne Login, ohne Tracking-Cookies, kostenlos. Viel Spaß! 🏴‍☠️",
      ].join("\n"),
    },
  ],
};

// ---------- Ablauf ----------
async function main() {
  console.log("\n🏴‍☠️  Discord-Server-Setup für „" + GUILD_NAME + "“\n");
  TOKEN = process.env.DISCORD_BOT_TOKEN || (await askHidden("Bot-Token einfügen (wird nicht angezeigt/gespeichert): "));
  if (!TOKEN) throw new Error("Kein Token.");

  const app = await api("GET", "/oauth2/applications/@me");
  const me = await api("GET", "/users/@me");
  ok(`Angemeldet als Bot „${me.username}“`);

  const guilds = await api("GET", "/users/@me/guilds");
  const g0 = guilds.find((g) => g.name === GUILD_NAME || g.name === NEW_NAME);
  if (!g0) throw new Error(`Bot ist nicht auf „${GUILD_NAME}“.`);
  const gid = g0.id;

  // Admin-Rechte prüfen
  const perms = BigInt(g0.permissions ?? "0");
  if (!(perms & P.ADMIN)) {
    console.log("\n  Der Bot braucht für das Setup Administrator-Rechte. Öffne diesen Link, wähle deinen Server und bestätige:\n");
    console.log(`  https://discord.com/oauth2/authorize?client_id=${app.id}&scope=bot&permissions=8&guild_id=${gid}&disable_guild_select=true\n`);
    await ask("  Danach hier Enter drücken … ");
    const again = (await api("GET", "/users/@me/guilds")).find((g) => g.id === gid);
    if (!(BigInt(again?.permissions ?? "0") & P.ADMIN)) throw new Error("Bot hat immer noch keine Administrator-Rechte.");
  }
  ok("Bot hat Administrator-Rechte");

  const guild = await api("GET", `/guilds/${gid}`);
  const ownerId = guild.owner_id;
  const existing = await api("GET", `/guilds/${gid}/channels`);

  if (existing.some((c) => c.name === "📌 Willkommen")) {
    throw new Error("Der Server ist schon eingerichtet (Kategorie „📌 Willkommen“ existiert). Abbruch, damit nichts doppelt angelegt wird.");
  }

  // Standard-Kanäle von Discord aufräumen (nur auf Nachfrage)
  const defaults = existing.filter((c) => ["allgemein", "general", "Allgemein", "General", "Textkanäle", "Sprachkanäle", "Text Channels", "Voice Channels"].includes(c.name));
  if (defaults.length) {
    const a = await ask(`\n  Discords Standard-Kanäle löschen? (${defaults.map((c) => c.name).join(", ")}) – alle Nachrichten darin gehen verloren. [j/N] `);
    if (a.toLowerCase().startsWith("j")) {
      for (const c of defaults.filter((c) => c.type !== 4)) await api("DELETE", `/channels/${c.id}`);
      for (const c of defaults.filter((c) => c.type === 4)) await api("DELETE", `/channels/${c.id}`);
      ok("Standard-Kanäle entfernt");
    }
  }

  // ---- Rollen ----
  console.log("\n🎭 Rollen");
  const roles = {};
  const roleDefs = [
    ["captain", { name: "👑 Captain", color: 0xfbbf24, hoist: true, permissions: bits(P.ADMIN) }],
    ["crew", { name: "⚓ Crew", color: 0x38bdf8, hoist: true, permissions: (BigInt(MEMBER) | BigInt(MOD)).toString() }],
    ["beta", { name: "🧪 Beta-Tester", color: 0xa78bfa, hoist: false, permissions: "0", mentionable: true }],
    ["opc", { name: "🍖 Straw Hat Chat", color: 0xf97316, hoist: false, permissions: "0", mentionable: true }],
    ["ping", { name: "📣 Update-Ping", color: 0x22c55e, hoist: false, permissions: "0", mentionable: true }],
    ["pirate", { name: "🏴‍☠️ Pirat", color: 0x94a3b8, hoist: true, permissions: "0" }],
  ];
  for (const [k, def] of roleDefs) {
    roles[k] = await api("POST", `/guilds/${gid}/roles`, def);
    ok(def.name);
  }
  // @everyone: normale Mitglieder-Rechte
  await api("PATCH", `/guilds/${gid}/roles/${gid}`, { permissions: MEMBER });
  try {
    await api("PUT", `/guilds/${gid}/members/${ownerId}/roles/${roles.captain.id}`);
    ok("Du bist 👑 Captain");
  } catch (e) {
    warn("Captain-Rolle konnte nicht vergeben werden: " + e.message);
  }

  // ---- Kanäle ----
  console.log("\n📚 Kanäle");
  const E = gid; // @everyone-Rolle hat die Server-ID
  const readOnly = [{ id: E, type: 0, deny: bits(P.SEND, P.PUBLIC_THREADS), allow: bits(P.VIEW, P.HISTORY, P.ADD_REACTIONS) }];
  const hidden = (...allowRoles) => [
    { id: E, type: 0, deny: bits(P.VIEW), allow: "0" },
    ...allowRoles.map((r) => ({ id: r, type: 0, allow: bits(P.VIEW, P.SEND, P.HISTORY, P.CONNECT, P.SPEAK), deny: "0" })),
  ];
  const ch = {};
  const make = async (key, body) => {
    ch[key] = await api("POST", `/guilds/${gid}/channels`, body);
    ok((body.type === 4 ? "📁 " : "   ") + body.name);
    return ch[key];
  };

  const welcomeCat = await make("catWelcome", { name: "📌 Willkommen", type: 4 });
  await make("welcome", { name: "👋・willkommen", type: 0, parent_id: welcomeCat.id, permission_overwrites: readOnly, topic: "Start hier! 🏴‍☠️" });
  await make("rules", { name: "📜・regeln", type: 0, parent_id: welcomeCat.id, permission_overwrites: readOnly, topic: "Der Piraten-Kodex" });
  await make("news", { name: "📣・ankündigungen", type: 0, parent_id: welcomeCat.id, permission_overwrites: readOnly, topic: "Wichtige News zu allen Projekten" });
  await make("projects", { name: "🗺️・projekte", type: 0, parent_id: welcomeCat.id, permission_overwrites: readOnly, topic: "Alle Projekte im Überblick" });

  const commCat = await make("catComm", { name: "💬 Kombüse", type: 4 });
  await make("general", { name: "💬・allgemein", type: 0, parent_id: commCat.id, topic: "Smalltalk über alles 🍖" });
  await make("optalk", { name: "🏴‍☠️・one-piece-talk", type: 0, parent_id: commCat.id, topic: "Alles über One Piece – Neues aus Manga/Anime bitte mit ||Spoiler-Tags||!" });
  await make("theories", { name: "🔮・theorien", type: 0, parent_id: commCat.id, topic: "Fan-Theorien und Spekulationen – Spoiler erlaubt!" });
  await make("memes", { name: "😂・memes", type: 0, parent_id: commCat.id, rate_limit_per_user: 10 });
  await make("media", { name: "🎨・fanart-und-bilder", type: 0, parent_id: commCat.id, topic: "Eigene Fanart, Screenshots, Setups" });

  const opcCat = await make("catOpc", { name: "🍖 Straw Hat Chat", type: 4 });
  await make("opcUpdates", { name: "📰・chat-updates", type: 0, parent_id: opcCat.id, permission_overwrites: readOnly, topic: `Neue Features & Changelog · ${SITE}` });
  await make("opcTalk", { name: "🗨️・chat-diskussion", type: 0, parent_id: opcCat.id, topic: `Rund um den Straw Hat Chat · ${SITE}` });
  await make("ideas", {
    name: "💡・ideen", type: 15, parent_id: opcCat.id,
    topic: "Eine Idee pro Beitrag – stimm mit 👍 ab! Bitte vorher suchen, ob es die Idee schon gibt.",
    default_reaction_emoji: { emoji_name: "👍" },
    available_tags: [
      { name: "Chat", emoji_name: "💬" }, { name: "Karte", emoji_name: "🗺️" }, { name: "Design", emoji_name: "🎨" },
      { name: "Geplant", emoji_name: "📌", moderated: true }, { name: "Umgesetzt", emoji_name: "✅", moderated: true },
      { name: "Abgelehnt", emoji_name: "❌", moderated: true },
    ],
  });
  await make("bugs", {
    name: "🐞・bugs", type: 15, parent_id: opcCat.id,
    topic: "Ein Bug pro Beitrag: Was hast du gemacht? Was ist passiert? Handy oder PC? Screenshot hilft!",
    default_reaction_emoji: { emoji_name: "👀" },
    available_tags: [
      { name: "Handy", emoji_name: "📱" }, { name: "PC", emoji_name: "🖥️" }, { name: "Spoiler-Leak", emoji_name: "🛡️" },
      { name: "In Arbeit", emoji_name: "🔧", moderated: true }, { name: "Behoben", emoji_name: "✅", moderated: true },
    ],
  });

  const labCat = await make("catLab", { name: "🧪 Werft – neue Projekte", type: 4 });
  await make("lab", { name: "🧠・brainstorming", type: 0, parent_id: labCat.id, topic: "Ideen für neue Projekte – alles ist erlaubt!" });
  await make("beta", { name: "🧪・beta-test", type: 0, parent_id: labCat.id, permission_overwrites: hidden(roles.beta.id, roles.crew.id), topic: "Frühe Versionen testen – nur für 🧪 Beta-Tester" });

  const voiceCat = await make("catVoice", { name: "🔊 Sprachkanäle", type: 4 });
  await make("vCamp", { name: "🔥 Lagerfeuer", type: 2, parent_id: voiceCat.id });
  await make("vWatch", { name: "📺 Watch-Party", type: 2, parent_id: voiceCat.id });
  await make("vMusic", { name: "🎵 Musik-Deck", type: 2, parent_id: voiceCat.id });
  await make("vAfk", { name: "💤 AFK", type: 2, parent_id: voiceCat.id });

  const staffCat = await make("catStaff", { name: "🔒 Kapitänskajüte", type: 4, permission_overwrites: hidden(roles.crew.id) });
  await make("staff", { name: "⚓・crew-chat", type: 0, parent_id: staffCat.id, permission_overwrites: hidden(roles.crew.id) });
  await make("modlog", { name: "🛡️・mod-log", type: 0, parent_id: staffCat.id, permission_overwrites: hidden(roles.crew.id), topic: "AutoMod-Meldungen" });
  await make("devlog", { name: "🛠️・dev-log", type: 0, parent_id: staffCat.id, permission_overwrites: hidden(roles.crew.id), topic: "Notizen, Deploys, To-dos" });
  await make("bottest", { name: "🤖・bot-test", type: 0, parent_id: staffCat.id, permission_overwrites: hidden(roles.crew.id) });
  await make("vStaff", { name: "🔒 Crew-Besprechung", type: 2, parent_id: staffCat.id, permission_overwrites: hidden(roles.crew.id) });

  // ---- Server-Einstellungen ----
  console.log("\n⚙️  Server-Einstellungen");
  let icon = null;
  try {
    icon = await iconDataUri();
  } catch (e) {
    warn("Icon nicht erstellt: " + e.message);
  }
  await api("PATCH", `/guilds/${gid}`, {
    name: NEW_NAME,
    ...(icon ? { icon } : {}),
    verification_level: 2, // E-Mail bestätigt + 5 Min. Discord-Konto
    explicit_content_filter: 2, // Medien aller Mitglieder scannen
    default_message_notifications: 1, // nur Erwähnungen
    system_channel_id: ch.general.id,
    system_channel_flags: (1 << 1) | (1 << 2), // keine Boost-Meldungen und Server-Tipps
    afk_channel_id: ch.vAfk.id,
    afk_timeout: 900,
    rules_channel_id: ch.rules.id,
    public_updates_channel_id: ch.modlog.id,
    preferred_locale: "de",
    description: "Heimathafen für Jstn's Projekte – Straw Hat Chat & mehr 🏴‍☠️",
  });
  ok(`Name „${NEW_NAME}“, Icon, Sicherheit (Verifizierung „Mittel“, Medienfilter), AFK-Kanal`);

  // Community aktivieren (für Ankündigungs-Kanäle, Willkommensbildschirm, Onboarding)
  try {
    await api("PATCH", `/guilds/${gid}`, { features: ["COMMUNITY"], rules_channel_id: ch.rules.id, public_updates_channel_id: ch.modlog.id });
    ok("Community-Funktionen aktiviert");
    for (const k of ["news", "opcUpdates"]) {
      try {
        await api("PATCH", `/channels/${ch[k].id}`, { type: 5 });
      } catch (e) {
        warn(`${ch[k].name} bleibt normaler Kanal: ${e.message}`);
      }
    }
    ok("Ankündigungs-Kanäle (folgbar)");
  } catch (e) {
    warn("Community konnte nicht aktiviert werden: " + e.message);
  }

  // ---- Nachrichten ----
  console.log("\n📝 Nachrichten");
  const fill = (msg) =>
    JSON.parse(
      JSON.stringify(msg)
        .replaceAll("<#RULES>", `<#${ch.rules.id}>`).replaceAll("<#GENERAL>", `<#${ch.general.id}>`)
        .replaceAll("<#IDEAS>", `<#${ch.ideas.id}>`).replaceAll("<#BUGS>", `<#${ch.bugs.id}>`)
        .replaceAll("<#OPC_UPDATES>", `<#${ch.opcUpdates.id}>`).replaceAll("<#LAB>", `<#${ch.lab.id}>`),
    );
  for (const [k, msg] of [["welcome", welcome], ["rules", rules], ["projects", projects], ["opcUpdates", firstUpdate]]) {
    const m = await api("POST", `/channels/${ch[k].id}/messages`, { ...fill(msg), allowed_mentions: { parse: [] } });
    try {
      await api("PUT", `/channels/${ch[k].id}/pins/${m.id}`);
    } catch {
      /* egal */
    }
    ok(ch[k].name);
  }

  // ---- AutoMod ----
  console.log("\n🛡️  AutoMod");
  const exempt = { exempt_roles: [roles.captain.id, roles.crew.id] };
  const alert = { type: 2, metadata: { channel_id: ch.modlog.id } };
  const rulesAM = [
    { name: "Spam-Schutz", event_type: 1, trigger_type: 3, actions: [{ type: 1 }, alert] },
    { name: "Massen-Pings", event_type: 1, trigger_type: 5, trigger_metadata: { mention_total_limit: 5, mention_raid_protection_enabled: true }, actions: [{ type: 1 }, alert, { type: 3, metadata: { duration_seconds: 600 } }] },
    { name: "Beleidigungen & Anstößiges", event_type: 1, trigger_type: 4, trigger_metadata: { presets: [1, 2, 3] }, actions: [{ type: 1, metadata: { custom_message: "Bitte bleib respektvoll 🏴‍☠️" } }, alert] },
    { name: "Fremde Einladungen", event_type: 1, trigger_type: 1, trigger_metadata: { regex_patterns: ["(discord\\.gg|discord(app)?\\.com/invite)/[a-z0-9-]+"] }, actions: [{ type: 1, metadata: { custom_message: "Einladungen zu anderen Servern sind hier nicht erlaubt." } }, alert] },
  ];
  for (const r of rulesAM) {
    try {
      await api("POST", `/guilds/${gid}/auto-moderation/rules`, { ...r, enabled: true, ...exempt });
      ok(r.name);
    } catch (e) {
      warn(`${r.name}: ${e.message}`);
    }
  }

  // ---- Willkommensbildschirm ----
  try {
    await api("PATCH", `/guilds/${gid}/welcome-screen`, {
      enabled: true,
      description: "Heimathafen für Jstn's Projekte – starte hier 🏴‍☠️",
      welcome_channels: [
        { channel_id: ch.rules.id, description: "Lies den Piraten-Kodex", emoji_name: "📜" },
        { channel_id: ch.projects.id, description: "Alle Projekte im Überblick", emoji_name: "🗺️" },
        { channel_id: ch.general.id, description: "Sag Hallo!", emoji_name: "👋" },
        { channel_id: ch.ideas.id, description: "Wünsch dir Features", emoji_name: "💡" },
        { channel_id: ch.bugs.id, description: "Fehler melden", emoji_name: "🐞" },
      ],
    });
    ok("Willkommensbildschirm");
  } catch (e) {
    warn("Willkommensbildschirm: " + e.message);
  }

  // ---- Onboarding: Rollen selbst wählen (ohne extra Bot) ----
  try {
    const visibleDefaults = ["welcome", "rules", "news", "projects", "general", "optalk", "theories", "memes", "opcUpdates", "opcTalk", "ideas", "bugs"].map((k) => ch[k].id);
    await api("PUT", `/guilds/${gid}/onboarding`, {
      enabled: true,
      mode: 0,
      default_channel_ids: visibleDefaults,
      prompts: [
        {
          type: 0, title: "Was interessiert dich?", single_select: false, required: false, in_onboarding: true,
          options: [
            { title: "Straw Hat Chat", description: "Alles rund um das Projekt", emoji: { name: "🍖" }, role_ids: [roles.opc.id], channel_ids: [] },
            { title: "Update-Pings", description: "Werde bei neuen Features erwähnt", emoji: { name: "📣" }, role_ids: [roles.ping.id], channel_ids: [] },
            { title: "Beta-Tester", description: "Neue Sachen vorab testen", emoji: { name: "🧪" }, role_ids: [roles.beta.id], channel_ids: [ch.beta.id] },
          ],
        },
        {
          type: 0, title: "Wo bist du gerade in One Piece?", single_select: true, required: false, in_onboarding: true,
          options: [
            { title: "Ich schaue den Anime", description: "Bitte keine Manga-Spoiler!", emoji: { name: "📺" }, role_ids: [roles.pirate.id], channel_ids: [] },
            { title: "Ich lese den Manga", description: "Auf dem neuesten Stand", emoji: { name: "📖" }, role_ids: [roles.pirate.id], channel_ids: [ch.theories.id] },
            { title: "Ich bin neu dabei", description: "Gerade erst angefangen", emoji: { name: "🌱" }, role_ids: [roles.pirate.id], channel_ids: [] },
          ],
        },
      ],
    });
    ok("Onboarding (Rollen-Auswahl beim Beitreten)");
  } catch (e) {
    warn("Onboarding: " + e.message);
  }

  // ---- Einladung ----
  try {
    const inv = await api("POST", `/channels/${ch.welcome.id}/invites`, { max_age: 0, max_uses: 0, unique: false });
    console.log(`\n🔗 Dauerhafte Einladung: https://discord.gg/${inv.code}`);
  } catch (e) {
    warn("Einladung: " + e.message);
  }

  console.log("\n🎉 Fertig! Tipp: Dem Bot kannst du das Administrator-Recht jetzt wieder entziehen (Servereinstellungen → Rollen → Bot-Rolle).\n");
}

main().catch((e) => {
  console.error("\n❌ Fehler: " + e.message + "\n");
  process.exit(1);
});
