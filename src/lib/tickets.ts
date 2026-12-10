// Ticket-Speicher (Upstash Redis über den Vercel-Marketplace, Gratis-Tarif).
import { randomBytes } from "node:crypto";
import { Redis } from "@upstash/redis";

export type TicketStatus = "neu" | "in_arbeit" | "erledigt";

export type Ticket = {
  id: string;
  category: string;
  message: string;
  contact?: string;
  context: string;
  status: TicketStatus;
  /** mail: Versandstatus der Antwort per E-Mail */
  replies: { text: string; at: number; mail?: "wird_gesendet" | "gesendet" | "fehler" | "keine_email" }[];
  createdAt: number;
  updatedAt: number;
};

/** Tickets werden 90 Tage nach der letzten Änderung automatisch gelöscht. */
export const TTL_SECONDS = 90 * 24 * 60 * 60;

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

export const ticketsConfigured = () => Boolean(url && token);

let client: Redis | null = null;
function redis() {
  if (!client) client = new Redis({ url: url!, token: token! });
  return client;
}

const key = (id: string) => `ticket:${id}`;

// Ohne verwechselbare Zeichen (0/O, 1/I/L).
const ALPHABET = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
/** Zufällige, nicht erratbare Ticket-Nummer, z. B. OPC-7KXQ-M3PA-ZD */
export function newTicketId() {
  const bytes = randomBytes(10);
  const s = Array.from(bytes, (b) => ALPHABET[b % ALPHABET.length]).join("");
  return `OPC-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

export const ticketIdPattern = /^OPC-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{2}$/;

export async function saveTicket(t: Ticket) {
  t.updatedAt = Date.now();
  await redis().set(key(t.id), t, { ex: TTL_SECONDS });
}

export async function getTicket(id: string) {
  return (await redis().get<Ticket>(key(id))) ?? null;
}

export async function getTickets(ids: string[]) {
  if (ids.length === 0) return [];
  const list = await redis().mget<(Ticket | null)[]>(...ids.map(key));
  return list;
}
