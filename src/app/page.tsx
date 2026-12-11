"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArcDropdown, ArcTrack } from "@/components/ArcPicker";
import Chat from "@/components/Chat";
import { DiscordButton, DiscordCard } from "@/components/DiscordPromo";
import { DonateButton, DonateLink } from "@/components/DonateButton";
import Feedback from "@/components/Feedback";
import IslandPanel from "@/components/IslandPanel";
import LanguagePicker from "@/components/LanguagePicker";
import Logo from "@/components/Logo";
import { track } from "@vercel/analytics";
import { SITE } from "@/lib/site";
import WorldMap from "@/components/WorldMap";
import { findArc, type Medium } from "@/lib/arcs";
import { localName, useI18n } from "@/lib/i18n";

type Tab = "spoilerfree" | "full" | "map";

const TABS = [
  { id: "spoilerfree", icon: "🛡️", label: "tabSpoilerfree", sub: "tabSpoilerfreeSub" },
  { id: "full", icon: "🌊", label: "tabFull", sub: "tabFullSub" },
  { id: "map", icon: "🗺️", label: "tabMap", sub: "tabMapSub" },
] as const;

export default function Home() {
  const { t, lang } = useI18n();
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
      localStorage.setItem("opc-progress", JSON.stringify({ medium, progress: validProgress }));
    }
  }, [medium, validProgress]);

  const unit = t(medium === "anime" ? "episode" : "chapter");
  // Kontext fürs Feedback bleibt deutsch (liest nur der Betreiber).
  const unitDe = medium === "anime" ? "Folge" : "Kapitel";

  const progressControl = (
    <div className="panel float-in relative z-30 rounded-2xl p-2.5 sm:p-3">
      <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
        <span className="flex items-center gap-1.5 text-sm font-bold text-amber-200" title={t("logPose")}>
          <span className="text-lg">🧭</span> <span className="hidden sm:inline">{t("logPose")}</span>
        </span>
        <div className="flex overflow-hidden rounded-xl ring-1 ring-amber-300/30">
          {(["anime", "manga"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMedium(m)}
              className={
                "px-2.5 py-1.5 text-xs font-bold transition sm:px-3 sm:text-sm " +
                (medium === m ? "bg-amber-300 text-amber-950" : "bg-slate-900/70 text-sky-100 hover:bg-slate-800")
              }
            >
              {m === "anime" ? `📺 ${t("episode")}` : `📖 ${t("chapter")}`}
            </button>
          ))}
        </div>
        <input
          type="number"
          min={1}
          inputMode="numeric"
          value={progressText}
          onChange={(e) => setProgressText(e.target.value)}
          placeholder={t("numberPlaceholder")}
          aria-label={t("numberLabel", { unit })}
          className="w-20 rounded-xl bg-slate-950/70 px-2.5 py-1 text-base font-extrabold sm:w-28 sm:px-3 sm:py-1.5 sm:text-lg text-amber-100 ring-1 ring-amber-300/30 outline-none placeholder:text-sm placeholder:font-normal placeholder:text-slate-500 focus:ring-2 focus:ring-amber-300"
        />
        {arc && <ArcDropdown medium={medium} current={arc} onPick={(n) => setProgressText(String(n))} />}
      </div>

      {/* Arc-Leiste: aktueller Arc mittig, je 5 davor/danach */}
      {arc && <ArcTrack medium={medium} current={arc} onPick={(n) => setProgressText(String(n))} />}
    </div>
  );

  return (
    <main
      className={
        "mx-auto flex h-dvh w-full flex-col px-2.5 pt-2.5 pb-2 sm:px-4 sm:pt-4 sm:pb-3 " + (tab === "map" ? "max-w-7xl" : "max-w-3xl")
      }
    >
      <header className="mb-2 flex items-center justify-between gap-2 sm:mb-3 sm:gap-3">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <Logo className="h-10 w-10 shrink-0 drop-shadow-[0_6px_12px_rgba(0,0,0,0.6)] sm:h-14 sm:w-14" />
          <div className="min-w-0">
            <h1 className="font-pirate bg-gradient-to-b from-amber-100 via-amber-300 to-amber-500 bg-clip-text text-[1.7rem] leading-none whitespace-nowrap text-transparent drop-shadow-[0_3px_0_rgba(60,30,0,0.7)] sm:text-4xl">
              {SITE.name}
            </h1>
            <p className="truncate text-xs font-semibold text-sky-100/80 sm:text-sm">
              {arc ? <>{t("course")} <b className="text-amber-200">{localName(arc.name, lang)}</b> · {t("fullSpeed")}</> : t("subtitle")}
            </p>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <LanguagePicker />
          <DonateButton />
          <DiscordButton />
        </div>
      </header>


      <nav className="wood mx-auto mb-2 grid sm:mb-3 w-full max-w-3xl grid-cols-3 gap-1.5 rounded-2xl p-1.5">
        {TABS.map((tb) => (
          <button
            key={tb.id}
            onClick={() => {
              setTab(tb.id);
              track("Tab", { tab: tb.id });
            }}
            className={
              "rounded-xl px-1 py-1.5 text-center transition sm:px-2 sm:py-2 " +
              (tab === tb.id ? "brass-btn" : "text-amber-50/90 hover:bg-black/20")
            }
          >
            <span className="block text-[13px] leading-tight font-extrabold sm:text-base">
              {tb.icon} {t(tb.label)}
            </span>
            <span className={"hidden text-[10px] sm:block " + (tab === tb.id ? "text-amber-900/80" : "text-amber-100/50")}>
              {t(tb.sub)}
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
          placeholder={t("sfPlaceholder", { unit, n: validProgress ?? "…" })}
          suggestions={[t("sfS1"), t("sfS2"), t("sfS3"), t("sfS4")]}
          emptyHint={
            <>
              <p className="font-pirate text-2xl text-amber-200">{t("sfHello")}</p>
              <p className="mt-1">
                {validProgress ? t("sfKnown", { unit, n: validProgress }) : t("sfSetup", { unit })}
              </p>
              <p className="mt-2 text-xs text-sky-200/50">{t("sfRisk")}</p>
              <DiscordCard />
            </>
          }
        />
      </section>

      <section className={tab === "full" ? "flex min-h-0 flex-1 flex-col" : "hidden"}>
        <div className="float-in flex items-start gap-2 rounded-2xl bg-gradient-to-r from-red-950/80 to-rose-900/60 p-3 text-sm text-red-50 ring-1 ring-red-500/40 backdrop-blur">
          <span className="text-xl">☠️</span>
          <p>
            <b>{t("fullWarnTitle")}</b> {t("fullWarn")}
          </p>
        </div>
        <Chat
          id="full"
          mode="full"
          placeholder={t("fullPlaceholder")}
          suggestions={[t("fullS1"), t("fullS2"), t("fullS3"), t("fullS4")]}
          emptyHint={
            <>
              <p className="font-pirate text-2xl text-amber-200">{t("fullHello")}</p>
              <p className="mt-1">
                {t("fullHint")}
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
                [true, t("mapLimited")],
                [false, t("mapAll")],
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
            {mapLimited && <div className="w-full min-w-0 sm:w-auto sm:flex-1">{progressControl}</div>}
          </div>

          {mapLimited && !validProgress ? (
            <div className="panel flex flex-1 flex-col items-center justify-center rounded-2xl p-6 text-center text-sky-100/80">
              <span className="text-5xl">🧭</span>
              <p className="font-pirate mt-2 text-2xl text-amber-200">{t("mapWhere")}</p>
              <p className="mt-1 max-w-sm text-sm">
                {t("mapWhereHint", { unit })}
              </p>
            </div>
          ) : (
            <div className="flex min-h-0 flex-1 flex-col gap-3 md:flex-row">
              <WorldMap
                medium={medium}
                limit={mapLimited ? validProgress! : null}
                selected={selectedIsland}
                onSelect={(id) => {
                  setSelectedIsland(id);
                  track("Insel geöffnet", { insel: id });
                }}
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
              {t("mapHelp")}
            </p>
          )}
        </section>
      )}

      <footer className="mt-1.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-0.5 text-[11px] text-slate-300/80 sm:mt-2 sm:gap-x-4 sm:text-xs">
        <Feedback
          context={
            tab === "map"
              ? `Karte${mapLimited && validProgress ? ` (bis ${unitDe} ${validProgress})` : " (ohne Begrenzung)"}${selectedIsland ? `, Insel: ${selectedIsland}` : ""}`
              : tab === "full"
                ? "Chat: Alles"
                : `Chat: Spoilerfrei${validProgress ? ` (${unitDe} ${validProgress})` : ""}`
          }
        />
        <Link href="/impressum" className="hover:text-white">
          {t("imprint")}
        </Link>
        <Link href="/datenschutz" className="hover:text-white">
          {t("privacy")}
        </Link>
        <DonateLink />
        <span>{t("footerNote")}</span>
      </footer>
    </main>
  );
}
