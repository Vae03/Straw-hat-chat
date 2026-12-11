import Link from "next/link";
import { hasPlaceholders } from "@/lib/site";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="panel mx-auto my-6 w-[min(100%-2rem,48rem)] rounded-2xl px-5 py-8 sm:px-8">
      <Link href="/" className="text-sm text-sky-300 hover:text-sky-200">
        ← Zurück zum Straw Hat Chat
      </Link>
      <h1 className="font-pirate mt-4 mb-2 text-4xl text-amber-300">{title}</h1>
      <p lang="en" className="mb-6 text-xs text-slate-400">
        This page is only available in German. The German version is legally binding.
      </p>
      {hasPlaceholders() && (
        <p className="mb-6 rounded-lg bg-amber-900/40 p-3 text-sm text-amber-200 ring-1 ring-amber-700">
          Hinweis: Die Angaben zum Betreiber werden gerade vervollständigt.
        </p>
      )}
      <div className="legal space-y-4 text-slate-200">{children}</div>
    </main>
  );
}
