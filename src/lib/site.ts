// Angaben für Impressum und Datenschutzerklärung.
// ⚠️ Vor dem Veröffentlichen ausfüllen! Solange Platzhalter drinstehen,
// zeigen Impressum und Datenschutz einen gelben Hinweis.
// Tipp: Statt der Privatadresse kann eine Impressums-/Zustelladresse
// (Impressum-Service) verwendet werden.

export const SITE = {
  name: "One-Piece Chat",
  url: "https://one-piece-chat-peach.vercel.app",
  owner: {
    name: "[Vorname Nachname]",
    street: "[Straße Hausnummer]",
    city: "[PLZ Ort]",
    country: "Deutschland",
    email: "[E-Mail-Adresse]",
  },
  /** Stand der Datenschutzerklärung */
  privacyDate: "10. Dezember 2026",
};

export const hasPlaceholders = () =>
  Object.values(SITE.owner).some((v) => v.startsWith("["));
