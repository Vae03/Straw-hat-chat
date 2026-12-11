"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import { track } from "@vercel/analytics";
import type { Medium } from "@/lib/arcs";
import { useI18n, type T } from "@/lib/i18n";
import { forget, forgetAll, remember, replaceFact, useMemory } from "@/lib/memory";

const MAX_SAVED = 40;
const storeKey = (id: string) => `opc-chat-${id}`;
/** So lange darf ein Antwort-Stream ohne neue Zeichen hängen, bevor neu versucht wird. */
const STALL_MS = 40_000;

/** Fehler vom Server (Code) in einen verständlichen Text übersetzen. */
function errorText(message: string | undefined, t: T) {
  if (message === "quota") return t("errQuota");
  if (message === "overloaded") return t("errOverloaded");
  if (!message || message === "error" || message.startsWith("{") || message.length > 200) return t("errGeneric");
  return `${t("errGeneric")} (${message})`;
}

/** Merk-Aufrufe der KI aus einer Nachricht holen. */
function memoryFacts(m: UIMessage) {
  const out: { id: string; fakt: string; ersetzt?: string }[] = [];
  for (const p of m.parts) {
    if (p.type === "tool-merken" && "input" in p && p.input && typeof p.input === "object" && "fakt" in p.input) {
      const input = p.input as { fakt: unknown; ersetzt?: unknown };
      out.push({
        id: p.toolCallId,
        fakt: String(input.fakt),
        ersetzt: typeof input.ersetzt === "string" && input.ersetzt.trim() ? input.ersetzt : undefined,
      });
    }
  }
  return out;
}

type Props = {
  id: string;
  mode: "spoilerfree" | "full";
  medium?: Medium;
  progress?: number;
  disabled?: boolean;
  placeholder: string;
  emptyHint: React.ReactNode;
  /** Klickbare Beispielfragen im leeren Chat. */
  suggestions?: string[];
};

export default function Chat({
  id,
  mode,
  medium,
  progress,
  disabled,
  placeholder,
  emptyHint,
  suggestions = [],
}: Props) {
  const memory = useMemory();
  const { t, lang } = useI18n();
  const [showMemory, setShowMemory] = useState(false);
  const { messages, sendMessage, regenerate, status, stop, error, setMessages } = useChat({
    id,
    onFinish: ({ message, messages: all }) => {
      // Neue Fakten ins Gedächtnis, Verlauf im Browser sichern.
      memoryFacts(message).forEach((f) => (f.ersetzt ? replaceFact(f.ersetzt, f.fakt) : remember(f.fakt)));
      try {
        localStorage.setItem(storeKey(id), JSON.stringify(all.slice(-MAX_SAVED)));
      } catch {
        /* Speicher voll – egal */
      }
    },
  });

  // Gespeicherten Verlauf nach dem Laden wiederherstellen.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(storeKey(id));
      if (raw) setMessages(JSON.parse(raw));
    } catch {
      localStorage.removeItem(storeKey(id));
    }
  }, [id, setMessages]);

  function clearChat() {
    setMessages([]);
    localStorage.removeItem(storeKey(id));
  }
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);
  const busy = status === "submitted" || status === "streaming";

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, status]);

  // Stand, Gedächtnis und Sprache gehen bei jeder Anfrage mit – so gilt immer der aktuelle Wert.
  const body = () => ({ mode, medium, progress, memory, lang });

  // Abgebrochene Antworten (Gemini überlastet, Stream hängt) einmal automatisch neu anfordern.
  const [autoRetried, setAutoRetried] = useState(false);
  const [stalled, setStalled] = useState(false);

  function retry() {
    setStalled(false);
    regenerate({ body: body() });
  }

  const autoRetry = useEffectEvent(() => {
    if (autoRetried) return false;
    setAutoRetried(true);
    retry();
    return true;
  });

  // Fehler → nach kurzer Pause einmal still neu versuchen (außer das Kontingent ist leer).
  useEffect(() => {
    if (status !== "error" || error?.message === "quota" || autoRetried) return;
    const timer = setTimeout(autoRetry, 2000);
    return () => clearTimeout(timer);
  }, [status, error, autoRetried]);

  // Wächter: kommt während einer Antwort lange nichts Neues, Stream abbrechen und neu versuchen.
  const onStall = useEffectEvent(() => {
    stop();
    if (!autoRetry()) setStalled(true);
  });
  useEffect(() => {
    if (!busy) return;
    const timer = setTimeout(onStall, STALL_MS);
    return () => clearTimeout(timer);
  }, [busy, messages]);

  function send(raw: string) {
    const text = raw.trim();
    if (!text || busy || disabled) return;
    setAutoRetried(false);
    setStalled(false);
    sendMessage({ text }, { body: body() });
    track("Chat-Nachricht", { modus: mode, sprache: lang, medium });
    setInput("");
  }

  function submit(e: React.FormEvent) {
    e.preventDefault();
    send(input);
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-1 py-4">
        {messages.length === 0 && (
          <div className="float-in mx-auto max-w-lg py-4 text-center">
            <div className="panel rounded-3xl px-5 py-6 text-sm text-sky-100/85">{emptyHint}</div>
            {suggestions.length > 0 && (
              <div className="mt-4 flex flex-wrap justify-center gap-2">
                {suggestions.map((q, i) => (
                  <button
                    key={q}
                    type="button"
                    disabled={disabled || busy}
                    onClick={() => send(q)}
                    style={{ animationDelay: `${0.1 + i * 0.07}s` }}
                    className="float-in rounded-full bg-slate-950/60 px-3.5 py-1.5 text-xs font-bold text-amber-100 ring-1 ring-amber-300/30 backdrop-blur transition hover:-translate-y-0.5 hover:bg-amber-300 hover:text-amber-950 disabled:opacity-40 disabled:hover:translate-y-0 disabled:hover:bg-slate-950/60 disabled:hover:text-amber-100"
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {messages.map((m) => {
          // Gelesene Wiki-Seiten als Quellen anzeigen.
          const sources: { id: string; url: string; title: string }[] = [];
          for (const p of m.parts) {
            if (
              p.type === "tool-wikiSeite" &&
              p.state === "output-available" &&
              p.output &&
              typeof p.output === "object" &&
              "url" in p.output
            ) {
              const out = p.output as { url: string; title: string };
              if (!sources.some((s) => s.url === out.url))
                sources.push({ id: p.toolCallId, url: out.url, title: out.title });
            }
          }
          const lookingUp =
            m.role === "assistant" &&
            !m.parts.some((p) => p.type === "text") &&
            m.parts.some((p) => p.type.startsWith("tool-wiki") || p.type === "tool-aktuellerStand");
          const facts = m.role === "assistant" ? memoryFacts(m) : [];
          return (
            <div
              key={m.id}
              className={"float-in flex items-end gap-2 " + (m.role === "user" ? "justify-end" : "justify-start")}
            >
              {m.role === "assistant" && (
                <span className="mb-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-gradient-to-b from-sky-700 to-sky-950 text-base ring-2 ring-amber-300/50" aria-hidden>
                  🧭
                </span>
              )}
              <div
                className={
                  m.role === "user"
                    ? "max-w-[82%] rounded-2xl rounded-br-md bg-gradient-to-b from-amber-200 to-amber-400 px-4 py-2 font-semibold text-amber-950 shadow-[0_8px_20px_-10px_rgba(245,196,81,0.8)]"
                    : "panel prose-chat max-w-[85%] rounded-2xl rounded-bl-md px-4 py-3 text-slate-100"
                }
              >
                {m.parts.map((part, i) =>
                  part.type === "text" ? (
                    m.role === "user" ? (
                      <p key={i} className="whitespace-pre-wrap">
                        {part.text}
                      </p>
                    ) : (
                      <ReactMarkdown key={i}>{part.text}</ReactMarkdown>
                    )
                  ) : null,
                )}
                {facts.map((f) => (
                  <p key={f.id} className="mt-2 text-xs text-emerald-300/90">
                    🧠 {f.ersetzt ? t("corrected") : t("remembered")}: {f.fakt}
                  </p>
                ))}
                {lookingUp && busy && (
                  <p className="text-sm text-sky-200/80">{t("wikiLookup")}</p>
                )}
                {sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-amber-200/15 pt-2 text-xs">
                    <span className="text-slate-400">{t("wiki")}</span>
                    {sources.map((s) => (
                      <a
                        key={s.id}
                        href={s.url}
                        target="_blank"
                        rel="noreferrer"
                        className="text-sky-300 underline hover:text-sky-200"
                      >
                        {s.title}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {status === "submitted" && (
          <div className="float-in flex items-end gap-2">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-b from-sky-700 to-sky-950 ring-2 ring-amber-300/50" aria-hidden>
              🧭
            </span>
            <div className="panel rounded-2xl rounded-bl-md px-4 py-2.5 text-sm text-sky-100/80">
              <span className="typing mr-2 font-black text-amber-300">
                <span>•</span>
                <span>•</span>
                <span>•</span>
              </span>
              {autoRetried ? t("retrying") : t("thinking")}
            </div>
          </div>
        )}
        {(error || stalled) && !busy && !(status === "error" && !autoRetried && error?.message !== "quota") && (
          <div className="float-in flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-red-950/70 px-4 py-2.5 text-sm text-red-100 ring-1 ring-red-500/50 backdrop-blur">
            <span>{stalled ? t("errOverloaded") : errorText(error?.message, t)}</span>
            <button
              type="button"
              onClick={retry}
              className="brass-btn shrink-0 rounded-full px-3 py-1 text-xs font-extrabold"
            >
              {t("retry")}
            </button>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {showMemory && (
        <div className="panel float-in mb-2 rounded-2xl p-3 text-sm">
          <div className="mb-2 flex items-center justify-between">
            <b className="text-emerald-300">{t("memoryTitle")}</b>
            <button type="button" onClick={() => setShowMemory(false)} className="text-slate-400 hover:text-white" aria-label={t("close")}>
              ×
            </button>
          </div>
          {memory.length === 0 ? (
            <p className="text-slate-400">
              {t("memoryEmpty")}
            </p>
          ) : (
            <>
              <ul className="space-y-1">
                {memory.map((f) => (
                  <li key={f} className="flex items-center justify-between gap-2 rounded-lg bg-slate-950/60 px-2 py-1">
                    <span>{f}</span>
                    <button type="button" onClick={() => forget(f)} className="text-slate-400 hover:text-red-300" aria-label={t("forget")}>
                      🗑️
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={forgetAll} className="mt-2 text-xs text-red-300 underline">
                {t("forgetAll")}
              </button>
            </>
          )}
          <p className="mt-2 text-[11px] text-slate-500">{t("memoryNote")}</p>
        </div>
      )}

      <form onSubmit={submit} className="panel flex gap-1.5 rounded-2xl p-1.5">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder={disabled ? t("firstEnter", { unit: t(medium === "manga" ? "chapter" : "episode") }) : placeholder}
          disabled={disabled}
          className="min-w-0 flex-1 rounded-xl bg-slate-950/60 px-3 py-2.5 text-[16px] text-slate-100 sm:px-4 sm:py-3 outline-none placeholder:text-slate-400 focus:ring-2 focus:ring-amber-300/70 disabled:opacity-50"
        />
        {busy ? (
          <button
            type="button"
            onClick={stop}
            className="rounded-xl bg-slate-700 px-4 font-bold text-slate-100 hover:bg-slate-600"
          >
            {t("stop")}
          </button>
        ) : (
          <button
            type="submit"
            disabled={disabled || !input.trim()}
            className="brass-btn rounded-xl px-4 font-extrabold disabled:opacity-40 sm:px-5"
          >
            <span className="sm:hidden">⛵</span>
            <span className="hidden sm:inline">{t("send")}</span>
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowMemory((v) => !v)}
          title={t("memoryButton")}
          className="rounded-xl px-2 text-slate-200 hover:bg-white/10 hover:text-emerald-300 sm:px-3"
        >
          🧠{memory.length > 0 && <span className="ml-1 text-xs">{memory.length}</span>}
        </button>
        {messages.length > 0 && !busy && (
          <button
            type="button"
            onClick={clearChat}
            title={t("newChatTitle")}
            className="rounded-xl px-2 text-sm font-bold text-slate-300 hover:bg-white/10 hover:text-white sm:px-3"
          >
            <span className="sm:hidden">🧹</span>
            <span className="hidden sm:inline">{t("newChat")}</span>
          </button>
        )}
      </form>
      <p className="mt-1 text-center text-[10px] leading-tight text-slate-300/60 sm:text-[11px]">
        {t("geminiNote")}
      </p>
    </div>
  );
}
