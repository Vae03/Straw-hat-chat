// Schickt Antworten auf Tickets per E-Mail – über das Gmail-Konto des Betreibers (SMTP).
// Benötigt: GMAIL_USER (deine Gmail-Adresse) und GMAIL_APP_PASSWORD (App-Passwort, Secret).
import nodemailer, { type Transporter } from "nodemailer";
import type { Ticket } from "@/lib/tickets";

export const mailConfigured = () =>
  Boolean(process.env.GMAIL_USER && process.env.GMAIL_APP_PASSWORD);

let transport: Transporter | null = null;
function smtp() {
  if (!transport) {
    transport = nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user: process.env.GMAIL_USER, pass: process.env.GMAIL_APP_PASSWORD?.replace(/\s/g, "") },
    });
  }
  return transport;
}

const SITE = "https://one-piece-chat-peach.vercel.app";

/** Antwort an den Nutzer schicken (nur Text – kein HTML, damit nichts eingeschleust werden kann). */
export async function sendReplyMail(t: Ticket, reply: string) {
  if (!t.contact) throw new Error("Keine E-Mail-Adresse im Ticket.");
  const quoted = t.message
    .split("\n")
    .map((l) => `> ${l}`)
    .join("\n");
  await smtp().sendMail({
    from: { name: "One-Piece Chat", address: process.env.GMAIL_USER! },
    to: t.contact,
    subject: `Antwort auf dein Ticket ${t.id} – One-Piece Chat`,
    text: `Ahoi! 🏴‍☠️

Danke für dein Feedback zum One-Piece Chat. Hier ist die Antwort auf dein Ticket ${t.id}:

${reply}

――――――――――
Deine Nachricht (${t.category}):
${quoted}

Du kannst einfach auf diese Mail antworten.
Status und Antworten siehst du auch auf ${SITE} unter „💬 Feedback → Meine Tickets“.

Diese Mail wurde verschickt, weil du beim Feedback deine E-Mail-Adresse angegeben hast.
Datenschutz: ${SITE}/datenschutz`,
  });
}
