# One-Piece Chat

Website zum Chatten mit einer KI über One Piece – mit drei Tabs:

1. **🛡️ Spoilerfrei** – du gibst deine aktuelle Anime-Folge oder dein Manga-Kapitel ein, und die KI antwortet nur mit dem Wissen bis dahin.
3. **🗺️ Karte** – selbst gezeichnete Weltkarte mit der Route der Strohhüte, wahlweise bis zur eigenen Folge begrenzt. Klick auf eine Insel zeigt eine kurze oder ausführliche Zusammenfassung.
2. **🌊 Alles (mit Spoilern)** – Chat mit allen Infos aus Manga und Anime bis zum aktuellen Stand (die KI schlägt dafür im aktuellen [One Piece Wiki](https://onepiece.fandom.com) nach). Fan-Theorien werden als solche gekennzeichnet.

Die KI ist **Google Gemini** über das kostenlose Kontingent der Gemini API.

## Einrichten

1. Kostenlosen API-Key holen: https://aistudio.google.com/apikey
2. `.env.example` nach `.env.local` kopieren und den Key eintragen.
3. Starten:

```bash
npm install
npm run dev
```

Dann http://localhost:3000 öffnen.

## Aufbau

- `src/app/page.tsx` – Oberfläche mit den zwei Tabs
- `src/components/Chat.tsx` – Chatfenster
- `src/app/api/chat/route.ts` – KI-Anfrage (Spoiler-Regeln und Prompt)
- `src/lib/wiki.ts` – kostenloser Zugriff aufs One Piece Wiki
- `src/components/WorldMap.tsx`, `src/components/IslandPanel.tsx` – interaktive Karte
- `src/lib/islands.ts` – Inseln, Route und Folgenbereiche
- `src/app/api/summary/route.ts` – Insel-Zusammenfassungen (kurz/ausführlich)
- `src/lib/arcs.ts` – Arc-Grenzen (Folgen/Kapitel) für den Spoilerschutz
