import Link from "next/link";
import { hasPlaceholders } from "@/lib/site";

export default function LegalPage({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="mx-auto w-full max-w-3xl px-4 py-8">
      <Link href="/" className="text-sm text-sky-300 hover:text-sky-200">
        ← Zurück zum One-Piece Chat
      </Link>
      <h1 className="mt-4 mb-6 text-3xl font-black text-amber-400">{title}</h1>
      {hasPlaceholders() && (
        <p className="mb-6 rounded-lg bg-amber-900/40 p-3 text-sm text-amber-200 ring-1 ring-amber-700">
          Hinweis: Die Angaben zum Betreiber werden gerade vervollständigt.
        </p>
      )}
      <div className="legal space-y-4 text-slate-200">{children}</div>
    </main>
  );
}
