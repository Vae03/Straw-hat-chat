import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Datenschutzerklärung – Straw Hat Chat", robots: { index: false } };

export default function Datenschutz() {
  const o = SITE.owner;
  return (
    <LegalPage title="Datenschutzerklärung">
      <p className="text-sm text-slate-400">Stand: {SITE.privacyDate}</p>

      <h2>Kurz zusammengefasst</h2>
      <ul>
        <li>Keine Registrierung, kein Login, keine Werbung, keine Tracking-Cookies.</li>
        <li>
          Deine Chat-Eingaben werden zur Beantwortung an <b>Google (Gemini)</b> übermittelt. Bitte gib
          dort <b>keine persönlichen Daten</b> ein.
        </li>
        <li>Besucherstatistiken werden anonymisiert und ohne Cookies erhoben (Vercel Web Analytics).</li>
        <li>Feedback-Tickets werden gespeichert (max. 90 Tage) und per Discord an den Betreiber weitergeleitet.</li>
      </ul>

      <h2>1. Verantwortlicher</h2>
      <p>
        {[o.name, o.street, o.city, o.country].filter(Boolean).join(", ")}
        <br />
        E-Mail: {o.email}
      </p>

      <h2>2. Hosting und Server-Logs (Vercel)</h2>
      <p>
        Die Website wird bei der Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, USA gehostet.
        Beim Aufruf verarbeitet Vercel technisch notwendige Daten (z. B. IP-Adresse, Datum und Uhrzeit,
        aufgerufene Seite, Browser-Informationen), um die Seite auszuliefern und vor Angriffen zu
        schützen. Server-Logs werden im genutzten Tarif nur kurzzeitig (ca. 1 Stunde) gespeichert.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. f DSGVO (berechtigtes Interesse an einer sicheren und
        stabilen Bereitstellung). Die Übermittlung in die USA erfolgt auf Grundlage des EU-US Data
        Privacy Framework, unter dem Vercel zertifiziert ist, sowie von Standardvertragsklauseln.
        Weitere Informationen:{" "}
        <a href="https://vercel.com/legal/privacy-policy" target="_blank" rel="noreferrer">
          Datenschutzerklärung von Vercel
        </a>
        .
      </p>

      <h2>3. Schutz vor Missbrauch (Vercel Firewall, Bot Protection, BotID, Anfrage-Limit)</h2>
      <p>
        Um die Seite und die KI-Funktionen vor automatisierten Zugriffen (Bots) und Überlastung zu
        schützen, prüft Vercel Anfragen anhand technischer Merkmale des Browsers und der Verbindung
        und begrenzt die Anzahl der Anfragen pro IP-Adresse. Dabei werden keine Cookies zu
        Werbe- oder Analysezwecken gesetzt. Zusätzlich zählen wir, wie viele KI-Anfragen pro Minute und
        pro Tag von einem Anschluss kommen. Dafür speichern wir in der Datenbank von Upstash (siehe
        Abschnitt 8) nur einen täglich wechselnden, nicht umkehrbaren Hash der IP-Adresse samt Zähler;
        diese Einträge werden nach spätestens 24 Stunden automatisch gelöscht. Rechtsgrundlage ist Art. 6
        Abs. 1 lit. f DSGVO (berechtigtes Interesse an der Sicherheit des Angebots).
      </p>

      <h2>4. KI-Chat und Zusammenfassungen (Google Gemini)</h2>
      <p>
        Wenn du im Chat eine Frage stellst oder auf der Karte eine Zusammenfassung abrufst, werden
        deine Eingabe, der bisherige Gesprächsverlauf dieses Chats, dein angegebener Stand
        (Folge/Kapitel), die eingestellte Sprache der Website und ggf. das „Gedächtnis“ der KI (siehe
        Abschnitt 7) an die Gemini API der Google LLC bzw. Google Ireland Limited übermittelt, um
        eine Antwort zu erzeugen. Deine IP-Adresse wird dabei nicht an Google weitergegeben – die
        Anfrage erfolgt über den Server dieser Website.
      </p>
      <p>
        <b>Wichtig:</b> Dieses Projekt nutzt das kostenlose Kontingent der Gemini API. Laut den
        Nutzungsbedingungen von Google dürfen Eingaben und Antworten in diesem Fall zur Verbesserung
        von Google-Produkten verwendet und dabei auch von Menschen gelesen werden. Gib daher{" "}
        <b>keine personenbezogenen oder vertraulichen Daten</b> in den Chat ein.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. b DSGVO (Bereitstellung der von dir angefragten
        Funktion) bzw. Art. 6 Abs. 1 lit. f DSGVO. Eine Übermittlung in die USA ist möglich; Google
        ist unter dem EU-US Data Privacy Framework zertifiziert. Weitere Informationen:{" "}
        <a href="https://ai.google.dev/gemini-api/terms" target="_blank" rel="noreferrer">
          Gemini API Nutzungsbedingungen
        </a>{" "}
        und{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noreferrer">
          Datenschutzerklärung von Google
        </a>
        . Die Website selbst speichert Chatverläufe nicht auf dem Server; sie liegen nur in deinem
        Browser (siehe Abschnitt 7).
      </p>

      <h2>5. One Piece Wiki (Fandom)</h2>
      <p>
        Für aktuelle Informationen und Zusammenfassungen ruft der Server dieser Website Inhalte aus dem
        One Piece Wiki (Fandom, Inc.) ab. Dabei werden keine Daten über dich an Fandom übermittelt –
        nur die gesuchten Seitentitel bzw. Folgennummern.
      </p>

      <h2>6. Besucherstatistik (Vercel Web Analytics) und Ladezeiten (Vercel Speed Insights)</h2>
      <p>
        Zur Verbesserung der Seite nutzen wir Vercel Web Analytics und Vercel Speed Insights. Dabei
        werden <b>keine Cookies</b> gesetzt und keine Daten im Browser gespeichert. Erfasst werden u. a.
        aufgerufene Seiten, Herkunftsseite, Land, Gerätetyp, Browser und Betriebssystem sowie
        Ladezeit-Messwerte. Besucher werden nur über einen täglich wechselnden, aus anonymisierten
        Merkmalen gebildeten Hash unterschieden; eine Identifizierung einzelner Personen oder eine
        seitenübergreifende Verfolgung findet nicht statt. Rechtsgrundlage ist Art. 6 Abs. 1 lit. f
        DSGVO (berechtigtes Interesse an einer anonymen Reichweiten- und Leistungsmessung).{" "}
        <a href="https://vercel.com/docs/analytics/privacy-policy" target="_blank" rel="noreferrer">
          Mehr zu Vercel Web Analytics und Datenschutz
        </a>
        .
      </p>

      <h2>7. Lokale Speicherung im Browser</h2>
      <p>
        Im lokalen Speicher (localStorage) deines Browsers werden gespeichert: deine zuletzt
        eingegebene Folge bzw. dein Kapitel, die von dir gewählte Sprache der Website (beim ersten Besuch
        wird sie nur aus den Spracheinstellungen deines Browsers abgeleitet, ohne etwas zu speichern), deine bisherigen Chatverläufe (damit sie nach dem Neuladen
        noch da sind) und das „Gedächtnis“ der KI – kurze Infos, die du im Chat über dich erzählt hast
        (z. B. deine Lieblingsfigur). Diese Daten liegen nur auf deinem Gerät, nicht auf unserem Server.
        Sie verlassen deinen Browser nur, wenn du eine Frage stellst (siehe Abschnitt 4). Die Speicherung
        ist für die von dir ausdrücklich genutzten Funktionen unbedingt erforderlich (§ 25 Abs. 2 Nr. 2
        TDDDG). Du kannst sie jederzeit löschen: Chat über „Neu“ (auf dem Handy 🧹), Gedächtnis über den 🧠-Knopf, oder
        alles über die Browser-Einstellungen.
      </p>

      <h2>8. Feedback- und Ticket-Funktion (Upstash, Discord)</h2>
      <p>
        Wenn du über die Feedback-Funktion ein Ticket sendest, werden deine Nachricht, die gewählte
        Kategorie, die aktuelle Seite bzw. der Tab sowie – nur falls du sie freiwillig angibst – deine
        E-Mail-Adresse gespeichert und per Discord (Discord Inc., USA) als Direktnachricht an den
        Betreiber weitergeleitet. Gespeichert wird das Ticket in einer Datenbank von Upstash, Inc. (USA,
        Serverstandort Frankfurt), damit der Betreiber antworten und den Status ändern kann. Die
        IP-Adresse wird nicht gespeichert oder weitergegeben.
      </p>
      <p>
        Deine Ticket-Nummern werden in deinem Browser (localStorage) gespeichert, damit du unter „Meine
        Tickets“ Status und Antworten sehen kannst. Wer eine Ticket-Nummer kennt, kann Status und Antwort
        abrufen – die Nummern sind deshalb lang und zufällig. Tickets werden 90 Tage nach der letzten
        Änderung automatisch gelöscht; auf Wunsch auch früher (E-Mail genügt).
      </p>
      <p>
        Wenn du eine E-Mail-Adresse angibst und der Betreiber dein Ticket beantwortet, wird die
        Antwort über das Gmail-Konto des Betreibers (Google) per E-Mail an dich geschickt. Deine
        E-Mail-Adresse wird ausschließlich dafür verwendet – kein Newsletter, keine Weitergabe.
      </p>
      <p>
        Rechtsgrundlage ist Art. 6 Abs. 1 lit. a und f DSGVO.{" "}
        <a href="https://upstash.com/trust/privacy.pdf" target="_blank" rel="noreferrer">
          Datenschutzerklärung von Upstash
        </a>
        ,{" "}
        <a href="https://discord.com/privacy" target="_blank" rel="noreferrer">
          Datenschutzerklärung von Discord
        </a>
        .
      </p>

      <h2>9. Links zu Discord und PayPal</h2>
      <p>
        Auf der Seite gibt es Links zu unserem Discord-Server und zu meiner PayPal.me-Seite für freiwillige Spenden. Beim Laden
        dieser Seite wird dabei nichts an Discord oder PayPal übertragen – erst wenn du auf einen Link klickst, öffnet sich die
        jeweilige Seite und es gelten deren Datenschutzbestimmungen. Wenn du spendest, verarbeitet PayPal deine Zahlungsdaten;
        ich sehe dabei nur das, was PayPal mir bei einer Zahlung anzeigt (z. B. Name, Betrag und ggf. eine Nachricht).{" "}
        <a href="https://www.paypal.com/de/legalhub/paypal/privacy-full" target="_blank" rel="noreferrer">
          Datenschutzerklärung von PayPal
        </a>
        .
      </p>

      <h2>10. Deine Rechte</h2>
      <p>Du hast nach der DSGVO jederzeit das Recht auf:</p>
      <ul>
        <li>Auskunft über die zu dir gespeicherten Daten (Art. 15),</li>
        <li>Berichtigung (Art. 16) und Löschung (Art. 17),</li>
        <li>Einschränkung der Verarbeitung (Art. 18) und Datenübertragbarkeit (Art. 20),</li>
        <li>Widerspruch gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21),</li>
        <li>Widerruf einer erteilten Einwilligung mit Wirkung für die Zukunft (Art. 7 Abs. 3),</li>
        <li>Beschwerde bei einer Datenschutz-Aufsichtsbehörde (Art. 77).</li>
      </ul>
      <p>Wende dich dazu einfach per E-Mail an {o.email}.</p>

      <h2>11. Keine automatisierte Entscheidungsfindung</h2>
      <p>
        Es findet keine automatisierte Entscheidungsfindung oder Profilbildung im Sinne von Art. 22
        DSGVO statt.
      </p>

      <h2>12. Minderjährige</h2>
      <p>
        Die Seite richtet sich an alle One-Piece-Fans. Bitte gib – unabhängig vom Alter – keine
        persönlichen Daten in den Chat oder das Feedback-Formular ein.
      </p>
    </LegalPage>
  );
}
