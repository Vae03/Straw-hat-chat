import { checkBotId } from "botid/server";

/** Gibt eine 403-Antwort zurück, wenn die Anfrage von einem Bot kommt – sonst null. */
export async function rejectBots(): Promise<Response | null> {
  const { isBot } = await checkBotId();
  if (!isBot) return null;
  return new Response(
    "Zugriff verweigert: Die Anfrage sieht nach einem Bot aus. Bitte lade die Seite neu und versuch es nochmal.",
    { status: 403 },
  );
}
