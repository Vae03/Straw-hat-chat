"use client";

// Gedächtnis der KI – liegt nur im Browser des Nutzers (localStorage).
import { useSyncExternalStore } from "react";

const KEY = "opc-memory";
const MAX = 30;
const EMPTY: string[] = [];

let cacheRaw: string | null = null;
let cache: string[] = EMPTY;
const listeners = new Set<() => void>();

function read(): string[] {
  const raw = localStorage.getItem(KEY);
  if (raw !== cacheRaw) {
    cacheRaw = raw;
    try {
      const v = raw ? JSON.parse(raw) : [];
      cache = Array.isArray(v) ? v.filter((x) => typeof x === "string").slice(-MAX) : EMPTY;
    } catch {
      cache = EMPTY;
    }
  }
  return cache;
}

function write(list: string[]) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(-MAX)));
  listeners.forEach((l) => l());
}

function subscribe(cb: () => void) {
  listeners.add(cb);
  window.addEventListener("storage", cb);
  return () => {
    listeners.delete(cb);
    window.removeEventListener("storage", cb);
  };
}

export function useMemory() {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export function remember(fact: string) {
  const f = fact.trim().slice(0, 150);
  if (!f) return;
  const list = read();
  if (list.some((x) => x.toLowerCase() === f.toLowerCase())) return;
  write([...list, f]);
}

/** Wörter für den unscharfen Vergleich. */
const words = (s: string) => new Set(s.toLowerCase().match(/[a-zäöüß0-9]+/g) ?? []);

/**
 * Ersetzt einen alten Fakt durch einen neuen (z. B. Korrektur "Kuzaru" → "Kizaru").
 * Trifft der alte Text nicht exakt, wird der ähnlichste Eintrag genommen (mind. die Hälfte gleicher Wörter).
 */
export function replaceFact(old: string, fact: string) {
  const list = read();
  let idx = list.findIndex((x) => x.toLowerCase() === old.trim().toLowerCase());
  if (idx < 0) {
    const ow = words(old);
    let best = 0;
    list.forEach((x, i) => {
      const xw = words(x);
      const same = [...ow].filter((w) => xw.has(w)).length;
      const score = same / Math.max(ow.size, xw.size, 1);
      if (score > best) {
        best = score;
        idx = i;
      }
    });
    if (best < 0.5) idx = -1;
  }
  const f = fact.trim().slice(0, 150);
  const rest = idx >= 0 ? list.filter((_, i) => i !== idx) : list;
  if (!f || rest.some((x) => x.toLowerCase() === f.toLowerCase())) return write(rest);
  if (idx >= 0) rest.splice(idx, 0, f);
  else rest.push(f);
  write(rest);
}

export function forget(fact: string) {
  write(read().filter((x) => x !== fact));
}

export function forgetAll() {
  write([]);
}
