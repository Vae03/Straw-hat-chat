"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Chat from "@/components/Chat";
import Feedback from "@/components/Feedback";
import IslandPanel from "@/components/IslandPanel";
import WorldMap from "@/components/WorldMap";
import { findArc, type Medium } from "@/lib/arcs";

type Tab = "spoilerfree" | "full" | "map";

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

  useEffect(() => {
    if (validProgress) {
      localStorage.setItem(
        "opc-progress",
        JSON.stringify({ medium, progress: validProgress }),
      );
    }
  }, [medium, validProgress]);

  const unit = medium === "anime" ? "Folge" : "Kapitel";

  const progressControl = (
        <div className="flex flex-wrap items-center gap-2 rounded-xl bg-slate-900/60 p-3 ring-1 ring-sky-900">
          <label className="text-sm text-sky-100">Ich bin bei</label>
          <select
            value={medium}
            onChange={(e) => setMedium(e.target.value as Medium)}
            className="rounded-lg bg-slate-800 px-2 py-1.5 text-slate-100 ring-1 ring-sky-800"
          >
            <option value="anime">Anime-Folge</option>
            <option value="manga">Manga-Kapitel</option>
          </select>
          <input
            type="number"
            min={1}
            inputMode="numeric"
            value={progressText}
            onChange={(e) => setProgressText(e.target.value)}
            placeholder="z. B. 420"
            className="w-28 rounded-lg bg-slate-800 px-3 py-1.5 text-slate-100 ring-1 ring-sky-800 outline-none focus:ring-2 focus:ring-amber-400"
          />
          {arc && (
            <span className="text-sm text-amber-300">
              → {arc.name} <span className="text-sky-200/60">({arc.saga})</span>
            </span>
          )}
        </div>
  );

  return (
    <main
      className={
        "mx-auto flex h-dvh w-full flex-col px-4 pt-6 pb-4 " +
        (tab === "map" ? "max-w-7xl" : "max-w-3xl")
      }
    >
      <header className="mb-4 text-center">
        <h1 className="text-3xl font-black tracking-tight text-amber-400">
          One-Piece Chat
        </h1>
        <p className="text-sm text-sky-200/70">Quatsch mit einer KI über die Grand Line</p>
      </header>

      <nav className="mx-auto mb-4 grid w-full max-w-3xl grid-cols-3 gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-sky-900">
        <TabButton active={tab === "spoilerfree"} onClick={() => setTab("spoilerfree")}>
          🛡️ Spoilerfrei
        </TabButton>
        <TabButton active={tab === "full"} onClick={() => setTab("full")}>
          🌊 Alles
        </TabButton>
        <TabButton active={tab === "map"} onClick={() => setTab("map")}>
          🗺️ Karte
        </TabButton>
      </nav>

      {/* Alle Tabs bleiben gemountet, damit der Verlauf beim Tab-Wechsel erhalten bleibt. */}
      <section className={tab === "spoilerfree" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        {progressControl}

        <Chat
          id="spoilerfree"
          mode="spoilerfree"
          medium={medium}
          progress={validProgress}
          disabled={!validProgress}
          placeholder={`Frag etwas – die KI kennt nur alles bis ${unit} ${validProgress ?? "…"}`}
          emptyHint={
            <>
              Gib oben ein, bis zu welcher {unit} du bist. Die KI tut dann so, als
              wüsste sie nur, was bis dahin passiert ist – keine Spoiler.
              <br />
              <span className="mt-2 block text-xs text-sky-200/50">
                Hinweis: Eine KI kann sich trotzdem mal vertun. Ganz ohne Restrisiko
                ist das nicht.
              </span>
            </>
          }
        />
      </section>

      <section className={tab === "full" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <div className="rounded-xl bg-red-950/40 p-3 text-sm text-red-100 ring-1 ring-red-900">
          ⚠️ Hier gibt es <b>alle Spoiler</b> bis zum aktuellen Manga- und Anime-Stand.
          Die KI schlägt bei Bedarf im aktuellen One Piece Wiki nach. Fan-Theorien werden extra gekennzeichnet.
        </div>
        <Chat
          id="full"
          mode="full"
          placeholder="Frag alles – z. B. „Was ist das One Piece laut Fan-Theorien?“"
          emptyHint={
            <>
              Frag nach Kapiteln, Folgen, Charakteren, Teufelsfrüchten, Kopfgeldern
              oder Theorien. Offizielles und Fan-Theorien werden klar getrennt.
            </>
          }
        />
      </section>

      {tab === "map" && (
        <section className="flex min-h-0 flex-1 flex-col gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="grid grid-cols-2 gap-1 rounded-xl bg-slate-900/80 p-1 ring-1 ring-sky-900">
              <TabButton active={mapLimited} onClick={() => setMapLimited(true)}>
                🛡️ Bis zu meinem Stand
              </TabButton>
              <TabButton active={!mapLimited} onClick={() => setMapLimited(false)}>
                🌊 Ohne Begrenzung
              </TabButton>
            </div>
            {mapLimited && progressControl}
          </div>

          {mapLimited && !validProgress ? (
            <div className="rounded-xl bg-slate-900/60 p-6 text-center text-sm text-sky-200/70 ring-1 ring-sky-900">
              Gib ein, bis zu welcher {unit} du bist – dann zeigt die Karte nur die Route und
              Inseln bis dahin.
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
          {!selectedIsland && (
            <p className="text-center text-xs text-sky-200/60">
              Klick auf eine Insel für eine Zusammenfassung · Mausrad/Pinch zum Zoomen · Ziehen zum Verschieben
            </p>
          )}
        </section>
      )}

      <footer className="mt-3 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-xs text-slate-400">
        <Feedback
          context={
            tab === "map"
              ? `Karte${mapLimited && validProgress ? ` (bis ${unit} ${validProgress})` : " (ohne Begrenzung)"}${selectedIsland ? `, Insel: ${selectedIsland}` : ""}`
              : tab === "full"
                ? "Chat: Alles"
                : `Chat: Spoilerfrei${validProgress ? ` (${unit} ${validProgress})` : ""}`
          }
        />
        <Link href="/impressum" className="hover:text-slate-200">Impressum</Link>
        <Link href="/datenschutz" className="hover:text-slate-200">Datenschutz</Link>
        <span>Inoffizielles Fan-Projekt · KI-Antworten können Fehler enthalten</span>
      </footer>
    </main>
  );
}

function TabButton({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      onClick={onClick}
      className={
        "rounded-lg px-3 py-2 text-sm font-semibold transition " +
        (active ? "bg-amber-400 text-slate-900" : "text-sky-100 hover:bg-slate-800")
      }
    >
      {children}
    </button>
  );
}
