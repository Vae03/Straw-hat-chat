// Regel-Bestätigung + Rollen-Buttons für "Jstn's Grand Line".
// Vorher: node scripts/discord-setup.mjs   ·   Start: node scripts/discord-verify.mjs
// Neue Mitglieder sehen nur #willkommen und #regeln. Klick auf "✅ Regeln akzeptieren" → Rolle 🏴‍☠️ Pirat → alles sichtbar.
// Die Klicks verarbeitet die Website (/api/discord/interactions).

const API = "https://discord.com/api/v10";
const NAMES = ["Jstn's Grand Line", "Server von Jstn"];

const P = {
  CREATE_INVITE: 1n << 0n, ADMIN: 1n << 3n, ADD_REACTIONS: 1n << 6n, STREAM: 1n << 9n, VIEW: 1n << 10n,
  SEND: 1n << 11n, EMBED_LINKS: 1n << 14n, ATTACH: 1n << 15n, HISTORY: 1n << 16n, EXT_EMOJIS: 1n << 18n,
  CONNECT: 1n << 20n, SPEAK: 1n << 21n, VAD: 1n << 25n, CHANGE_NICK: 1n << 26n, APP_COMMANDS: 1n << 31n,
  PUBLIC_THREADS: 1n << 35n, THREAD_SEND: 1n << 38n,
};
const bits = (...l) => l.reduce((a, b) => a | b, 0n).toString();
const MEMBER = bits(P.VIEW, P.SEND, P.HISTORY, P.ADD_REACTIONS, P.EMBED_LINKS, P.ATTACH, P.EXT_EMOJIS,
  P.CONNECT, P.SPEAK, P.VAD, P.STREAM, P.CHANGE_NICK, P.APP_COMMANDS, P.PUBLIC_THREADS, P.THREAD_SEND, P.CREATE_INVITE);
// Unbestätigte: nichts sehen (außer wo explizit erlaubt), Nickname ändern ist ok.
const EVERYONE = bits(P.CHANGE_NICK);

let TOKEN = "";
async function api(method, path, body) {
  for (let attempt = 0; attempt < 6; attempt++) {
    const res = await fetch(API + path, {
      method,
      headers: { Authorization: `Bot ${TOKEN}`, "Content-Type": "application/json", "X-Audit-Log-Reason": "Regel-Bestätigung einrichten" },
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
  throw new Error("zu viele Rate-Limits");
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
const ok = (m) => console.log("  ✅ " + m);
const warn = (m) => console.log("  ⚠️  " + m);

async function main() {
  console.log("\n🏴‍☠️  Regel-Bestätigung & Rollen-Buttons\n");
  TOKEN = process.env.DISCORD_BOT_TOKEN || (await askHidden("Bot-Token einfügen (wird nicht angezeigt/gespeichert): "));
  const guilds = await api("GET", "/users/@me/guilds");
  const g = guilds.find((x) => NAMES.includes(x.name));
  if (!g) throw new Error("Server nicht gefunden.");
  if (!(BigInt(g.permissions ?? "0") & P.ADMIN)) throw new Error("Der Bot braucht dafür noch Administrator-Rechte.");
  const gid = g.id;
  ok(`Server „${g.name}“`);

  const roles = await api("GET", `/guilds/${gid}/roles`);
  const channels = await api("GET", `/guilds/${gid}/channels`);
  const byName = (n) => channels.find((c) => c.name === n);
  const role = (n) => roles.find((r) => r.name === n);

  const pirate = role("🏴‍☠️ Pirat");
  if (!pirate) throw new Error("Rolle „🏴‍☠️ Pirat“ fehlt – zuerst discord-setup.mjs ausführen.");
  const welcome = byName("👋・willkommen");
  const rules = byName("📜・regeln");
  const catWelcome = byName("📌 Willkommen");
  if (!welcome || !rules || !catWelcome) throw new Error("Kanäle aus dem Setup nicht gefunden.");

  // 1) Onboarding aus (verlangt viele für alle sichtbare Kanäle – passt nicht zur Sperre)
  try {
    const ob = await api("GET", `/guilds/${gid}/onboarding`);
    await api("PUT", `/guilds/${gid}/onboarding`, { ...ob, enabled: false });
    ok("Onboarding deaktiviert (ersetzt durch Buttons)");
  } catch (e) {
    warn("Onboarding: " + e.message);
  }

  // 2) Zusätzliche Rollen für Anime/Manga
  for (const [name, color] of [["📺 Anime-Schauer", 0xf472b6], ["📖 Manga-Leser", 0x60a5fa]]) {
    if (!role(name)) {
      roles.push(await api("POST", `/guilds/${gid}/roles`, { name, color, permissions: "0", mentionable: false }));
      ok("Rolle " + name);
    }
  }

  // 3) Rechte: Pirat = normales Mitglied, @everyone = sieht nichts
  await api("PATCH", `/guilds/${gid}/roles/${pirate.id}`, { permissions: MEMBER });
  await api("PATCH", `/guilds/${gid}/roles/${gid}`, { permissions: EVERYONE });
  ok("@everyone sieht nichts mehr, 🏴‍☠️ Pirat sieht alles");

  // 4) #willkommen und #regeln für alle sichtbar (nur lesen)
  const publicRead = { type: 0, allow: bits(P.VIEW, P.HISTORY), deny: bits(P.SEND, P.ADD_REACTIONS, P.PUBLIC_THREADS) };
  for (const c of [catWelcome, welcome, rules]) {
    await api("PUT", `/channels/${c.id}/permissions/${gid}`, publicRead);
  }
  // ankündigungen/projekte in derselben Kategorie: nur für Piraten
  for (const n of ["📣・ankündigungen", "🗺️・projekte"]) {
    const c = byName(n);
    if (c) await api("PUT", `/channels/${c.id}/permissions/${gid}`, { type: 0, allow: "0", deny: bits(P.VIEW, P.SEND, P.PUBLIC_THREADS) });
  }
  ok("#willkommen und #regeln für alle lesbar");

  // 5) Kanal #rollen (nur für Piraten)
  let rolesCh = byName("🎭・rollen");
  if (!rolesCh) {
    rolesCh = await api("POST", `/guilds/${gid}/channels`, {
      name: "🎭・rollen", type: 0, parent_id: catWelcome.id, topic: "Rollen per Klick holen oder abgeben",
      permission_overwrites: [{ id: gid, type: 0, allow: "0", deny: bits(P.VIEW, P.SEND, P.PUBLIC_THREADS) }],
      position: 2,
    });
    ok("Kanal #🎭・rollen");
  }

  // 6) Button unter den Regeln
  await api("POST", `/channels/${rules.id}/messages`, {
    embeds: [{
      color: 0x22c55e,
      title: "⚓ Bereit, an Bord zu gehen?",
      description: "Hast du den Kodex gelesen? Dann klick auf den grünen Button – danach siehst du den ganzen Server. 🏴‍☠️",
    }],
    components: [{ type: 1, components: [{ type: 2, style: 3, label: "Regeln akzeptieren", emoji: { name: "✅" }, custom_id: "verify" }] }],
  });
  ok("Button „✅ Regeln akzeptieren“ in #regeln");

  // 7) Rollen-Buttons
  await api("POST", `/channels/${rolesCh.id}/messages`, {
    embeds: [{
      color: 0xfbbf24,
      title: "🎭 Hol dir deine Rollen",
      description: [
        "Klick auf einen Button, um die Rolle zu bekommen – nochmal klicken nimmt sie wieder weg.",
        "",
        "🍖 **Straw Hat Chat** – du interessierst dich fürs Projekt",
        "📣 **Update-Ping** – werde bei neuen Features erwähnt",
        "🧪 **Beta-Tester** – neue Sachen vorab testen (schaltet #beta-test frei)",
        "📺 **Anime-Schauer** / 📖 **Manga-Leser** – damit alle wissen, wie spoiler-sicher sie mit dir reden müssen",
      ].join("\n"),
    }],
    components: [
      { type: 1, components: [
        { type: 2, style: 2, label: "Straw Hat Chat", emoji: { name: "🍖" }, custom_id: "role:opc" },
        { type: 2, style: 2, label: "Update-Ping", emoji: { name: "📣" }, custom_id: "role:ping" },
        { type: 2, style: 2, label: "Beta-Tester", emoji: { name: "🧪" }, custom_id: "role:beta" },
      ] },
      { type: 1, components: [
        { type: 2, style: 2, label: "Anime-Schauer", emoji: { name: "📺" }, custom_id: "role:anime" },
        { type: 2, style: 2, label: "Manga-Leser", emoji: { name: "📖" }, custom_id: "role:manga" },
      ] },
    ],
  });
  ok("Rollen-Buttons in #rollen");

  // 8) Willkommens-Text anpassen
  try {
    const msgs = await api("GET", `/channels/${welcome.id}/messages?limit=10`);
    const mine = msgs.find((m) => m.author?.bot && m.embeds?.length);
    if (mine) {
      const embed = { ...mine.embeds[0] };
      embed.description = embed.description
        .replace(/1️⃣[^\n]*\n2️⃣[^\n]*\n3️⃣[^\n]*/, `1️⃣ Lies den Kodex in <#${rules.id}>\n2️⃣ Klick dort auf **✅ Regeln akzeptieren** – dann siehst du alles\n3️⃣ Hol dir in <#${rolesCh.id}> deine Rollen und sag Hallo!`);
      await api("PATCH", `/channels/${welcome.id}/messages/${mine.id}`, { embeds: [embed] });
      ok("Willkommens-Nachricht aktualisiert");
    }
  } catch (e) {
    warn("Willkommens-Nachricht: " + e.message);
  }

  console.log("\n🎉 Fertig! Wichtig: Der Bot braucht weiterhin das Recht „Rollen verwalten“, damit die Buttons funktionieren.\n");
}

main().catch((e) => {
  console.error("\n❌ Fehler: " + e.message + "\n");
  process.exit(1);
});
