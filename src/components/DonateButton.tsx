"use client";

import { track } from "@vercel/analytics";
import { useI18n } from "@/lib/i18n";
import { SITE } from "@/lib/site";

/** Goldener Spenden-Knopf (führt zu PayPal.me). */
export function DonateButton() {
  const { t } = useI18n();
  return (
    <a
      href={SITE.donate}
      onClick={() => track("Spenden-Klick")}
      target="_blank"
      rel="noreferrer"
      title={t("donateTitle")}
      className="brass-btn shine group inline-flex h-9 items-center gap-1.5 rounded-full px-2.5 text-sm font-extrabold sm:px-3.5"
    >
      <span className="inline-block transition group-hover:scale-125 group-hover:-rotate-12">🍖</span>
      <span className="hidden lg:inline">{t("donate")}</span>
    </a>
  );
}

/** Kleiner Link für die Fußzeile. */
export function DonateLink() {
  const { t } = useI18n();
  return (
    <a href={SITE.donate}
      onClick={() => track("Spenden-Klick")} target="_blank" rel="noreferrer" className="font-bold text-amber-200 hover:text-amber-100">
      {t("donateShort")}
    </a>
  );
}
