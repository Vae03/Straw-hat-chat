// Angaben für Impressum und Datenschutzerklärung.
// ⚠️ Vor dem Veröffentlichen ausfüllen! Solange Platzhalter drinstehen,
// zeigen Impressum und Datenschutz einen gelben Hinweis.
// Tipp: Statt der Privatadresse kann eine Impressums-/Zustelladresse
// (Impressum-Service) verwendet werden.

export const SITE = {
  name: "One-Piece Chat",
  url: "https://one-piece-chat-peach.vercel.app",
  /** Dauerhafte Einladung in den Discord-Server (läuft nicht ab). */
  discord: "https://discord.gg/7WrCY7cTYN",
  /** Spenden per PayPal.me */
  donate: "https://paypal.me/jstn1903",
  owner: {
    name: "Justin Jensen",
    street: "",
    city: "24852 Eggebek",
    country: "Deutschland",
    email: "Justinjensen1903@gmail.com",
  },
  /** Stand der Datenschutzerklärung */
  privacyDate: "10. Dezember 2026",
};

export const hasPlaceholders = () =>
  Object.values(SITE.owner).some((v) => v.startsWith("["));
