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

export function forget(fact: string) {
  write(read().filter((x) => x !== fact));
}

export function forgetAll() {
  write([]);
}
