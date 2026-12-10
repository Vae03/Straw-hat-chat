import { SITE } from "@/lib/site";

/** Goldener Spenden-Knopf (führt zu PayPal.me). */
export function DonateButton() {
  return (
    <a
      href={SITE.donate}
      target="_blank"
      rel="noreferrer"
      title="Das Projekt mit einer kleinen Spende unterstützen (PayPal)"
      className="brass-btn shine group inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-extrabold"
    >
      <span className="inline-block transition group-hover:scale-125 group-hover:-rotate-12">🍖</span>
      <span className="hidden sm:inline">Spendier mir ein Fleisch</span>
    </a>
  );
}

/** Kleiner Link für die Fußzeile. */
export function DonateLink() {
  return (
    <a href={SITE.donate} target="_blank" rel="noreferrer" className="font-bold text-amber-200 hover:text-amber-100">
      🍖 Unterstützen
    </a>
  );
}
