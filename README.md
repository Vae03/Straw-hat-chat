<div align="center">

<a href="https://straw-hat-chat.vercel.app"><img src="docs/banner.png" alt="Straw Hat Chat – der spoilerfreie Fan-Chat zu One Piece" width="100%"></a>

### Du bist bei Folge 400 und willst wissen, wie stark Ruffy gerade ist –<br>ohne dass dir jemand Marineford spoilert?

**Straw Hat Chat** ist eine KI, die One Piece genau bis zu **deiner** Folge kennt. Keinen Schritt weiter.

<br>

[![Jetzt lossegeln](https://img.shields.io/badge/⛵_Jetzt_lossegeln-straw--hat--chat.vercel.app-f59e0b?style=for-the-badge&labelColor=0b3a5c)](https://straw-hat-chat.vercel.app)
[![Discord](https://img.shields.io/badge/Discord-Crew_beitreten-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/7WrCY7cTYN)

![Kostenlos](https://img.shields.io/badge/kostenlos-ohne_Anmeldung-22c55e?style=flat-square)
![Sprachen](https://img.shields.io/badge/🌍_9_Sprachen-de_·_en_·_es_·_fr_·_it_·_pt_·_pl_·_tr_·_ja-0ea5e9?style=flat-square)
![Keine Werbung](https://img.shields.io/badge/Werbung-keine-ef4444?style=flat-square)

</div>

<br>

## 🛡️ Spoilerfrei – bis zur letzten Folge, die du gesehen hast

Stell im **Log Pose** deine Anime-Folge oder dein Manga-Kapitel ein. Ab dann weiß die KI alles, was du schon kennst – Kopfgelder, Teufelsfrüchte, wer wen besiegt hat – und **nichts**, was danach kommt. Auch mitten im laufenden Arc.

<p align="center"><img src="docs/chat.jpg" alt="Spoilerfreier Chat bei Folge 400" width="90%"></p>

> 💬 *„Wer ist bisher der stärkste Gegner?“* · *„Welche Teufelsfrüchte kenne ich schon?“* · *„Fass mir den aktuellen Arc zusammen“*

## 🌊 Alles – volle Spoiler, Theorien & Wiki-Wissen

Schon durch mit allem? Im Modus **Alles** kennt die KI den kompletten Stand aus Manga und Anime, schlägt live im One Piece Wiki nach und diskutiert mit dir Fan-Theorien – klar markiert, was Theorie ist und was Kanon.

## 🗺️ Seekarte – die ganze Reise auf einen Blick

Eine handgezeichnete Weltkarte mit allen Inseln der Grand Line und der Neuen Welt.

<p align="center"><img src="docs/karte.jpg" alt="Seekarte mit Routen und Kaiser-Gebieten" width="90%"></p>

- 🧭 **16 Routen** – Ruffy, Zorro, Nami, Lysop, Sanji, Chopper, Robin, Franky, Brook, Jinbei, die Flying Lamb, die Thousand Sunny, Shanks, Whitebeard, Ace und Buggy
- 💰 **Kopfgelder & Beinamen**, die mit deinem Stand mitwachsen
- 👑 **Gebiete der Kaiser** zum Ein- und Ausblenden
- 🏝️ **Klick auf eine Insel** → kurze oder ausführliche Zusammenfassung, natürlich auch spoilerfrei

## ✨ Und sonst so

| | |
|---|---|
| 🧠 **Gedächtnis** | Die KI merkt sich, was du ihr über dich erzählst – deine Lieblingsfigur, deine Theorien. Gespeichert nur in deinem Browser. |
| 📱 **Als App** | Auf dem Handy „Zum Startbildschirm hinzufügen“ – fertig ist die Straw-Hat-App. |
| 🌍 **9 Sprachen** | Die KI antwortet in deiner Sprache. |
| 🔒 **Kein Konto, kein Tracking** | Keine Anmeldung, keine Tracking-Cookies, keine Werbung. |

<br>

<div align="center">

## 🏴‍☠️ Komm an Bord

**[Straw Hat Chat öffnen](https://straw-hat-chat.vercel.app)** · **[Discord-Crew](https://discord.gg/7WrCY7cTYN)** · **[Spendier mir ein Fleisch 🍖](https://paypal.me/jstn1903)**

</div>

<br>

<details>
<summary><b>🛠️ Für Entwickler: selbst starten</b></summary>

<br>

Gebaut mit **Next.js**, **Tailwind CSS**, dem **AI SDK** und **Google Gemini** (Gratis-Kontingent), gehostet auf **Vercel**.

```bash
git clone https://github.com/Vae03/one-piece-chat.git
cd one-piece-chat
npm install
cp .env.example .env.local   # mindestens GOOGLE_GENERATIVE_AI_API_KEY eintragen
npm run dev
```

Dann http://localhost:3000 öffnen. Einen kostenlosen Gemini-Key gibt es bei [Google AI Studio](https://aistudio.google.com/apikey). Alle weiteren Variablen (Discord-Bot, Feedback-Tickets, E-Mail) sind optional und in `.env.example` erklärt.

**So funktioniert der Spoilerschutz:** Aus deiner Folge wird der aktuelle Arc bestimmt. Abgeschlossene Arcs darf die KI frei erklären; für den laufenden Arc lädt der Server nur die Folgen-Zusammenfassungen bis zu deinem Stand. Im spoilerfreien Modus hat die KI keinen eigenen Wiki-Zugriff, damit nichts Späteres hereinrutscht.

</details>

<br>

<sub>Inoffizielles, nicht-kommerzielles Fan-Projekt. *One Piece* © Eiichiro Oda / Shueisha / Toei Animation – keine Verbindung zu den Rechteinhabern. Karte und Grafiken sind eigene Illustrationen; Inhalte stammen aus dem [One Piece Wiki](https://onepiece.fandom.com) (CC BY-SA) und werden von einer KI zusammengefasst. Eine KI kann sich irren.</sub>
