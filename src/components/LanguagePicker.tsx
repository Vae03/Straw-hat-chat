"use client";

import { useEffect, useRef, useState } from "react";
import Flag from "@/components/Flag";
import { LANGS, setLang, useI18n } from "@/lib/i18n";

/** Kleiner Flaggen-Knopf im Header, öffnet die Sprachliste. */
export default function LanguagePicker() {
  const { lang, t } = useI18n();
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const current = LANGS.find((l) => l.code === lang)!;

  useEffect(() => {
    if (!open) return;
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
        aria-label={t("language")}
        title={t("language")}
        className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-950/50 ring-1 ring-amber-300/30 backdrop-blur transition hover:scale-110 hover:bg-slate-900/80"
      >
        <Flag code={current.code} className="h-7 w-7" />
      </button>
      {open && (
        <div
          role="listbox"
          className="float-in absolute top-full right-0 z-50 mt-2 w-44 rounded-2xl border border-amber-300/25 bg-[#06152b]/97 p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)] backdrop-blur-xl"
        >
          {LANGS.map((l) => (
            <button
              key={l.code}
              type="button"
              role="option"
              aria-selected={l.code === lang}
              onClick={() => {
                setLang(l.code);
                setOpen(false);
              }}
              className={
                "flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm transition " +
                (l.code === lang ? "bg-amber-300 font-extrabold text-amber-950" : "text-sky-50 hover:bg-white/10")
              }
            >
              <Flag code={l.code} className="h-5 w-5" />
              {l.name}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
