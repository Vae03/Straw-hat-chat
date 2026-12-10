"use client";

import { useEffect, useRef, useState } from "react";

const CATEGORIES = ["🐞 Fehler", "💡 Idee", "📖 Falsche Info / Spoiler", "💬 Sonstiges"] as const;

export default function Feedback({ context }: { context: string }) {
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState<string>(CATEGORIES[0]);
  const [message, setMessage] = useState("");
  const [contact, setContact] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
  const [info, setInfo] = useState("");
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
  }, [open]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("sending");
    try {
      const res = await fetch("/api/feedback", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ category, message, contact: contact || undefined, context, website }),
      });
      if (!res.ok) throw new Error(await res.text());
      const { id } = await res.json();
      setStatus("done");
      setInfo(id);
      setMessage("");
      setContact("");
    } catch (err) {
      setStatus("error");
      setInfo(err instanceof Error ? err.message : "Senden fehlgeschlagen.");
    }
  }

  function close() {
    setOpen(false);
    if (status !== "sending") setStatus("idle");
  }

  return (
    <>
      <button onClick={() => setOpen(true)} className="text-sky-300 hover:text-sky-200">
        💬 Feedback
      </button>

      <dialog
        ref={dialogRef}
        onClose={close}
        className="m-auto w-[min(92vw,480px)] rounded-2xl bg-slate-900 p-0 text-slate-100 ring-1 ring-sky-800 backdrop:bg-black/60"
      >
        <div className="p-5">
          <div className="mb-3 flex items-start justify-between">
            <h2 className="text-xl font-bold text-amber-300">Feedback senden</h2>
            <button onClick={close} className="text-2xl leading-none text-slate-400 hover:text-white" aria-label="Schließen">
              ×
            </button>
          </div>

          {status === "done" ? (
            <div className="space-y-3 text-sm">
              <p className="rounded-lg bg-emerald-900/40 p-3 text-emerald-200 ring-1 ring-emerald-700">
                ✅ Danke! Dein Ticket <b>{info}</b> ist angekommen.
              </p>
              <button onClick={() => setStatus("idle")} className="text-sky-300 underline">
                Noch ein Ticket schreiben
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
                    {c}
                  </button>
                ))}
              </div>

              <label className="block">
                <span className="text-sky-200/80">Deine Nachricht</span>
                <textarea
                  required
                  minLength={10}
                  maxLength={2000}
                  rows={5}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Was ist dir aufgefallen? Was wünschst du dir?"
                  className="mt-1 w-full rounded-lg bg-slate-800 p-2 ring-1 ring-sky-800 outline-none focus:ring-2 focus:ring-amber-400"
                />
                <span className="text-xs text-slate-500">{message.length}/2000</span>
              </label>

              <label className="block">
                <span className="text-sky-200/80">Kontakt für Rückfragen (optional)</span>
                <input
                  maxLength={100}
                  value={contact}
                  onChange={(e) => setContact(e.target.value)}
                  placeholder="z. B. Discord-Name oder E-Mail"
                  className="mt-1 w-full rounded-lg bg-slate-800 p-2 ring-1 ring-sky-800 outline-none focus:ring-2 focus:ring-amber-400"
                />
              </label>

              {/* Honeypot – für Menschen unsichtbar */}
              <input
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                name="website"
                className="absolute -left-[9999px] h-0 w-0 opacity-0"
              />

              <p className="text-xs text-slate-400">
                Dein Feedback wird per Discord an den Betreiber weitergeleitet. Gib bitte keine
                sensiblen Daten an. Mehr in der{" "}
                <a href="/datenschutz" className="underline">
                  Datenschutzerklärung
                </a>
                .
              </p>

              {status === "error" && <p className="text-red-300">{info}</p>}

              <button
                type="submit"
                disabled={status === "sending" || message.trim().length < 10}
                className="w-full rounded-xl bg-amber-400 py-2.5 font-semibold text-slate-900 hover:bg-amber-300 disabled:opacity-40"
              >
                {status === "sending" ? "Wird gesendet …" : "Ticket senden"}
              </button>
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
