# 🏴‍☠️ One-Piece Chat

**Chatte mit einer KI über One Piece – ganz ohne Spoiler oder mit allem, was es gibt.**

👉 **Live:** https://one-piece-chat-peach.vercel.app

![Spoilerfreier Chat bei Folge 300](docs/chat-spoilerfrei.jpg)

## Funktionen

| Tab | Was er macht |
|---|---|
| 🛡️ **Spoilerfrei** | Du gibst deine aktuelle **Anime-Folge** oder dein **Manga-Kapitel** ein. Die KI kennt nur, was bis dahin passiert ist – auch innerhalb des laufenden Arcs. |
| 🌊 **Alles** | Chat mit dem kompletten Wissen aus Manga und Anime bis zum aktuellen Stand. Die KI schlägt dafür live im One Piece Wiki nach. **Fan-Theorien werden klar als solche gekennzeichnet.** |
| 🗺️ **Karte** | Interaktive Weltkarte mit der Route der Strohhüte – bis zu deinem Stand oder ohne Begrenzung. Klick auf eine Insel für eine **kurze** (≤ 20 Sätze) oder **ausführliche** Zusammenfassung inkl. Folgenangaben. |

![Interaktive Karte](docs/karte.jpg)

### So funktioniert der Spoilerschutz

1. Anhand deiner Folge/deines Kapitels wird der aktuelle Arc bestimmt (`src/lib/arcs.ts`).
2. Abgeschlossene Arcs darf die KI frei erklären.
3. Für den **laufenden Arc** lädt der Server die Kurzfassungen aller Folgen/Kapitel bis zu deinem Stand aus dem One Piece Wiki. Nur was dort steht, gilt als „schon passiert“.
4. Im spoilerfreien Modus hat die KI keinen Zugriff aufs Wiki – damit keine späteren Infos hereinrutschen.

> Eine KI kann sich trotzdem mal vertun. Ganz ohne Restrisiko ist das nicht.

## Technik

- **[Next.js](https://nextjs.org)** (App Router) + **Tailwind CSS**
- **[AI SDK](https://ai-sdk.dev)** mit **Google Gemini** (`gemini-3.5-flash-lite`, kostenloses Kontingent)
- **One Piece Wiki** ([onepiece.fandom.com](https://onepiece.fandom.com)) über die freie MediaWiki-API
- **react-zoom-pan-pinch** für die Karte (Zoom, Verschieben, Touch)
- **Vercel**: Hosting, Web Analytics, Speed Insights und **BotID** (schützt die KI-Schnittstellen vor Bots)

## Selbst starten

Voraussetzung: Node.js 22 oder neuer.

```bash
git clone https://github.com/Vae03/one-piece-chat.git
cd one-piece-chat
npm install
cp .env.example .env.local   # dann den Key eintragen
npm run dev
```

Dann http://localhost:3000 öffnen.

| Variable | Pflicht | Beschreibung |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | ja | Kostenloser Key von [Google AI Studio](https://aistudio.google.com/apikey) |
| `GEMINI_MODEL` | nein | Anderes Gemini-Modell (Standard: `gemini-3.5-flash-lite`) |

**Auf Vercel veröffentlichen:** `vercel link`, dann `vercel env add GOOGLE_GENERATIVE_AI_API_KEY production` und `vercel deploy --prod`.

## Limits (kostenlos)

- **Gemini Free Tier:** Flash Lite erlaubt ca. 500 Anfragen pro Tag (Reset 9:00 Uhr deutscher Zeit). Eine Chat-Frage kostet 1 Anfrage, im Tab „Alles“ 2–4. Verbrauch: Google AI Studio → *Ratenbegrenzung*.
- Insel-Zusammenfassungen werden zwischengespeichert – erneutes Anklicken kostet nichts.

## Projektstruktur

```
src/
├─ app/page.tsx              # Oberfläche mit den drei Tabs
├─ app/api/chat/route.ts     # Chat (Spoiler-Regeln, Wiki-Tools)
├─ app/api/summary/route.ts  # Insel-Zusammenfassungen
├─ components/               # Chat, WorldMap (SVG-Karte), IslandPanel
├─ lib/arcs.ts               # Arc-Grenzen (Folgen/Kapitel)
├─ lib/islands.ts            # Inseln, Route, Folgenbereiche
├─ lib/summaries.ts, wiki.ts # Zugriff aufs One Piece Wiki
└─ lib/bot.ts                # BotID-Prüfung
```

## Hinweise

- Inoffizielles Fan-Projekt. *One Piece* © Eiichiro Oda / Shueisha / Toei Animation. Keine Verbindung zu den Rechteinhabern.
- Die Karte ist selbst gezeichnet und **schematisch** – die Lage der Inseln ist nicht maßstabsgetreu.
- Inhalte stammen aus dem [One Piece Wiki](https://onepiece.fandom.com) (Lizenz CC BY-SA) und werden von einer KI zusammengefasst.
