// Vercel BotID (Basic, kostenlos): hängt an die KI-Anfragen eine unsichtbare
// Browser-Prüfung an. Der Server lehnt Anfragen ohne gültige Prüfung ab,
// damit Scripts das Gemini-Gratis-Kontingent nicht leerräumen können.
import { initBotId } from "botid/client/core";

initBotId({
  protect: [
    { path: "/api/chat", method: "POST" },
    { path: "/api/summary", method: "POST" },
    { path: "/api/feedback", method: "POST" },
    { path: "/api/tickets", method: "POST" },
  ],
});
