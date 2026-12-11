"use client";

import { track } from "@vercel/analytics";
import { useI18n } from "@/lib/i18n";
import { SITE } from "@/lib/site";

const ICON =
  "M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.058a.082.082 0 0 0 .031.056 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.1.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.956-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.956 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.085-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.333-.946 2.418-2.157 2.418z";

export function DiscordIcon({ className = "h-6 w-6" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
      <path d={ICON} />
    </svg>
  );
}

const link = { href: SITE.discord, target: "_blank", rel: "noreferrer", onClick: () => track("Discord-Klick") } as const;

/** Kleiner, leuchtender Knopf für den Header. */
export function DiscordButton() {
  return (
    <a
      {...link}
      className="glow-pulse inline-flex h-9 items-center gap-2 rounded-full bg-[#5865F2] px-2.5 sm:px-3.5 text-sm font-extrabold text-white transition hover:-translate-y-0.5 hover:bg-[#4752c4]"
    >
      <DiscordIcon className="h-5 w-5" />
      <span className="hidden sm:inline">Discord</span>
    </a>
  );
}

/** Mittelgroße Karte (z. B. im leeren Chat). */
export function DiscordCard() {
  const { t } = useI18n();
  return (
    <a
      {...link}
      className="group mx-auto mt-6 flex max-w-sm items-center gap-3 rounded-2xl bg-gradient-to-r from-[#5865F2] to-[#7b5cf0] p-3 text-left text-white shadow-[0_12px_30px_-12px_rgba(88,101,242,0.9)] transition hover:-translate-y-0.5"
    >
      <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-white/15">
        <DiscordIcon className="h-7 w-7 transition group-hover:rotate-12" />
      </span>
      <span className="min-w-0">
        <b className="block text-sm">{t("discordTitle")}</b>
        <span className="text-xs text-indigo-100">{t("discordSub")}</span>
      </span>
    </a>
  );
}
