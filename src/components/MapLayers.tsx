"use client";

import { useEffect, useRef, useState } from "react";
import type { Medium } from "@/lib/arcs";
import { track } from "@vercel/analytics";
import { useI18n } from "@/lib/i18n";
import {
  ROUTES,
  TERRITORIES,
  currentBounty,
  routeEpithet,
  routeKnown,
  routeName,
  territoryAreas,
  territoryName,
  type Route,
} from "@/lib/routes";

type Props = {
  medium: Medium;
  limit: number | null;
  mainRouteLen: number;
  routes: Set<string>;
  territories: Set<string>;
  onRoutes: (s: Set<string>) => void;
  onTerritories: (s: Set<string>) => void;
};

const GROUPS: { id: Route["group"]; key: "layersCrew" | "layersShips" | "layersOthers" }[] = [
  { id: "crew", key: "layersCrew" },
  { id: "ship", key: "layersShips" },
  { id: "other", key: "layersOthers" },
];

/** Auswahl der Routen und Kaiser-Gebiete (oben links auf der Seekarte). */
export default function MapLayers({ medium, limit, mainRouteLen, routes, territories, onRoutes, onTerritories }: Props) {
  const { t, lang, locale } = useI18n();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const down = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const key = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", down);
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("pointerdown", down);
      document.removeEventListener("keydown", key);
    };
  }, [open]);

  const known = ROUTES.filter((r) => routeKnown(r, medium, limit, mainRouteLen));
  const terrs = TERRITORIES.filter((x) => territoryAreas(x, medium, limit).length > 0);
  const toggle = (set: Set<string>, id: string, fn: (s: Set<string>) => void) => {
    const n = new Set(set);
    if (n.has(id)) n.delete(id);
    else {
      n.add(id);
      track("Karten-Ebene", { ebene: id });
    }
    fn(n);
  };
  const fmt = new Intl.NumberFormat(locale);
  const count = known.filter((r) => routes.has(r.id)).length + terrs.filter((x) => territories.has(x.id)).length;

  return (
    <div ref={ref} className={"absolute top-2 left-2 z-10 flex flex-col items-start" + (open ? " bottom-2" : "")}>
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="brass-btn flex h-9 shrink-0 items-center gap-1.5 rounded-full px-3 text-sm font-black"
      >
        🧭 <span className="hidden sm:inline">{t("layers")}</span>
        {count > 0 && <span className="rounded-full bg-amber-900/80 px-1.5 text-[11px] text-amber-100">{count}</span>}
      </button>
      {open && (
        <div className="panel float-in mt-2 min-h-0 w-72 max-w-[calc(100vw-6.5rem)] overflow-y-auto rounded-2xl p-3 text-sm text-slate-100 shadow-2xl">
          <div className="mb-1 flex items-center justify-between">
            <h3 className="font-pirate text-xl text-amber-200">{t("layersRoutes")}</h3>
            <span className="flex gap-1 text-[11px]">
              <button className="rounded-full bg-white/10 px-2 py-0.5 hover:bg-white/20" onClick={() => onRoutes(new Set(known.map((r) => r.id)))}>
                {t("layersAll")}
              </button>
              <button className="rounded-full bg-white/10 px-2 py-0.5 hover:bg-white/20" onClick={() => onRoutes(new Set())}>
                {t("layersNone")}
              </button>
            </span>
          </div>
          {GROUPS.map((g) => {
            const list = known.filter((r) => r.group === g.id);
            if (list.length === 0) return null;
            return (
              <div key={g.id} className="mb-2">
                <p className="mb-0.5 text-[10px] font-bold tracking-widest text-sky-200/60 uppercase">{t(g.key)}</p>
                <ul className="space-y-0.5">
                  {list.map((r) => {
                    const bounty = currentBounty(r, medium, limit);
                    const ep = routeEpithet(r, lang);
                    return (
                      <li key={r.id}>
                        <label className="flex cursor-pointer items-start gap-2 rounded-lg px-1.5 py-1 hover:bg-white/10">
                          <input
                            type="checkbox"
                            className="mt-1 accent-amber-400"
                            checked={routes.has(r.id)}
                            onChange={() => toggle(routes, r.id, onRoutes)}
                          />
                          <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ring-1 ring-black/40" style={{ background: r.color }} />
                          <span className="min-w-0 leading-tight">
                            <span className="font-bold">{routeName(r, lang)}</span>
                            {ep && <span className="text-xs text-sky-200/70 italic"> „{ep}“</span>}
                            {bounty !== null && (
                              <span className="block text-[11px] text-amber-200/80">💰 {fmt.format(bounty)} ฿</span>
                            )}
                          </span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
              </div>
            );
          })}

          <h3 className="mt-2 mb-1 font-pirate text-xl text-amber-200">{t("layersTerritories")}</h3>
          {terrs.length === 0 ? (
            <p className="text-xs text-slate-400">{t("layersNoTerritories")}</p>
          ) : (
            <ul className="space-y-0.5">
              {terrs.map((x) => (
                <li key={x.id}>
                  <label className="flex cursor-pointer items-center gap-2 rounded-lg px-1.5 py-1 hover:bg-white/10">
                    <input
                      type="checkbox"
                      className="accent-amber-400"
                      checked={territories.has(x.id)}
                      onChange={() => toggle(territories, x.id, onTerritories)}
                    />
                    <span className="h-3 w-3 shrink-0 rounded-sm ring-1 ring-black/40" style={{ background: x.color, opacity: 0.8 }} />
                    <span className="font-bold">{territoryName(x, lang)}</span>
                  </label>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-[10px] leading-snug text-slate-400">{t("layersNote")}</p>
        </div>
      )}
    </div>
  );
}
