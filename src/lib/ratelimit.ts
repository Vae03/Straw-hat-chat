// Einfaches Rate-Limit pro Besucher für die KI-Endpunkte (schützt das Gemini-Gratis-Kontingent).
// Nutzt die vorhandene Upstash-Redis-Datenbank. Gespeichert wird nur ein gesalzener Hash der
// IP-Adresse (nicht umkehrbar), der nach spätestens 24 Stunden automatisch verfällt.
import { createHash } from "node:crypto";
import { Redis } from "@upstash/redis";

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
let client: Redis | null = null;

type Rule = { name: string; perMinute: number; perDay: number };

export const CHAT_LIMIT: Rule = { name: "chat", perMinute: 12, perDay: 300 };
export const SUMMARY_LIMIT: Rule = { name: "sum", perMinute: 20, perDay: 400 };

function visitor(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || req.headers.get("x-real-ip") || "unknown";
  // Täglich wechselndes Salz → kein dauerhaft wiedererkennbarer Wert.
  const day = new Date().toISOString().slice(0, 10);
  return createHash("sha256").update(`${day}|${token ?? ""}|${ip}`).digest("hex").slice(0, 24);
}

/** Gibt eine 429-Antwort zurück, wenn das Limit erreicht ist – sonst null. Bei Redis-Fehlern wird nichts blockiert. */
export async function rateLimit(req: Request, rule: Rule): Promise<Response | null> {
  if (!url || !token) return null;
  try {
    client ??= new Redis({ url, token });
    const id = visitor(req);
    const minute = Math.floor(Date.now() / 60_000);
    const kMin = `rl:${rule.name}:m:${id}:${minute}`;
    const kDay = `rl:${rule.name}:d:${id}`;
    const p = client.pipeline();
    p.incr(kMin);
    p.expire(kMin, 70);
    p.incr(kDay);
    p.expire(kDay, 86_400, "NX");
    const [m, , d] = (await p.exec()) as [number, unknown, number, unknown];
    if (m > rule.perMinute || d > rule.perDay) {
      return new Response("slow", { status: 429, headers: { "Retry-After": m > rule.perMinute ? "60" : "3600" } });
    }
  } catch (e) {
    console.error("rate limit", e);
  }
  return null;
}
