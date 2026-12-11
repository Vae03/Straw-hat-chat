"use client";

// Mehrsprachigkeit: Sprache kommt aus dem Browser (beim ersten Besuch) oder der eigenen Auswahl (localStorage).
import { track } from "@vercel/analytics";
import { useCallback, useEffect, useSyncExternalStore } from "react";
import { de, type Dict } from "./de";
import { en } from "./en";
import { es } from "./es";
import { fr } from "./fr";
import { it } from "./it";
import { ja } from "./ja";
import { pl } from "./pl";
import { pt } from "./pt";
import { tr } from "./tr";

export const LANGS = [
  { code: "de", name: "Deutsch", flag: "🇩🇪", locale: "de-DE" },
  { code: "en", name: "English", flag: "🇬🇧", locale: "en-GB" },
  { code: "es", name: "Español", flag: "🇪🇸", locale: "es-ES" },
  { code: "fr", name: "Français", flag: "🇫🇷", locale: "fr-FR" },
  { code: "it", name: "Italiano", flag: "🇮🇹", locale: "it-IT" },
  { code: "pt", name: "Português", flag: "🇧🇷", locale: "pt-BR" },
  { code: "pl", name: "Polski", flag: "🇵🇱", locale: "pl-PL" },
  { code: "tr", name: "Türkçe", flag: "🇹🇷", locale: "tr-TR" },
  { code: "ja", name: "日本語", flag: "🇯🇵", locale: "ja-JP" },
] as const;

export type Lang = (typeof LANGS)[number]["code"];
export const LANG_CODES = LANGS.map((l) => l.code) as unknown as [Lang, ...Lang[]];

const DICTS: Record<Lang, Dict> = { de, en, es, fr, it, pt, pl, tr, ja };

const KEY = "opc-lang";
const listeners = new Set<() => void>();
const isLang = (v: unknown): v is Lang => typeof v === "string" && (LANG_CODES as string[]).includes(v);

/** Erste unterstützte Sprache aus den Browser-Einstellungen, sonst Englisch. */
function detect(): Lang {
  for (const l of navigator.languages ?? [navigator.language]) {
    const code = l.toLowerCase().split("-")[0];
    if (isLang(code)) return code;
  }
  return "en";
}

function read(): Lang {
  const saved = localStorage.getItem(KEY);
  return isLang(saved) ? saved : detect();
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  return () => listeners.delete(cb);
}

export function setLang(l: Lang) {
  localStorage.setItem(KEY, l);
  track("Sprache gewählt", { sprache: l });
  listeners.forEach((fn) => fn());
}

export type T = (key: keyof Dict, vars?: Record<string, string | number>) => string;

/** Aktuelle Sprache + Übersetzungsfunktion. */
export function useI18n() {
  const lang = useSyncExternalStore(subscribe, read, () => "de" as Lang);
  const dict = DICTS[lang];
  const t: T = useCallback(
    (key, vars) => {
      let s = dict[key] ?? de[key];
      if (vars) for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v));
      return s;
    },
    [dict],
  );

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const locale = LANGS.find((l) => l.code === lang)!.locale;
  return { lang, t, locale };
}

// Die wenigen deutschen Eigennamen (Arcs, Meere, Inseln) für andere Sprachen auf Englisch.
const EN_NAMES: Record<string, string> = {
  Fischmenscheninsel: "Fish-Man Island",
  "Neue Welt": "New World",
  Himmel: "Sky",
};
export function localName(name: string, lang: Lang, wiki?: string) {
  if (lang === "de") return name;
  return EN_NAMES[name] ?? wiki ?? name;
}
