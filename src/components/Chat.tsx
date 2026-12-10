"use client";

import { useChat } from "@ai-sdk/react";
import type { UIMessage } from "ai";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Medium } from "@/lib/arcs";
import { forget, forgetAll, remember, useMemory } from "@/lib/memory";

const MAX_SAVED = 40;
const storeKey = (id: string) => `opc-chat-${id}`;

/** Merk-Aufrufe der KI aus einer Nachricht holen. */
function memoryFacts(m: UIMessage) {
  const out: { id: string; fakt: string }[] = [];
  for (const p of m.parts) {
    if (p.type === "tool-merken" && "input" in p && p.input && typeof p.input === "object" && "fakt" in p.input) {
      out.push({ id: p.toolCallId, fakt: String((p.input as { fakt: unknown }).fakt) });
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
};

export default function Chat({
  id,
  mode,
  medium,
  progress,
  disabled,
  placeholder,
  emptyHint,
}: Props) {
  const memory = useMemory();
  const [showMemory, setShowMemory] = useState(false);
  const { messages, sendMessage, status, stop, error, setMessages } = useChat({
    id,
    onFinish: ({ message, messages: all }) => {
      // Neue Fakten ins Gedächtnis, Verlauf im Browser sichern.
      memoryFacts(message).forEach((f) => remember(f.fakt));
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

  function submit(e: React.FormEvent) {
    e.preventDefault();
    const text = input.trim();
    if (!text || busy || disabled) return;
    // Stand wird bei jeder Nachricht mitgeschickt – so gilt immer der aktuelle Wert.
    sendMessage({ text }, { body: { mode, medium, progress, memory } });
    setInput("");
  }

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex-1 space-y-4 overflow-y-auto px-1 py-4">
        {messages.length === 0 && (
          <div className="mx-auto max-w-md py-10 text-center text-sm text-sky-200/70">
            {emptyHint}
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
              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={
                  m.role === "user"
                    ? "max-w-[85%] rounded-2xl rounded-br-sm bg-amber-400 px-4 py-2 text-slate-900"
                    : "prose-chat max-w-[85%] rounded-2xl rounded-bl-sm bg-slate-800/80 px-4 py-3 text-slate-100 ring-1 ring-sky-900"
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
                    🧠 Gemerkt: {f.fakt}
                  </p>
                ))}
                {lookingUp && busy && (
                  <p className="text-sm text-sky-200/70">📖 Schlage im One Piece Wiki nach …</p>
                )}
                {sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-slate-700 pt-2 text-xs">
                    <span className="text-slate-400">📖 Wiki:</span>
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
          <div className="text-sm text-sky-200/70">Die KI denkt nach …</div>
        )}
        {error && (
          <div className="rounded-lg bg-red-950/60 px-3 py-2 text-sm text-red-200 ring-1 ring-red-800">
            Fehler: {error.message || "Anfrage fehlgeschlagen."} Ist der
            GOOGLE_GENERATIVE_AI_API_KEY in .env.local gesetzt?
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {showMemory && (
        <div className="mb-2 rounded-xl bg-slate-900/95 p-3 text-sm ring-1 ring-emerald-800">
          <div className="mb-2 flex items-center justify-between">
            <b className="text-emerald-300">🧠 Das weiß die KI über dich</b>
            <button type="button" onClick={() => setShowMemory(false)} className="text-slate-400 hover:text-white" aria-label="Schließen">
              ×
            </button>
          </div>
          {memory.length === 0 ? (
            <p className="text-slate-400">
              Noch nichts. Erzähl einfach im Chat, wer deine Lieblingsfigur ist oder wie du heißt – die KI merkt es sich.
            </p>
          ) : (
            <>
              <ul className="space-y-1">
                {memory.map((f) => (
                  <li key={f} className="flex items-center justify-between gap-2 rounded-lg bg-slate-800 px-2 py-1">
                    <span>{f}</span>
                    <button type="button" onClick={() => forget(f)} className="text-slate-400 hover:text-red-300" aria-label="Vergessen">
                      🗑️
                    </button>
                  </li>
                ))}
              </ul>
              <button type="button" onClick={forgetAll} className="mt-2 text-xs text-red-300 underline">
                Alles vergessen
              </button>
            </>
          )}
          <p className="mt-2 text-[11px] text-slate-500">Wird nur in deinem Browser gespeichert und bei Fragen mitgeschickt.</p>
        </div>
      )}

      <form onSubmit={submit} className="flex gap-2 border-t border-sky-900/60 pt-3">
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          maxLength={2000}
          placeholder={disabled ? "Bitte zuerst deine Folge eingeben" : placeholder}
          disabled={disabled}
          className="flex-1 rounded-xl bg-slate-900 px-4 py-3 text-slate-100 ring-1 ring-sky-800 outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-amber-400 disabled:opacity-50"
        />
        {busy ? (
          <button
            type="button"
            onClick={stop}
            className="rounded-xl bg-slate-700 px-4 font-semibold text-slate-100 hover:bg-slate-600"
          >
            Stopp
          </button>
        ) : (
          <button
            type="submit"
            disabled={disabled || !input.trim()}
            className="rounded-xl bg-amber-400 px-5 font-semibold text-slate-900 hover:bg-amber-300 disabled:opacity-40"
          >
            Senden
          </button>
        )}
        <button
          type="button"
          onClick={() => setShowMemory((v) => !v)}
          title="Gedächtnis der KI"
          className="rounded-xl px-3 text-slate-300 ring-1 ring-slate-700 hover:text-emerald-300"
        >
          🧠{memory.length > 0 && <span className="ml-1 text-xs">{memory.length}</span>}
        </button>
        {messages.length > 0 && !busy && (
          <button
            type="button"
            onClick={clearChat}
            title="Chat leeren"
            className="rounded-xl px-3 text-slate-400 ring-1 ring-slate-700 hover:text-slate-200"
          >
            Neu
          </button>
        )}
      </form>
      <p className="mt-1 text-center text-[11px] text-slate-500">
        Deine Eingaben werden zur Beantwortung an Google Gemini gesendet – bitte keine persönlichen Daten eingeben.
      </p>
    </div>
  );
}
