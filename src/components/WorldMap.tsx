"use client";

import { useEffect, useRef, useState } from "react";
import { TransformComponent, TransformWrapper, type ReactZoomPanPinchRef } from "react-zoom-pan-pinch";
import type { Medium } from "@/lib/arcs";
import IslandArt from "@/components/IslandArt";
import MapDecor, { Corner } from "@/components/MapDecor";
import MapLayers from "@/components/MapLayers";
import { localName, useI18n } from "@/lib/i18n";
import { ISLANDS, ROUTE, islandById, isCurrent, isReached, type Island } from "@/lib/islands";
import { PLACES, ROUTES, TERRITORIES, routeStops, territoryAreas, territoryName } from "@/lib/routes";

type Props = {
  medium: Medium;
  limit: number | null;
  selected: string | null;
  onSelect: (id: string) => void;
};

// Mausrad-Zoom: step wird mit deltaY (~100 pro Raster) multipliziert → ~10 % pro Raster.
const WHEEL_STEP = 0.001;

const W = 1600;
const H = 900;
/** Sichtbarer Ausschnitt (unten leer – so werden die Inseln größer). */
const VH = 790;

// Deko-Inselchen (deterministisch, damit Server und Client gleich rendern).
const DECOR = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 9301 + n * 49297) * 233280;
    return x - Math.floor(x);
  };
  return { x: 20 + r(1) * (W - 40), y: 20 + r(2) * (H - 40), s: 3 + r(3) * 7, rot: r(4) * 180 };
}).filter((d) => !(d.x > 60 && d.x < 140) && !(d.x > 810 && d.x < 890));

const CLOUDS = [
  { y: 230, s: 1.2, dur: 140, delay: 0 },
  { y: 620, s: 0.9, dur: 110, delay: 60 },
  { y: 700, s: 1.4, dur: 170, delay: 120 },
  { y: 120, s: 0.8, dur: 120, delay: 90 },
];

/** Selbst gezeichneter Seekönig, der im Calm Belt auf- und abtaucht. */
function SeaKing({ x, y, flip = false }: { x: number; y: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -1 : 1} 1)`} opacity="0.75" style={{ pointerEvents: "none" }}>
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 4;0 -3;0 4" dur="5s" repeatCount="indefinite" />
        <path d="M-40 6 q 10 -18 20 0 q 10 18 20 0 q 8 -14 16 -8" fill="none" stroke="#7c3aed" strokeWidth="7" strokeLinecap="round" />
        <path d="M-40 6 q 10 -18 20 0 q 10 18 20 0 q 8 -14 16 -8" fill="none" stroke="#a78bfa" strokeWidth="2" strokeLinecap="round" strokeDasharray="2 5" />
        <ellipse cx="20" cy="-5" rx="9" ry="6" fill="#7c3aed" />
        <circle cx="23" cy="-7" r="1.6" fill="#fde047" />
        <path d="M27 -3 l 5 1 l -5 1" fill="#fff" />
      </g>
      <path d="M-46 9 h 76" stroke="#bae6fd" strokeOpacity="0.4" strokeWidth="1.5" />
    </g>
  );
}

/** Kleines Piratenschiff (eigene Zeichnung), schaukelt an der aktuellen Position. */
function Ship({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={{ pointerEvents: "none" }} filter="url(#shadow)">
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-6;6;-6" dur="3s" repeatCount="indefinite" />
        <path d="M-14 0 H 14 L 9 8 H -9 Z" fill="#a16207" stroke="#1e293b" strokeWidth="1" />
        <line x1="0" y1="0" x2="0" y2="-22" stroke="#1e293b" strokeWidth="1.4" />
        <path d="M-10 -19 Q 0 -14 10 -19 V -5 Q 0 -1 -10 -5 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" />
        <circle cx="0" cy="-12" r="3" fill="#1e293b" />
        <path d="M-2 -11 h 4" stroke="#f8fafc" strokeWidth="0.8" />
        <path d="M0 -22 l 7 2 l -7 2 Z" fill="#1e293b" />
      </g>
      <path d="M-18 9 q 4 -3 8 0 t 8 0 t 8 0 t 8 0" fill="none" stroke="#e0f2fe" strokeWidth="1.2" opacity="0.8" />
    </g>
  );
}

/** Windrose */
function Compass({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} opacity="0.75" style={{ pointerEvents: "none" }}>
      <circle r="48" fill="#0b3a5c" fillOpacity="0.5" stroke="#fde68a" strokeOpacity="0.6" strokeWidth="1.5" />
      <circle r="38" fill="none" stroke="#fde68a" strokeOpacity="0.35" strokeDasharray="2 4" />
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="6s" repeatCount="indefinite" />
        {[0, 90, 180, 270].map((r) => (
          <path key={r} d="M0 -42 L7 0 L0 7 L-7 0 Z" fill={r === 0 ? "#ef4444" : "#fde68a"} transform={`rotate(${r})`} />
        ))}
        {[45, 135, 225, 315].map((r) => (
          <path key={r} d="M0 -26 L4 0 L-4 0 Z" fill="#e0f2fe" opacity="0.7" transform={`rotate(${r})`} />
        ))}
      </g>
      <circle r="4" fill="#1e293b" stroke="#fde68a" />
      <text y="-52" textAnchor="middle" fontSize="13" fontWeight="900" fill="#fde68a">N</text>
    </g>
  );
}

/** Welche Routenpunkte bis zum Stand schon gefahren wurden. */
function routePoints(medium: Medium, limit: number | null) {
  const pts: Island[] = [];
  const seen = new Set<string>();
  for (let i = 0; i < ROUTE.length; i++) {
    const isl = islandById(ROUTE[i])!;
    if (!isReached(isl, medium, limit)) break;
    // Rückkehr zu einer Insel erst zeichnen, wenn die nächste Station erreicht ist.
    if (seen.has(isl.id) && limit !== null) {
      const next = ROUTE[i + 1] ? islandById(ROUTE[i + 1])! : null;
      if (next && !isReached(next, medium, limit)) break;
    }
    seen.add(isl.id);
    pts.push(isl);
  }
  return pts;
}

/** Leicht geschwungener Pfad zwischen den Stationen. */
function curvePath(pts: { x: number; y: number }[]) {
  if (pts.length === 0) return "";
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1];
    const b = pts[i];
    const mx = (a.x + b.x) / 2 + (b.y - a.y) * 0.15;
    const my = (a.y + b.y) / 2 - (b.x - a.x) * 0.15;
    d += ` Q ${mx} ${my} ${b.x} ${b.y}`;
  }
  return d;
}

export default function WorldMap({ medium, limit, selected, onSelect }: Props) {
  const { t, lang } = useI18n();
  const pts = routePoints(medium, limit);
  const visible = ISLANDS.filter((i) => isReached(i, medium, limit));
  const ship = pts.length > 0 ? pts[pts.length - 1] : null;
  const shipRef = useRef<SVGGElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const [routes, setRoutes] = useState<Set<string>>(() => new Set(["luffy"]));
  const [territories, setTerritories] = useState<Set<string>>(() => new Set());

  // Ausgewählte Neben-Routen (bis zum Stand) – leicht versetzt, damit sich Linien nicht verdecken.
  const extra = ROUTES.filter((r) => r.id !== "luffy" && routes.has(r.id))
    .map((r, i) => ({ r, pts: routeStops(r, medium, limit), off: ((i % 5) - 2) * 2.5 }))
    .filter((x) => x.pts.length > 0);
  const placeIds = new Set(extra.flatMap((x) => x.pts.map((p) => p.id)));
  const areas = TERRITORIES.filter((x) => territories.has(x.id)).flatMap((x) =>
    territoryAreas(x, medium, limit).map((a, i) => ({ ...a, key: `${x.id}-${i}`, color: x.color, label: territoryName(x, lang) })),
  );
  for (const a of TERRITORIES.filter((x) => territories.has(x.id))) for (const ar of a.areas) placeIds.add(ar.at);
  const places = PLACES.filter((p) => placeIds.has(p.id) && (limit === null || p.at[medium === "anime" ? 0 : 1] <= limit));

  // Rahmengröße messen: die Karte füllt den Rahmen immer ganz aus (kein leerer Rand, nicht rausziehbar).
  const [box, setBox] = useState<{ w: number; h: number } | null>(null);
  useEffect(() => {
    const el = boxRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect;
      setBox((b) => (b && Math.abs(b.w - width) < 2 && Math.abs(b.h - height) < 2 ? b : { w: width, h: height }));
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const fit = box ? Math.max(box.w / W, box.h / VH) : 0;

  // Auf schmalen Bildschirmen sieht man nur einen Ausschnitt → direkt zum Schiff.
  function focusShip(ref: ReactZoomPanPinchRef) {
    const wrap = ref.instance.wrapperComponent;
    if (!wrap || wrap.clientWidth >= 640 || !shipRef.current) return;
    const el = shipRef.current as unknown as HTMLElement;
    requestAnimationFrame(() => ref.zoomToElement(el, 1.4, 0));
  }

  return (
    <div ref={boxRef} className="relative min-h-[32dvh] flex-1 overflow-hidden rounded-2xl bg-[#0b3a5c] shadow-[0_20px_50px_-20px_rgba(0,0,0,0.9)] ring-2 ring-amber-200/25 md:min-h-0">
      {box && (
      <TransformWrapper
        key={Math.round(fit * 1000)}
        minScale={1}
        maxScale={6}
        initialScale={1}
        centerOnInit
        limitToBounds
        wheel={{ step: WHEEL_STEP }}
        onInit={focusShip}
      >
        {({ zoomIn, zoomOut, centerView }) => (
          <>
            <MapLayers
              medium={medium}
              limit={limit}
              mainRouteLen={pts.length}
              routes={routes}
              territories={territories}
              onRoutes={setRoutes}
              onTerritories={setTerritories}
            />
            <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
              {[
                ["+", () => zoomIn()],
                ["−", () => zoomOut()],
                ["⟲", () => centerView(1)],
              ].map(([label, fn]) => (
                <button
                  key={label as string}
                  onClick={fn as () => void}
                  className="brass-btn h-9 w-9 rounded-full text-lg font-black"
                >
                  {label as string}
                </button>
              ))}
            </div>
            <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: W * fit, height: VH * fit }}>
              <svg viewBox={`0 0 ${W} ${VH}`} className="h-full w-full select-none" preserveAspectRatio="xMidYMid meet" role="img" aria-label={t("mapAria")}>
                <defs>
                  <radialGradient id="sea" cx="50%" cy="50%" r="75%">
                    <stop offset="0" stopColor="#1677ad" />
                    <stop offset="0.55" stopColor="#0d5585" />
                    <stop offset="1" stopColor="#072c4a" />
                  </radialGradient>
                  <linearGradient id="grandline" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#22d3ee" stopOpacity="0" />
                    <stop offset="0.25" stopColor="#22d3ee" stopOpacity="0.35" />
                    <stop offset="0.5" stopColor="#5eead4" stopOpacity="0.45" />
                    <stop offset="0.75" stopColor="#22d3ee" stopOpacity="0.35" />
                    <stop offset="1" stopColor="#22d3ee" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="redline" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#6b2a20" />
                    <stop offset="0.45" stopColor="#b4533f" />
                    <stop offset="0.6" stopColor="#c8664d" />
                    <stop offset="1" stopColor="#5a2018" />
                  </linearGradient>
                  <pattern id="waves" width="60" height="30" patternUnits="userSpaceOnUse">
                    <path d="M0 15 q 7.5 -6 15 0 t 15 0" fill="none" stroke="#bae6fd" strokeOpacity="0.16" strokeWidth="1.4" />
                    <path d="M30 29 q 7.5 -6 15 0 t 15 0" fill="none" stroke="#bae6fd" strokeOpacity="0.1" strokeWidth="1.2" />
                    <animateTransform attributeName="patternTransform" type="translate" from="0 0" to="60 0" dur="12s" repeatCount="indefinite" />
                  </pattern>
                  <pattern id="calm" width="40" height="40" patternUnits="userSpaceOnUse">
                    <rect width="40" height="40" fill="#0a3350" />
                    <ellipse cx="20" cy="20" rx="14" ry="3" fill="#0f4669" opacity="0.8" />
                  </pattern>
                  <pattern id="rocks" width="30" height="30" patternUnits="userSpaceOnUse">
                    <path d="M4 20 l 6 -9 l 6 9 Z" fill="#7f3426" opacity="0.6" />
                    <path d="M18 10 l 5 -7 l 5 7 Z" fill="#dc8a6c" opacity="0.35" />
                    <circle cx="22" cy="24" r="2" fill="#4a1a13" opacity="0.5" />
                  </pattern>
                  <radialGradient id="vignette" cx="50%" cy="50%" r="72%">
                    <stop offset="0.65" stopColor="#000" stopOpacity="0" />
                    <stop offset="1" stopColor="#020617" stopOpacity="0.65" />
                  </radialGradient>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="4" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                  <linearGradient id="beam" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0" stopColor="#fef9c3" stopOpacity="0.9" />
                    <stop offset="1" stopColor="#fef9c3" stopOpacity="0" />
                  </linearGradient>
                  <linearGradient id="parch" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#fbefcf" />
                    <stop offset="1" stopColor="#e2c58c" />
                  </linearGradient>
                  <filter id="shadow" x="-30%" y="-30%" width="160%" height="160%">
                    <feDropShadow dx="0" dy="3" stdDeviation="2.5" floodColor="#020617" floodOpacity="0.55" />
                  </filter>
                </defs>

                {/* Meer mit wandernden Wellen */}
                <rect width={W} height={H} fill="url(#sea)" />
                <rect width={W} height={H} fill="url(#waves)" />

                {/* Calm Belts mit Seekönig */}
                <rect x="0" y="340" width={W} height="50" fill="url(#calm)" opacity="0.85" />
                <rect x="0" y="510" width={W} height="50" fill="url(#calm)" opacity="0.85" />
                <SeaKing x={300} y={372} />
                <SeaKing x={1180} y={548} flip />

                {/* Grand Line */}
                <rect x="0" y="385" width={W} height="130" fill="url(#grandline)" />
                <line x1="0" y1="390" x2={W} y2="390" stroke="#a5f3fc" strokeOpacity="0.25" strokeDasharray="4 10" />
                <line x1="0" y1="510" x2={W} y2="510" stroke="#a5f3fc" strokeOpacity="0.25" strokeDasharray="4 10" />

                {/* Deko-Inselchen */}
                {DECOR.map((d, i) => (
                  <g key={i} transform={`rotate(${d.rot} ${d.x} ${d.y})`} opacity="0.5">
                    <ellipse cx={d.x} cy={d.y} rx={d.s + 3} ry={d.s * 0.6 + 2} fill="#67e8f9" opacity="0.25" />
                    <ellipse cx={d.x} cy={d.y} rx={d.s} ry={d.s * 0.6} fill="#d9bf86" />
                    <ellipse cx={d.x} cy={d.y - 0.5} rx={d.s * 0.65} ry={d.s * 0.35} fill="#5b9a55" />
                  </g>
                ))}

                {/* Red Line */}
                {[100, 850].map((x) => {
                  const d = `M ${x - 28} 0 C ${x - 40} 200, ${x - 18} 300, ${x - 30} 450 S ${x - 22} 750, ${x - 32} ${H} L ${x + 32} ${H} C ${x + 22} 700, ${x + 40} 600, ${x + 28} 450 S ${x + 36} 150, ${x + 26} 0 Z`;
                  return (
                    <g key={x} filter="url(#shadow)">
                      <path d={d} fill="url(#redline)" stroke="#3b130d" strokeWidth="2" />
                      <path d={d} fill="url(#rocks)" />
                      {Array.from({ length: 9 }, (_, i) => (
                        <path key={i} d={`M ${x - 10 + (i % 3) * 8} ${50 + i * 95} l 7 -14 l 7 14 Z`} fill="#f1f5f9" opacity="0.5" />
                      ))}
                    </g>
                  );
                })}

                {/* Meeres-Beschriftungen */}
                <g fill="#e0f2fe" opacity="0.4" fontSize="34" fontWeight="900" letterSpacing="8" textAnchor="middle" fontFamily="Georgia, serif" fontStyle="italic" style={{ pointerEvents: "none" }}>
                  <text x="470" y="72">East Blue</text>
                  <text x="470" y="760">South Blue</text>
                  <text x="1225" y="72">North Blue</text>
                  <text x="1225" y="760">West Blue</text>
                </g>
                <g fill="#ecfeff" opacity="0.55" fontSize="17" fontWeight="800" letterSpacing="5" textAnchor="middle" style={{ pointerEvents: "none" }}>
                  <text x="470" y="404">{t("mapParadise")}</text>
                  <text x="1225" y="404">{t("mapNewWorld")}</text>
                  <text x="620" y="370" fontSize="11" opacity="0.7">CALM BELT</text>
                  <text x="620" y="540" fontSize="11" opacity="0.7">CALM BELT</text>
                  <text x="100" y="26" fontSize="12" fill="#fecaca">RED LINE</text>
                  <text x="850" y="26" fontSize="12" fill="#fecaca">RED LINE</text>
                </g>

                <MapDecor showSecret={limit === null} />

                <Compass x={1505} y={690} />

                {/* Kaiser-Gebiete */}
                {areas.map((a) => (
                  <g key={a.key} style={{ pointerEvents: "none" }}>
                    <circle cx={a.x} cy={a.y} r={a.r} fill={a.color} fillOpacity="0.2" stroke={a.color} strokeOpacity="0.85" strokeWidth="2.5" strokeDasharray="8 5" />
                    <text x={a.x} y={a.y - a.r + 14} textAnchor="middle" fontSize="12" fontWeight="900" fill={a.color} stroke="#020617" strokeWidth="3" paintOrder="stroke" letterSpacing="1">
                      👑 {a.label}
                    </text>
                  </g>
                ))}

                {/* Neben-Routen */}
                {extra.map(({ r, pts: rp, off }) => (
                  <g key={r.id} transform={`translate(${off} ${off})`} style={{ pointerEvents: "none" }}>
                    {rp.length > 1 && (
                      <>
                        <path d={curvePath(rp)} fill="none" stroke="#020617" strokeOpacity="0.45" strokeWidth="5" strokeLinecap="round" />
                        <path d={curvePath(rp)} fill="none" stroke={r.color} strokeWidth="2.4" strokeLinecap="round" strokeOpacity="0.95" />
                      </>
                    )}
                    <circle cx={rp[0].x} cy={rp[0].y} r="4" fill={r.color} stroke="#020617" strokeWidth="1.5" />
                    <circle cx={rp[rp.length - 1].x} cy={rp[rp.length - 1].y} r="6" fill={r.color} stroke="#f8fafc" strokeWidth="2" />
                  </g>
                ))}

                {/* Orte abseits der Strohhut-Route */}
                {places.map((p) => (
                  <g key={p.id} style={{ pointerEvents: "none" }}>
                    <circle cx={p.x} cy={p.y} r="5" fill="#d9bf86" stroke="#1e293b" strokeWidth="1.2" />
                    <text x={p.x} y={p.y + 17} textAnchor="middle" fontSize="10.5" fontWeight="700" fill="#e2e8f0" stroke="#020617" strokeWidth="3" paintOrder="stroke">
                      {p.name}
                    </text>
                  </g>
                ))}

                {/* Route */}
                {routes.has("luffy") && pts.length > 1 && (
                  <>
                    <path d={curvePath(pts)} fill="none" stroke="#020617" strokeOpacity="0.4" strokeWidth="7" strokeLinecap="round" />
                    <path d={curvePath(pts)} fill="none" stroke="#fde68a" strokeOpacity="0.35" strokeWidth="6" filter="url(#glow)" />
                    <path d={curvePath(pts)} fill="none" stroke="#fbbf24" strokeWidth="2.6" strokeDasharray="10 8" strokeLinecap="round">
                      <animate attributeName="stroke-dashoffset" from="36" to="0" dur="1.6s" repeatCount="indefinite" />
                    </path>
                  </>
                )}

                {/* Inseln */}
                {visible.map((isl) => {
                  const current = isCurrent(isl, medium, limit);
                  const sel = selected === isl.id;
                  return (
                    <g
                      key={isl.id}
                      onClick={() => onSelect(isl.id)}
                      onTouchEnd={() => onSelect(isl.id)}
                      className="island cursor-pointer"
                      role="button"
                      aria-label={localName(isl.name, lang, isl.wiki)}
                    >
                      {current && (
                        <circle cx={isl.x} cy={isl.y} r="26" fill="#fbbf24" opacity="0.3" filter="url(#glow)">
                          <animate attributeName="r" values="20;32;20" dur="2.4s" repeatCount="indefinite" />
                        </circle>
                      )}
                      {sel && <ellipse cx={isl.x} cy={isl.y + 2} rx="30" ry="15" fill="none" stroke="#7dd3fc" strokeWidth="2.5" strokeDasharray="5 4" />}
                      <circle cx={isl.x} cy={isl.y - 6} r="24" fill="transparent" />
                      <g filter="url(#shadow)">
                        <g className="island-art" style={{ transformOrigin: `${isl.x}px ${isl.y}px` }}>
                          <IslandArt id={isl.id} x={isl.x} y={isl.y} scale={0.9} dim={isl.offRoute} />
                        </g>
                      </g>
                      <text
                        x={isl.x}
                        y={isl.y + 26}
                        textAnchor="middle"
                        fontSize="12.5"
                        fontWeight="800"
                        fill={sel ? "#7dd3fc" : current ? "#fcd34d" : "#f8fafc"}
                        stroke="#020617"
                        strokeWidth="3"
                        paintOrder="stroke"
                      >
                        {localName(isl.name, lang, isl.wiki)}
                      </text>
                    </g>
                  );
                })}

                {/* Schiff an der aktuellen Position */}
                {ship && (
                  <g ref={shipRef} transform={`translate(${ship.x + 36} ${ship.y - 10}) scale(1.35) translate(${-(ship.x + 36)} ${-(ship.y - 10)})`}>
                    <Ship x={ship.x + 36} y={ship.y - 10} />
                  </g>
                )}

                {/* Ziehende Wolken */}
                {CLOUDS.map((c, i) => (
                  <g key={i} opacity="0.22" style={{ pointerEvents: "none" }}>
                    <animateTransform attributeName="transform" type="translate" from={`-300 0`} to={`${W + 300} 0`} dur={`${c.dur}s`} begin={`-${c.delay}s`} repeatCount="indefinite" />
                    <ellipse cx={0} cy={c.y} rx={70 * c.s} ry={18 * c.s} fill="#fff" />
                    <ellipse cx={-25 * c.s} cy={c.y - 12 * c.s} rx={30 * c.s} ry={18 * c.s} fill="#fff" />
                    <ellipse cx={20 * c.s} cy={c.y - 16 * c.s} rx={36 * c.s} ry={22 * c.s} fill="#fff" />
                  </g>
                ))}

                {/* Vignette + Rahmen */}
                <rect width={W} height={VH} fill="url(#vignette)" style={{ pointerEvents: "none" }} />
                <rect x="10" y="10" width={W - 20} height={VH - 20} rx="16" fill="none" stroke="#c8a46a" strokeOpacity="0.55" strokeWidth="3" strokeDasharray="6 5" style={{ pointerEvents: "none" }} />
                <Corner x={14} y={14} rot={0} />
                <Corner x={W - 14} y={14} rot={90} />
                <Corner x={W - 14} y={VH - 14} rot={180} />
                <Corner x={14} y={VH - 14} rot={270} />
              </svg>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
      )}
      <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-slate-950/70 px-2 py-1 text-[10px] text-slate-400">
        {t("mapNote")}
      </div>
    </div>
  );
}
