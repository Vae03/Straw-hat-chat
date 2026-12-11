"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import { track } from "@vercel/analytics";
import IslandArt from "@/components/IslandArt";
import type { Medium } from "@/lib/arcs";
import { localName, useI18n } from "@/lib/i18n";
import { clippedVisits, islandById, isCurrent } from "@/lib/islands";

type Props = {
  islandId: string;
  medium: Medium;
  limit: number | null;
  onClose: () => void;
};

/** Himmel je nach Meer. */
const SKY: Record<string, string> = {
  "East Blue": "from-sky-300 via-sky-500 to-[#0b3a5c]",
  Paradise: "from-cyan-300 via-sky-600 to-[#0b3a5c]",
  "Calm Belt": "from-teal-200 via-teal-600 to-[#06303f]",
  "Red Line": "from-orange-300 via-rose-500 to-[#3b0d1a]",
  "Neue Welt": "from-indigo-400 via-violet-700 to-[#120a33]",
  Himmel: "from-white via-sky-200 to-sky-500",
};

// Fertige Zusammenfassungen im Browser merken, damit Umschalten kein Kontingent kostet.
const clientCache = new Map<string, string>();

export default function IslandPanel({ islandId, medium, limit, onClose }: Props) {
  const island = islandById(islandId)!;
  const { t, lang } = useI18n();
  const [length, setLength] = useState<"short" | "long">("short");
  // Stand der laufenden Anfrage – gehört immer zu genau einem key.
  const [state, setState] = useState<{ key: string; text: string; error: string | null; done: boolean }>({
    key: "",
    text: "",
    error: null,
    done: false,
  });

  const unit = t(medium === "anime" ? "episode" : "chapter");
  const units = t(medium === "anime" ? "episodes" : "chapters");
  const visits = clippedVisits(island, medium, limit);
  const current = isCurrent(island, medium, limit);
  const noAnswer = t("summaryNoAnswer");
  const key = `${islandId}|${medium}|${limit}|${length}|${lang}`;

  const cached = clientCache.get(key);
  const mine = state.key === key;
  const text = cached ?? (mine ? state.text : "");
  const error = cached ? null : mine ? state.error : null;
  const loading = !cached && !(mine && state.done);

  useEffect(() => {
    if (clientCache.has(key)) return;
    const ctrl = new AbortController();
    const update = (patch: Partial<typeof state>) =>
      setState((s) => ({ ...(s.key === key ? s : { key, text: "", error: null, done: false }), ...patch }));
    (async () => {
      try {
        const res = await fetch("/api/summary", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ islandId, medium, limit, length, lang }),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) throw new Error(await res.text());
        const reader = res.body.getReader();
        const dec = new TextDecoder();
        let acc = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          acc += dec.decode(value, { stream: true });
          update({ text: acc });
        }
        if (acc.trim()) {
          clientCache.set(key, acc);
          update({ text: acc, done: true });
        } else {
          update({ done: true, error: noAnswer });
        }
      } catch (e) {
        if (!ctrl.signal.aborted)
          update({ done: true, error: (e instanceof Error && e.message) || noAnswer });
      }
    })();
    return () => ctrl.abort();
  }, [key, islandId, medium, limit, length, lang, noAnswer]);

  return (
    <aside className="panel float-in flex min-h-[45dvh] flex-1 flex-col overflow-hidden rounded-2xl md:min-h-0 md:max-h-none md:w-[400px] md:flex-none">
      <div className={"relative h-40 shrink-0 overflow-hidden bg-gradient-to-b " + (SKY[island.sea] ?? SKY.Paradise)}>
        <svg viewBox="-60 -48 120 64" className="h-full w-full" aria-hidden="true">
          <circle cx={42} cy={-34} r={9} fill="#fef3c7" opacity="0.5" />
          <circle cx={42} cy={-34} r={6} fill="#fde68a" />
          <g opacity="0.8">
            <animateTransform attributeName="transform" type="translate" values="-80 0;80 0" dur="40s" repeatCount="indefinite" />
            <ellipse cx="-20" cy="-36" rx="12" ry="3" fill="#fff" />
            <ellipse cx="-15" cy="-38" rx="6" ry="3.5" fill="#fff" />
          </g>
          <path d="M -40 -28 q 2 -2 4 0 q 2 -2 4 0" fill="none" stroke="#1e293b" strokeWidth="0.6">
            <animateTransform attributeName="transform" type="translate" values="0 0;30 -4;60 0" dur="12s" repeatCount="indefinite" />
          </path>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;-8 0;0 0" dur="6s" repeatCount="indefinite" />
            <path d="M-70 7 Q -55 3 -40 7 T -10 7 T 20 7 T 50 7 T 80 7 V 20 H -70 Z" fill="#0e4c74" opacity="0.65" />
          </g>
          <IslandArt id={island.id} scale={1.2} />
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;8 0;0 0" dur="5s" repeatCount="indefinite" />
            <path d="M-70 12 Q -55 9 -40 12 T -10 12 T 20 12 T 50 12 T 80 12 V 20 H -70 Z" fill="#0b3a5c" opacity="0.8" />
          </g>
        </svg>
        <div className="absolute inset-x-0 bottom-0 h-12 bg-gradient-to-t from-[#071a33] to-transparent" />
        <button
          onClick={onClose}
          className="absolute top-2 right-2 flex h-8 w-8 items-center justify-center rounded-full bg-black/40 text-xl text-white backdrop-blur hover:bg-black/60"
          aria-label={t("close")}
        >
          ×
        </button>
      </div>
      <div className="-mt-6 px-4 pb-3">
        <div className="relative">
          <h2 className="font-pirate text-3xl leading-tight text-amber-200 drop-shadow-[0_2px_0_rgba(0,0,0,0.8)]">{localName(island.name, lang, island.wiki)}</h2>
          <p className="mt-1 flex flex-wrap gap-1.5 text-xs">
            <span className="rounded-full bg-white/10 px-2 py-0.5 font-bold text-sky-100">🌊 {localName(island.sea, lang)}</span>
            {current && <span className="animate-pulse rounded-full bg-amber-300 px-2 py-0.5 font-black text-amber-950">{t("youAreHere")}</span>}
          </p>
          <ul className="mt-1 space-y-0.5 text-xs text-slate-300">
            {visits.map((v) => (
              <li key={v.arc}>
                <b>{localName(v.arc, lang)}</b>: {units} {v.start}–{v.end ?? t("running")}
              </li>
            ))}
          </ul>
          <a
            href={`https://onepiece.fandom.com/wiki/${encodeURIComponent(island.wiki.replace(/ /g, "_"))}`}
            target="_blank"
            rel="noopener noreferrer nofollow"
            onClick={() => track("Wiki-Link", { insel: island.id })}
            title={t("wikiSpoiler")}
            className="mt-1.5 inline-block text-xs font-bold text-sky-300 underline decoration-sky-300/40 hover:text-sky-200"
          >
            {t("wikiLink")} ↗
          </a>
          <span className="block text-[10px] text-amber-200/60">⚠️ {t("wikiSpoiler")}</span>
        </div>
      </div>

      <div className="mx-3 mb-2 grid grid-cols-2 gap-1 rounded-2xl bg-black/25 p-1">
        {(["short", "long"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLength(l)}
            className={
              "rounded-xl px-2 py-1.5 text-center transition " +
              (length === l ? "brass-btn" : "text-sky-100 hover:bg-white/10")
            }
          >
            <span className="block text-sm font-extrabold">{t(l === "short" ? "short" : "long")}</span>
            <span className={"block text-[10px] " + (length === l ? "text-amber-900/80" : "text-sky-200/50")}>
              {t(l === "short" ? "shortSub" : "longSub")}
            </span>
          </button>
        ))}
      </div>

      <div className="prose-chat min-h-0 flex-1 overflow-y-auto px-4 pb-4 text-sm text-slate-100">
        {loading && !text && (
          <div className="space-y-2 py-2">
            <p className="text-sky-200/80">
              <span className="typing mr-1 font-black text-amber-300">
                <span>•</span>
                <span>•</span>
                <span>•</span>
              </span>
              {t("summaryLoading", { units })}{length === "long" && t("summaryLoadingLong")}
            </p>
            {[92, 78, 85, 60].map((w) => (
              <div key={w} className="h-3 animate-pulse rounded bg-white/10" style={{ width: `${w}%` }} />
            ))}
          </div>
        )}
        {error && <p className="text-red-300">{error}</p>}
        {text && <ReactMarkdown>{text}</ReactMarkdown>}
        {limit !== null && !loading && text && (
          <p className="mt-3 rounded-lg bg-emerald-500/10 px-2 py-1 text-xs text-emerald-200/80">{t("summaryOnlyUntil", { unit, n: limit })}</p>
        )}
      </div>
    </aside>
  );
}
