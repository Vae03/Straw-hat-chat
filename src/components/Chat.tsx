"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import type { Medium } from "@/lib/arcs";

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
  const { messages, sendMessage, status, stop, error, setMessages } = useChat({
    id,
  });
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
    sendMessage({ text }, { body: { mode, medium, progress } });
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
            m.parts.some((p) => p.type.startsWith("tool-"));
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
        {messages.length > 0 && !busy && (
          <button
            type="button"
            onClick={() => setMessages([])}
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
