"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { track } from "@vercel/analytics";
import { useI18n } from "@/lib/i18n";

// Der Server erwartet die deutschen Werte – angezeigt wird die Übersetzung.
const CATEGORIES = ["🐞 Fehler", "💡 Idee", "📖 Falsche Info / Spoiler", "💬 Sonstiges"] as const;
const CAT_KEY = { "🐞 Fehler": "fbCatBug", "💡 Idee": "fbCatIdea", "📖 Falsche Info / Spoiler": "fbCatWrong", "💬 Sonstiges": "fbCatOther" } as const;

// ---- Eigene Ticket-Nummern im Browser merken ----
type Saved = { id: string; seen: number };
const KEY = "opc-tickets";
const EMPTY: Saved[] = [];
let cacheRaw: string | null = null;
let cache: Saved[] = EMPTY;
const listeners = new Set<() => void>();
function readSaved(): Saved[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const v = raw ? JSON.parse(raw) : [];
      cache = Array.isArray(v) ? v.filter((x) => x && typeof x.id === "string").slice(-20) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}
function writeSaved(list: Saved[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-20)));
  listeners.forEach((l) => l());
}
function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

type Remote =
  | { id: string; found: false }
  | {
      id: string;
      found: true;
      status: "neu" | "in_arbeit" | "erledigt";
      category: string;
      message: string;
      replies: { text: string; at: number }[];
      createdAt: number;
    };

const STATUS_LABEL = {
  neu: { key: "fbStatusNew", cls: "bg-amber-400/20 text-amber-300" },
  in_arbeit: { key: "fbStatusWork", cls: "bg-sky-400/20 text-sky-300" },
  erledigt: { key: "fbStatusDone", cls: "bg-emerald-400/20 text-emerald-300" },
} as const;

export default function Feedback({ context }: { context: string }) {
  const { t, locale } = useI18n();
  const catLabel = (c: string) => (c in CAT_KEY ? t(CAT_KEY[c as keyof typeof CAT_KEY]) : c);
  const [open, setOpen] = useState(false);
  const [view, setView] = useState<"new" | "mine">("new");
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [info, setInfo] = useState("");
  const [remote, setRemote] = useState<Remote[] | null>(null);
  const [loadError, setLoadError] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);
  const saved = useSyncExternalStore(subscribe, readSaved, () => EMPTY);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  const load = useCallback(async () => {
    const ids = readSaved().map((s) => s.id);
    if (ids.length === 0) return;
    try {
      const res = await fetch("/api/tickets", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ ids }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { tickets: Remote[] };
      setRemote(data.tickets);
      setLoadError("");
    } catch (err) {
      setLoadError((err instanceof Error && err.message) || t("fbLoadFailed"));
    }
  }, [t]);

  // Beim Seitenaufruf einmal nachsehen, ob es neue Antworten gibt (nur wenn man Tickets hat).
  useEffect(() => {
    if (readSaved().length === 0) return;
    const t = setTimeout(load, 1500);
    return () => clearTimeout(t);
  }, [load]);

  const unread = (remote ?? []).reduce((n, r) => {
    if (!r.found) return n;
    const s = saved.find((x) => x.id === r.id);
    return n + (r.replies.length > (s?.seen ?? 0) ? 1 : 0);
  }, 0);

  function openMine() {
    setView("mine");
    load();
  }

  // Beim Ansehen als gelesen markieren.
  useEffect(() => {
    if (!open || view !== "mine" || !remote) return;
    const list = readSaved();
    let changed = false;
    const next = list.map((s) => {
      const r = remote.find((x) => x.id === s.id);
      if (r && r.found && r.replies.length > s.seen) {
        changed = true;
        return { ...s, seen: r.replies.length };
      }
      return s;
    });
    if (changed) writeSaved(next);
  }, [open, view, remote]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ category, message, contact: contact.trim() || undefined, context: context.slice(0, 300) }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { id } = await res.json();
      writeSaved([...readSaved(), { id, seen: 0 }]);
      setStatus("done");
      track("Feedback gesendet", { kategorie: category });
      setInfo(id);
      setMessage("");
      setContact("");
    } catch (err) {
      setStatus("error");
      setInfo((err instanceof Error && err.message) || t("fbSendFailed"));
    }
  }

  function close() {
    setOpen(false);
    if (status !== "sending") setStatus("idle");
  }

  function forgetTicket(id: string) {
    writeSaved(readSaved().filter((s) => s.id !== id));
    setRemote((r) => (r ? r.filter((x) => x.id !== id) : r));
  }

  return (
    <>
      <button
        onClick={() => {
          setOpen(true);
          if (unread > 0) openMine();
        }}
        className="relative rounded-full bg-white/10 px-3 py-1 font-bold text-amber-100 ring-1 ring-white/15 transition hover:bg-white/20"
      >
        {t("fbButton")}
        {unread > 0 && (
          <span className="ml-1 rounded-full bg-emerald-500 px-1.5 text-[10px] font-bold text-white">{t("fbNew", { n: unread })}</span>
        )}
      </button>

      <dialog
        ref={dialogRef}
        onClose={close}
        className="m-auto w-[min(92vw,520px)] rounded-2xl bg-slate-900 p-0 text-slate-100 ring-1 ring-amber-300/30 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-sm"
      >
        <div className="p-5">
          <div className="mb-3 flex items-start justify-between">
            <h2 className="font-pirate text-3xl text-amber-300">{t("fbTitle")}</h2>
            <button onClick={close} className="text-2xl leading-none text-slate-400 hover:text-white" aria-label={t("close")}>
              ×
            </button>
          </div>

          <div className="mb-4 flex gap-1 rounded-xl bg-slate-800 p-1 text-sm">
            <button
              onClick={() => setView("new")}
              className={"flex-1 rounded-lg py-1.5 font-semibold " + (view === "new" ? "bg-amber-400 text-slate-900" : "text-slate-300")}
            >
              {t("fbTabNew")}
            </button>
            <button
              onClick={openMine}
              className={"flex-1 rounded-lg py-1.5 font-semibold " + (view === "mine" ? "bg-amber-400 text-slate-900" : "text-slate-300")}
            >
              {t("fbTabMine")}{saved.length > 0 && ` (${saved.length})`}
              {unread > 0 && <span className="ml-1 inline-block h-2 w-2 rounded-full bg-emerald-400" />}
            </button>
          </div>

          {view === "mine" ? (
            <div className="max-h-[60dvh] space-y-3 overflow-y-auto text-sm">
              {saved.length === 0 && <p className="text-slate-400">{t("fbNone")}</p>}
              {loadError && <p className="text-red-300">{loadError}</p>}
              {saved.length > 0 && !remote && !loadError && <p className="text-slate-400">{t("fbLoading")}</p>}
              {[...(remote ?? [])].reverse().map((r) => (
                <div key={r.id} className="rounded-xl bg-slate-800/80 p-3 ring-1 ring-slate-700">
                  <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                    <code className="text-xs text-slate-400">{r.id}</code>
                    {r.found ? (
                      <span className={"rounded px-1.5 py-0.5 text-xs font-semibold " + STATUS_LABEL[r.status].cls}>
                        {t(STATUS_LABEL[r.status].key)}
                      </span>
                    ) : (
                      <span className="text-xs text-slate-500">{t("fbExpired")}</span>
                    )}
                  </div>
                  {r.found ? (
                    <>
                      <p className="text-xs text-slate-400">
                        {catLabel(r.category)} · {new Date(r.createdAt).toLocaleDateString(locale)}
                      </p>
                      <p className="mt-1 line-clamp-3 whitespace-pre-wrap text-slate-200">{r.message}</p>
                      {r.replies.map((a) => (
                        <div key={a.at} className="mt-2 rounded-lg bg-emerald-950/50 p-2 ring-1 ring-emerald-800">
                          <p className="text-xs font-semibold text-emerald-300">
                            {t("fbReplyFrom")} · {new Date(a.at).toLocaleDateString(locale)}
                          </p>
                          <p className="mt-0.5 whitespace-pre-wrap text-slate-100">{a.text}</p>
                        </div>
                      ))}
                      {r.replies.length === 0 && <p className="mt-2 text-xs text-slate-500">{t("fbNoReply")}</p>}
                    </>
                  ) : (
                    <button onClick={() => forgetTicket(r.id)} className="text-xs text-slate-400 underline">
                      {t("fbRemove")}
                    </button>
                  )}
                </div>
              ))}
            </div>
          ) : status === "done" ? (
            <div className="space-y-3 text-sm">
              <p className="rounded-lg bg-emerald-900/40 p-3 text-emerald-200 ring-1 ring-emerald-700">
                {t("fbThanksPre")} <b>{info}</b> {t("fbThanksPost")}
              </p>
              <button onClick={() => setStatus("idle")} className="text-sky-300 underline">
                {t("fbAnother")}
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((c) => (
                  <button
                    type="button"
                    key={c}
                    onClick={() => setCategory(c)}
                    className={
                      "rounded-lg px-2 py-2 text-left font-semibold " +
                      (category === c ? "bg-amber-400 text-slate-900" : "bg-slate-800 hover:bg-slate-700")
                    }
                  >
                    {catLabel(c)}
                  </button>
                ))}
              </div>

              <label className="block">
                <span className="text-sky-200/80">{t("fbMessage")}</span>
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder={t("fbMessagePh")}
                  className="mt-1 w-full rounded-lg bg-slate-800 p-2 text-base sm:text-sm ring-1 ring-sky-800 outline-none focus:ring-2 focus:ring-amber-400"
                />
                <span className="text-xs text-slate-500">{message.length}/2000</span>
              </label>

              <label className="block">
                <span className="text-sky-200/80">{t("fbEmail")}</span>
                <input
                  type="email"
                  autoComplete="email"
                  maxLength={100}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder={t("fbEmailPh")}
                  className="mt-1 w-full rounded-lg bg-slate-800 p-2 text-base sm:text-sm ring-1 ring-sky-800 outline-none focus:ring-2 focus:ring-amber-400"
                />
                <span className="mt-1 block text-xs text-amber-300/90">
                  {t("fbEmailHint")}
                </span>
              </label>

              <p className="text-xs text-slate-400">
                {t("fbPrivacyPre")}{" "}
                <a href="/datenschutz" className="underline">
                  {t("fbPrivacyLink")}
                </a>
                .
              </p>

              {status === "error" && <p className="text-red-300">{info}</p>}

              <button
                type="submit"
                disabled={status === "sending" || message.trim().length < 10}
                className="w-full rounded-xl bg-amber-400 py-2.5 font-semibold text-slate-900 hover:bg-amber-300 disabled:opacity-40"
              >
                {status === "sending" ? t("fbSending") : t("fbSend")}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
