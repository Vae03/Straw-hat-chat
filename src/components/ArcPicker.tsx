"use client";

import { useEffect, useRef, useState } from "react";
import { ARCS, type Arc, type Medium } from "@/lib/arcs";
import { localName, useI18n } from "@/lib/i18n";

const SIDE = 5; // Punkte links und rechts vom aktuellen Arc

/** Alle Arcs, die es im gewählten Medium gibt (Manga ohne Filler). */
const arcsFor = (medium: Medium) => ARCS.filter((a) => a[medium] !== null);
const range = (a: Arc, medium: Medium) => {
  const [s, e] = a[medium]!;
  return `${s}–${e ?? "…"}`;
};

type Props = {
  medium: Medium;
  current: Arc;
  /** Springt zur ersten Folge/zum ersten Kapitel des Arcs. */
  onPick: (start: number) => void;
};

/** Knopf mit Arc-Name, öffnet eine Liste aller Arcs. */
export function ArcDropdown({ medium, current, onPick }: Props) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const activeRef = useRef<HTMLButtonElement>(null);
  const { t, lang } = useI18n();
  const list = arcsFor(medium);
  const units = t(medium === "anime" ? "episodes" : "chapters");

  useEffect(() => {
    if (!open) return;
    activeRef.current?.scrollIntoView({ block: "center" });
    const close = (e: MouseEvent | KeyboardEvent) => {
      if (e instanceof KeyboardEvent ? e.key === "Escape" : !box.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", close);
    document.addEventListener("keydown", close);
    return () => {
      document.removeEventListener("mousedown", close);
      document.removeEventListener("keydown", close);
    };
  }, [open]);

  return (
    <div ref={box} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        className="float-in flex max-w-full items-center gap-1.5 rounded-full bg-amber-300/15 px-3 py-1 text-sm font-bold text-amber-200 ring-1 ring-amber-300/40 transition hover:bg-amber-300/25"
      >
        ⚓ {localName(current.name, lang)} <span className="hidden font-normal text-amber-100/60 sm:inline">· {localName(current.saga, lang)}</span>
        <span className={"ml-0.5 text-xs transition " + (open ? "rotate-180" : "")}>▼</span>
      </button>

      {open && (
        <div
          role="listbox"
          className="float-in absolute top-full left-0 z-50 mt-2 border border-amber-300/25 bg-[#06152b]/97 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl max-h-[60dvh] w-[min(88vw,340px)] overflow-y-auto rounded-2xl p-1.5"
        >
          {list.map((a, i) => {
            const header = i === 0 || list[i - 1].saga !== a.saga ? localName(a.saga, lang) : null;
            const active = a === current;
            return (
              <div key={a.name}>
                {header && (
                  <p className="sticky top-0 z-10 rounded-lg bg-slate-950/90 px-2 pt-2 pb-1 text-[10px] font-black tracking-widest text-amber-300/80 uppercase">
                    {header}
                  </p>
                )}
                <button
                  ref={active ? activeRef : undefined}
                  role="option"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    onPick(a[medium]![0]);
                    setOpen(false);
                  }}
                  className={
                    "flex w-full items-baseline justify-between gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm transition " +
                    (active ? "bg-amber-300 font-extrabold text-amber-950" : "text-sky-50 hover:bg-white/10")
                  }
                >
                  <span className={a.filler && !active ? "text-sky-100/60" : ""}>{localName(a.name, lang)}</span>
                  <span className={"shrink-0 text-[11px] tabular-nums " + (active ? "text-amber-900/80" : "text-sky-200/50")}>
                    {units} {range(a, medium)}
                  </span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

/** Leiste: aktueller Arc in der Mitte, je 5 Arcs links und rechts (klickbar). */
export function ArcTrack({ medium, current, onPick }: Props) {
  const list = arcsFor(medium);
  const idx = list.indexOf(current);
  const slots = Array.from({ length: SIDE * 2 + 1 }, (_, i) => list[idx - SIDE + i] ?? null);
  const { t, lang } = useI18n();
  const unit = t(medium === "anime" ? "episode" : "chapter");

  return (
    <div className="mt-3 flex items-center" aria-label={`Arc ${idx + 1} / ${list.length}`}>
      {slots.map((a, i) => {
        const rel = i - SIDE; // <0 vergangen, 0 aktuell, >0 kommend
        // Linie vor dem Punkt (nicht vor dem ersten Slot)
        const line =
          i === 0 ? null : (
            <div
              className={
                "h-1.5 flex-1 rounded-full " +
                (!a || !slots[i - 1]
                  ? "bg-transparent"
                  : rel <= 0
                    ? "bg-gradient-to-r from-amber-400 to-amber-300"
                    : rel === 1
                      ? "bg-gradient-to-r from-amber-300/60 to-sky-900/70"
                      : "bg-sky-900/70")
              }
            />
          );
        if (!a)
          return (
            <div key={i} className="flex flex-1 items-center first:flex-none">
              {line}
              <span className="h-5 w-5 shrink-0" />
            </div>
          );
        return (
          <div key={a.name} className="flex flex-1 items-center first:flex-none">
            {line}
            <button
              type="button"
              onClick={() => rel !== 0 && onPick(a[medium]![0])}
              className={
                "group relative flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-[10px] transition " +
                (rel < 0
                  ? "bg-amber-400 text-amber-950 hover:scale-125"
                  : rel === 0
                    ? "h-7 w-7 cursor-default bg-amber-300 text-sm ring-4 ring-amber-300/30"
                    : "bg-sky-950 ring-1 ring-sky-700 hover:scale-125 hover:ring-amber-300/60")
              }
              aria-label={`${localName(a.name, lang)} (${unit} ${a[medium]![0]})`}
            >
              {rel === 0 ? "⛵" : rel < 0 ? "✓" : ""}
              <span className="pointer-events-none absolute bottom-full left-1/2 mb-2 hidden -translate-x-1/2 rounded-lg bg-slate-950/95 px-2 py-1 text-[11px] font-bold whitespace-nowrap text-amber-100 shadow-lg group-hover:block">
                {localName(a.name, lang)}
                <span className="ml-1 font-normal text-sky-200/60">{t("arcFrom", { unit, n: a[medium]![0] })}</span>
              </span>
            </button>
          </div>
        );
      })}
    </div>
  );
}
