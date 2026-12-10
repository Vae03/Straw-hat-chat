"use client";

import { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import IslandArt from "@/components/IslandArt";
import type { Medium } from "@/lib/arcs";
import { clippedVisits, islandById, isCurrent } from "@/lib/islands";

type Props = {
  islandId: string;
  medium: Medium;
  limit: number | null;
  onClose: () => void;
};

// Fertige Zusammenfassungen im Browser merken, damit Umschalten kein Kontingent kostet.
const clientCache = new Map<string, string>();

export default function IslandPanel({ islandId, medium, limit, onClose }: Props) {
  const island = islandById(islandId)!;
  const [length, setLength] = useState<"short" | "long">("short");
  // Stand der laufenden Anfrage – gehört immer zu genau einem key.
  const [state, setState] = useState<{ key: string; text: string; error: string | null; done: boolean }>({
    key: "",
    text: "",
    error: null,
    done: false,
  });

  const unit = medium === "anime" ? "Folge" : "Kapitel";
  const units = medium === "anime" ? "Folgen" : "Kapitel";
  const visits = clippedVisits(island, medium, limit);
  const current = isCurrent(island, medium, limit);
  const key = `${islandId}|${medium}|${limit}|${length}`;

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
          body: JSON.stringify({ islandId, medium, limit, length }),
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
          update({
            done: true,
            error: "Keine Antwort erhalten – evtl. ist das Gratis-Kontingent gerade erschöpft. Bitte gleich nochmal versuchen.",
          });
        }
      } catch (e) {
        if (!ctrl.signal.aborted)
          update({ done: true, error: e instanceof Error ? e.message : "Fehler beim Laden." });
      }
    })();
    return () => ctrl.abort();
  }, [key, islandId, medium, limit, length]);

  return (
    <aside className="flex min-h-[45dvh] flex-1 flex-col rounded-xl md:min-h-0 md:flex-none bg-slate-900/95 ring-1 ring-sky-800 md:max-h-none md:w-[380px]">
      <div className="relative h-32 shrink-0 overflow-hidden rounded-t-xl bg-gradient-to-b from-sky-400 via-sky-600 to-[#0b3a5c]">
        <svg viewBox="-60 -48 120 64" className="h-full w-full" aria-hidden="true">
          <circle cx={42} cy={-34} r={7} fill="#fde68a" opacity="0.9" />
          <path d="M-60 6 Q -45 2 -30 6 T 0 6 T 30 6 T 60 6 V 16 H -60 Z" fill="#0e4c74" opacity="0.6" />
          <IslandArt id={island.id} scale={1.15} />
        </svg>
      </div>
      <div className="flex items-start justify-between gap-2 border-b border-slate-700 p-3">
        <div>
          <h2 className="text-lg font-bold text-amber-300">{island.name}</h2>
          <p className="text-xs text-sky-200/70">
            {island.sea}
            {current && <span className="ml-2 rounded bg-amber-400/20 px-1.5 py-0.5 text-amber-300">du bist hier</span>}
          </p>
          <ul className="mt-1 space-y-0.5 text-xs text-slate-300">
            {visits.map((v) => (
              <li key={v.arc}>
                <b>{v.arc}</b>: {units} {v.start}–{v.end ?? "laufend"}
              </li>
            ))}
          </ul>
        </div>
        <button onClick={onClose} className="rounded px-2 text-xl text-slate-400 hover:text-slate-100" aria-label="Schließen">
          ×
        </button>
      </div>

      <div className="flex gap-1 p-2">
        {(["short", "long"] as const).map((l) => (
          <button
            key={l}
            onClick={() => setLength(l)}
            className={
              "flex-1 rounded-lg px-2 py-1.5 text-sm font-semibold " +
              (length === l ? "bg-amber-400 text-slate-900" : "bg-slate-800 text-sky-100 hover:bg-slate-700")
            }
          >
            {l === "short" ? "Kurz (≤ 20 Sätze)" : "Ausführlich"}
          </button>
        ))}
      </div>

      <div className="prose-chat min-h-0 flex-1 overflow-y-auto px-3 pb-3 text-sm text-slate-100">
        {loading && !text && (
          <p className="text-sky-200/70">
            📖 Lese die {units}-Zusammenfassungen im Wiki und fasse zusammen …
            {length === "long" && " (ausführlich dauert etwas länger)"}
          </p>
        )}
        {error && <p className="text-red-300">{error}</p>}
        {text && <ReactMarkdown>{text}</ReactMarkdown>}
        {limit !== null && !loading && text && (
          <p className="mt-3 text-xs text-sky-200/50">Nur bis {unit} {limit} – ohne Spoiler danach.</p>
        )}
      </div>
    </aside>
  );
}
