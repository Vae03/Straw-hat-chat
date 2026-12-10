import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import { SITE } from "@/lib/site";

export const metadata: Metadata = { title: "Impressum – One-Piece Chat", robots: { index: false } };

export default function Impressum() {
  const o = SITE.owner;
  return (
    <LegalPage title="Impressum">
      <h2>Angaben gemäß § 5 DDG</h2>
      <p>
        {o.name}
        <br />
        {o.street && (
          <>
            {o.street}
            <br />
          </>
        )}
        {o.city}
        <br />
        {o.country}
      </p>

      <h2>Kontakt</h2>
      <p>E-Mail: {o.email}</p>
      <p>Alternativ über die Feedback-Funktion auf der Startseite.</p>

      <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
      <p>
        {o.name}, Anschrift wie oben.
      </p>

      <h2>Art des Angebots</h2>
      <p>
        Der One-Piece Chat ist ein privates, nicht-kommerzielles Fan-Projekt. Es gibt keine Werbung,
        keine Bezahlfunktionen und keine Gewinnerzielungsabsicht.
      </p>

      <h2>Hinweis zu Urheber- und Markenrechten</h2>
      <p>
        <i>One Piece</i> sowie alle zugehörigen Namen, Figuren und Marken sind Eigentum von Eiichiro
        Oda, Shueisha und Toei Animation. Dieses Projekt steht in keiner Verbindung zu den
        Rechteinhabern. Die Weltkarte ist eine eigene, schematische Zeichnung.
      </p>
      <p>
        Handlungszusammenfassungen basieren auf Inhalten des{" "}
        <a href="https://onepiece.fandom.com" target="_blank" rel="noreferrer">
          One Piece Wiki
        </a>{" "}
        (Lizenz{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noreferrer">
          CC BY-SA
        </a>
        ) und werden von einer KI neu formuliert.
      </p>

      <h2>Haftung für Inhalte</h2>
      <p>
        Die Antworten im Chat und die Zusammenfassungen werden automatisch von einer künstlichen
        Intelligenz (Google Gemini) erzeugt. Sie können fehlerhaft oder unvollständig sein und
        trotz Spoilerschutz Inhalte vorwegnehmen. Für die Richtigkeit wird keine Gewähr übernommen.
      </p>

      <h2>Haftung für Links</h2>
      <p>
        Diese Website enthält Links zu externen Websites Dritter, auf deren Inhalte kein Einfluss
        besteht. Für diese fremden Inhalte ist stets der jeweilige Anbieter verantwortlich. Bei
        Bekanntwerden von Rechtsverletzungen werden derartige Links umgehend entfernt.
      </p>

      <h2>Streitschlichtung</h2>
      <p>
        Es besteht keine Verpflichtung und keine Bereitschaft, an Streitbeilegungsverfahren vor einer
        Verbraucherschlichtungsstelle teilzunehmen.
      </p>
    </LegalPage>
  );
}
