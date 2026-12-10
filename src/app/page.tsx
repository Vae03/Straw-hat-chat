"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Chat from "@/components/Chat";
import { DiscordButton, DiscordCard } from "@/components/DiscordPromo";
import Feedback from "@/components/Feedback";
import IslandPanel from "@/components/IslandPanel";
import Logo from "@/components/Logo";
import WorldMap from "@/components/WorldMap";
import { ARCS, findArc, type Medium } from "@/lib/arcs";

type Tab = "spoilerfree" | "full" | "map";

/** Sagas in Reihenfolge – für die Reise-Leiste. */
const SAGAS = ARCS.reduce<string[]>((acc, a) => (acc.includes(a.saga) ? acc : [...acc, a.saga]), []);

const TABS: { id: Tab; icon: string; label: string; sub: string }[] = [
  { id: "spoilerfree", icon: "🛡️", label: "Spoilerfrei", sub: "bis zu deinem Stand" },
  { id: "full", icon: "🌊", label: "Alles", sub: "volle Spoiler & Theorien" },
  { id: "map", icon: "🗺️", label: "Seekarte", sub: "Inseln & Zusammenfassungen" },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>("spoilerfree");
  const [mapLimited, setMapLimited] = useState(true);
  const [selectedIsland, setSelectedIsland] = useState<string | null>(null);
  const [medium, setMedium] = useState<Medium>("anime");
  const [progressText, setProgressText] = useState("");

  // Stand im Browser merken.
  useEffect(() => {
    const saved = localStorage.getItem("opc-progress");
    if (saved) {
      try {
        const { medium, progress } = JSON.parse(saved);
        // eslint-disable-next-line react-hooks/set-state-in-effect -- einmaliges Laden aus localStorage
        if (medium === "anime" || medium === "manga") setMedium(medium);
        if (progress) setProgressText(String(progress));
      } catch {}
    }
  }, []);

  const progress = parseInt(progressText, 10);
  const validProgress = Number.isFinite(progress) && progress > 0 ? progress : undefined;
  const arc = validProgress ? findArc(medium, validProgress) : undefined;
  const sagaIndex = arc ? SAGAS.indexOf(arc.saga) : -1;

  useEffect(() => {
    if (validProgress) {
      localStorage.setItem("opc-progress", JSON.stringify({ medium, progress: validProgress }));
    }
  }, [medium, validProgress]);

  const unit = medium === "anime" ? "Folge" : "Kapitel";

  const progressControl = (
    <div className="panel float-in rounded-2xl p-3">
      <div className="flex flex-wrap items-center gap-2.5">
        <span className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
          <span className="text-lg">🧭</span> Log Pose · ich bin bei
        </span>
        <div className="flex overflow-hidden rounded-xl ring-1 ring-amber-300/30">
          {(["anime", "manga"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMedium(m)}
              className={
                "px-3 py-1.5 text-sm font-bold transition " +
                (medium === m ? "bg-amber-300 text-amber-950" : "bg-slate-900/70 text-sky-100 hover:bg-slate-800")
              }
            >
              {m === "anime" ? "📺 Folge" : "📖 Kapitel"}
            </button>
          ))}
        </div>
        <input
          type="number"
          min={1}
          inputMode="numeric"
          value={progressText}
          onChange={(e) => setProgressText(e.target.value)}
          placeholder="z. B. 420"
          aria-label={`${unit}-Nummer`}
          className="w-28 rounded-xl bg-slate-950/70 px-3 py-1.5 text-lg font-extrabold text-amber-100 ring-1 ring-amber-300/30 outline-none placeholder:text-sm placeholder:font-normal placeholder:text-slate-500 focus:ring-2 focus:ring-amber-300"
        />
        {arc && (
          <span className="float-in rounded-full bg-amber-300/15 px-3 py-1 text-sm font-bold text-amber-200 ring-1 ring-amber-300/40">
            ⚓ {arc.name} <span className="font-normal text-amber-100/60">· {arc.saga}</span>
          </span>
        )}
      </div>

      {/* Reise-Leiste: Sagas als Stationen */}
      {sagaIndex >= 0 && (
        <div className="mt-3 hidden items-center gap-1 sm:flex" aria-label={`Saga ${sagaIndex + 1} von ${SAGAS.length}`}>
          {SAGAS.map((s, i) => (
            <div key={s} className="group relative flex flex-1 items-center">
              <div
                className={
                  "h-1.5 flex-1 rounded-full " +
                  (i < sagaIndex ? "bg-gradient-to-r from-amber-400 to-amber-300" : i === sagaIndex ? "bg-gradient-to-r from-amber-300 to-sky-800" : "bg-sky-900/70")
                }
              />
              <span
                className={
                  "relative z-10 -ml-1 flex h-5 w-5 items-center justify-center rounded-full text-[10px] " +
                  (i < sagaIndex ? "bg-amber-400 text-amber-950" : i === sagaIndex ? "bg-amber-300 ring-4 ring-amber-300/30" : "bg-sky-950 ring-1 ring-sky-800")
                }
              >
                {i === sagaIndex ? "⛵" : i < sagaIndex ? "✓" : ""}
              </span>
              <span className="pointer-events-none absolute -top-7 left-1/2 hidden -translate-x-1/2 whitespace-nowrap rounded bg-slate-950/90 px-1.5 py-0.5 text-[10px] text-amber-100 group-hover:block">
                {s}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <main
      className={
        "mx-auto flex h-dvh w-full flex-col px-3 pt-4 pb-3 sm:px-4 " + (tab === "map" ? "max-w-7xl" : "max-w-3xl")
      }
    >
      <header className="mb-3 flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <Logo className="h-12 w-12 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] sm:h-14 sm:w-14" />
          <div className="min-w-0">
            <h1 className="font-pirate bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-3xl leading-none text-transparent drop-shadow-[0_3px_0_rgba(60,30,0,0.7)] sm:text-4xl">
              One-Piece Chat
            </h1>
            <p className="truncate text-xs font-semibold text-sky-100/80 sm:text-sm">
              {arc ? <>Kurs: <b className="text-amber-200">{arc.name}</b> · volle Fahrt voraus! ⛵</> : "Dein KI-Navigator für die Grand Line 🌊"}
            </p>
          </div>
        </div>
        <DiscordButton />
      </header>


      <nav className="wood mx-auto mb-3 grid w-full max-w-3xl grid-cols-3 gap-1.5 rounded-2xl p-1.5">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={
              "rounded-xl px-2 py-2 text-center transition " +
              (tab === t.id ? "brass-btn" : "text-amber-50/90 hover:bg-black/20")
            }
          >
            <span className="block text-sm font-extrabold sm:text-base">
              {t.icon} {t.label}
            </span>
            <span className={"hidden text-[10px] sm:block " + (tab === t.id ? "text-amber-900/80" : "text-amber-100/50")}>
              {t.sub}
            </span>
          </button>
        ))}
      </nav>

      {/* Alle Chat-Tabs bleiben gemountet, damit der Verlauf beim Tab-Wechsel erhalten bleibt. */}
      <section className={tab === "spoilerfree" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        {progressControl}
        <Chat
          id="spoilerfree"
          mode="spoilerfree"
          medium={medium}
          progress={validProgress}
          disabled={!validProgress}
          placeholder={`Frag etwas – ich kenne alles bis ${unit} ${validProgress ?? "…"}`}
          suggestions={[
            "Fass mir den aktuellen Arc kurz zusammen",
            "Wer ist bisher der stärkste Gegner?",
            "Welche Teufelsfrüchte kenne ich schon?",
            "Wie hoch sind die Kopfgelder der Crew gerade?",
          ]}
          emptyHint={
            <>
              <p className="font-pirate text-2xl text-amber-200">Ahoi, Pirat! 🏴‍☠️</p>
              <p className="mt-1">
                {validProgress ? (
                  <>Ich weiß alles bis {unit} {validProgress} – und keinen Schritt weiter. Frag drauf los!</>
                ) : (
                  <>Stell oben im Log Pose ein, bis zu welcher {unit} du bist. Ich tu dann so, als wüsste ich nur, was bis dahin passiert ist.</>
                )}
              </p>
              <p className="mt-2 text-xs text-sky-200/50">Eine KI kann sich trotzdem mal vertun – ganz ohne Restrisiko ist das nicht.</p>
              <DiscordCard />
            </>
          }
        />
      </section>

      <section className={tab === "full" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <div className="float-in flex items-start gap-2 rounded-2xl bg-gradient-to-r from-red-950/80 to-rose-900/60 p-3 text-sm text-red-50 ring-1 ring-red-500/40 backdrop-blur">
          <span className="text-xl">☠️</span>
          <p>
            <b>Achtung, Spoiler-Gewässer!</b> Hier gibt es alles bis zum aktuellen Manga- und Anime-Stand. Ich schlage bei Bedarf im
            One Piece Wiki nach – Fan-Theorien werden extra markiert.
          </p>
        </div>
        <Chat
          id="full"
          mode="full"
          placeholder="Frag alles – z. B. „Was ist das One Piece laut Fan-Theorien?“"
          suggestions={[
            "Was ist das One Piece laut den besten Fan-Theorien?",
            "Was ist im neuesten Kapitel passiert?",
            "Erklär mir die Weltregierung und die Gorosei",
            "Wer sind die stärksten Kaiser aktuell?",
          ]}
          emptyHint={
            <>
              <p className="font-pirate text-2xl text-amber-200">Volle Fahrt voraus! 🌊</p>
              <p className="mt-1">
                Frag nach Kapiteln, Folgen, Figuren, Teufelsfrüchten, Kopfgeldern oder Theorien. Offizielles und Fan-Theorien halte ich klar
                auseinander.
              </p>
              <DiscordCard />
            </>
          }
        />
      </section>

      {tab === "map" && (
        <section className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-start gap-2">
            <div className="wood grid grid-cols-2 gap-1 rounded-2xl p-1">
              {[
                [true, "🛡️ Bis zu meinem Stand"],
                [false, "🌊 Ganze Welt"],
              ].map(([v, label]) => (
                <button
                  key={String(v)}
                  onClick={() => setMapLimited(v as boolean)}
                  className={"rounded-xl px-3 py-2 text-sm font-extrabold transition " + (mapLimited === v ? "brass-btn" : "text-amber-50/90 hover:bg-black/20")}
                >
                  {label as string}
                </button>
              ))}
            </div>
            {mapLimited && <div className="min-w-0 flex-1">{progressControl}</div>}
          </div>

          {mapLimited && !validProgress ? (
            <div className="panel flex flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center text-sky-100/80">
              <span className="text-5xl">🧭</span>
              <p className="font-pirate mt-2 text-2xl text-amber-200">Wohin geht die Reise?</p>
              <p className="mt-1 max-w-sm text-sm">
                Stell oben ein, bis zu welcher {unit} du bist – dann zeigt die Seekarte nur die Route und Inseln bis dahin.
              </p>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
              <WorldMap
                medium={medium}
                limit={mapLimited ? validProgress! : null}
                selected={selectedIsland}
                onSelect={setSelectedIsland}
              />
              {selectedIsland && (
                <IslandPanel
                  key={selectedIsland}
                  islandId={selectedIsland}
                  medium={medium}
                  limit={mapLimited ? validProgress! : null}
                  onClose={() => setSelectedIsland(null)}
                />
              )}
            </div>
          )}
          {!selectedIsland && (mapLimited ? validProgress : true) && (
            <p className="text-center text-xs font-semibold text-sky-100/70">
              🏝️ Klick auf eine Insel für die Zusammenfassung · Mausrad/Pinch zum Zoomen · Ziehen zum Segeln
            </p>
          )}
        </section>
      )}

      <footer className="mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-300/80">
        <Feedback
          context={
            tab === "map"
              ? `Karte${mapLimited && validProgress ? ` (bis ${unit} ${validProgress})` : " (ohne Begrenzung)"}${selectedIsland ? `, Insel: ${selectedIsland}` : ""}`
              : tab === "full"
                ? "Chat: Alles"
                : `Chat: Spoilerfrei${validProgress ? ` (${unit} ${validProgress})` : ""}`
          }
        />
        <Link href="/impressum" className="hover:text-white">
          Impressum
        </Link>
        <Link href="/datenschutz" className="hover:text-white">
          Datenschutz
        </Link>
        <span>Inoffizielles Fan-Projekt · KI kann Fehler machen</span>
      </footer>
    </main>
  );
}
