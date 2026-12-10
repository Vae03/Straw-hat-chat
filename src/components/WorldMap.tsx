"use client";

import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";
import type { Medium } from "@/lib/arcs";
import { ISLANDS, ROUTE, islandById, isCurrent, isReached, type Island } from "@/lib/islands";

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

// Deko-Inselchen (deterministisch, damit Server und Client gleich rendern).
const DECOR = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 9301 + n * 49297) * 233280;
    return x - Math.floor(x);
  };
  return { x: 20 + r(1) * (W - 40), y: 20 + r(2) * (H - 40), s: 3 + r(3) * 7, rot: r(4) * 180 };
}).filter((d) => !(d.x > 60 && d.x < 140) && !(d.x > 810 && d.x < 890));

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
function curvePath(pts: Island[]) {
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
  const pts = routePoints(medium, limit);
  const visible = ISLANDS.filter((i) => isReached(i, medium, limit));

  return (
    <div className="relative min-h-[32dvh] flex-1 overflow-hidden rounded-xl bg-[#0b3a5c] ring-1 ring-sky-900 md:min-h-0">
      <TransformWrapper minScale={0.6} maxScale={6} initialScale={1} centerOnInit limitToBounds={false} wheel={{ step: WHEEL_STEP }}>
        {({ zoomIn, zoomOut, resetTransform }) => (
          <>
            <div className="absolute top-2 right-2 z-10 flex flex-col gap-1">
              {[
                ["+", () => zoomIn()],
                ["−", () => zoomOut()],
                ["⟲", () => resetTransform()],
              ].map(([label, fn]) => (
                <button
                  key={label as string}
                  onClick={fn as () => void}
                  className="h-8 w-8 rounded-lg bg-slate-900/90 font-bold text-amber-300 ring-1 ring-sky-800 hover:bg-slate-800"
                >
                  {label as string}
                </button>
              ))}
            </div>
            <TransformComponent wrapperStyle={{ width: "100%", height: "100%" }} contentStyle={{ width: "100%", height: "100%" }}>
              <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full select-none" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Schematische One-Piece-Weltkarte">
                <defs>
                  <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#0b3a5c" />
                    <stop offset="0.5" stopColor="#0e4c74" />
                    <stop offset="1" stopColor="#0b3a5c" />
                  </linearGradient>
                  <pattern id="calm" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
                    <rect width="14" height="14" fill="#0a2c45" />
                    <line x1="0" y1="0" x2="0" y2="14" stroke="#0f3a58" strokeWidth="5" />
                  </pattern>
                  <pattern id="rock" width="18" height="18" patternUnits="userSpaceOnUse">
                    <rect width="18" height="18" fill="#8b3a2e" />
                    <circle cx="5" cy="6" r="2" fill="#a4483a" />
                    <circle cx="13" cy="13" r="2.5" fill="#6f2c23" />
                  </pattern>
                  <filter id="glow">
                    <feGaussianBlur stdDeviation="4" result="b" />
                    <feMerge>
                      <feMergeNode in="b" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Meer */}
                <rect width={W} height={H} fill="url(#sea)" />
                {/* Calm Belts */}
                <rect x="0" y="340" width={W} height="50" fill="url(#calm)" opacity="0.9" />
                <rect x="0" y="510" width={W} height="50" fill="url(#calm)" opacity="0.9" />
                {/* Grand Line */}
                <rect x="0" y="390" width={W} height="120" fill="#1574a6" opacity="0.55" />

                {/* Deko-Inseln */}
                {DECOR.map((d, i) => (
                  <ellipse key={i} cx={d.x} cy={d.y} rx={d.s} ry={d.s * 0.6} transform={`rotate(${d.rot} ${d.x} ${d.y})`} fill="#3f6b4a" opacity="0.35" />
                ))}

                {/* Red Line */}
                {[100, 850].map((x) => (
                  <path
                    key={x}
                    d={`M ${x - 28} 0 C ${x - 40} 200, ${x - 18} 300, ${x - 30} 450 S ${x - 22} 750, ${x - 32} ${H} L ${x + 32} ${H} C ${x + 22} 700, ${x + 40} 600, ${x + 28} 450 S ${x + 36} 150, ${x + 26} 0 Z`}
                    fill="url(#rock)"
                    stroke="#5a2018"
                    strokeWidth="2"
                  />
                ))}

                {/* Meeres-Beschriftungen */}
                <g fill="#7dd3fc" opacity="0.35" fontSize="34" fontWeight="800" letterSpacing="6" textAnchor="middle" style={{ pointerEvents: "none" }}>
                  <text x="470" y="70">EAST BLUE</text>
                  <text x="470" y="840">SOUTH BLUE</text>
                  <text x="1225" y="70">NORTH BLUE</text>
                  <text x="1225" y="840">WEST BLUE</text>
                </g>
                <g fill="#e0f2fe" opacity="0.45" fontSize="18" fontWeight="700" letterSpacing="4" textAnchor="middle" style={{ pointerEvents: "none" }}>
                  <text x="470" y="404">GRAND LINE · PARADISE</text>
                  <text x="1225" y="404">GRAND LINE · NEUE WELT</text>
                  <text x="470" y="368" fontSize="12" opacity="0.8">CALM BELT</text>
                  <text x="470" y="540" fontSize="12" opacity="0.8">CALM BELT</text>
                  <text x="100" y="30" fontSize="13">RED LINE</text>
                  <text x="850" y="30" fontSize="13">RED LINE</text>
                </g>

                {/* Route */}
                {pts.length > 1 && (
                  <>
                    <path d={curvePath(pts)} fill="none" stroke="#000" strokeOpacity="0.35" strokeWidth="6" />
                    <path d={curvePath(pts)} fill="none" stroke="#fbbf24" strokeWidth="3" strokeDasharray="10 7" strokeLinecap="round" />
                  </>
                )}

                {/* Inseln */}
                {visible.map((isl) => {
                  const current = isCurrent(isl, medium, limit);
                  const sel = selected === isl.id;
                  const sky = isl.sea === "Himmel";
                  return (
                    <g key={isl.id} onClick={() => onSelect(isl.id)} onTouchEnd={() => onSelect(isl.id)} className="cursor-pointer" role="button" aria-label={isl.name}>
                      {current && <circle cx={isl.x} cy={isl.y} r="20" fill="#fbbf24" opacity="0.35" filter="url(#glow)"><animate attributeName="r" values="14;24;14" dur="2s" repeatCount="indefinite" /></circle>}
                      {sky ? (
                        <g>
                          <ellipse cx={isl.x} cy={isl.y} rx="26" ry="11" fill="#f1f5f9" />
                          <ellipse cx={isl.x - 12} cy={isl.y - 6} rx="12" ry="9" fill="#f8fafc" />
                          <ellipse cx={isl.x + 10} cy={isl.y - 7} rx="13" ry="10" fill="#f8fafc" />
                        </g>
                      ) : (
                        <path
                          d={`M ${isl.x - 13} ${isl.y + 2} q 4 -12 14 -10 q 10 -3 12 6 q 3 9 -8 11 q -12 4 -18 -7 z`}
                          fill={isl.offRoute ? "#64748b" : "#d6b47a"}
                          stroke="#3f2d14"
                          strokeWidth="1.5"
                        />
                      )}
                      <circle cx={isl.x} cy={isl.y} r="16" fill="transparent" />
                      <circle cx={isl.x} cy={isl.y} r={sel ? 6 : 4} fill={current ? "#f59e0b" : sel ? "#38bdf8" : "#7c2d12"} stroke="#fff" strokeWidth="1.5" />
                      <text
                        x={isl.x}
                        y={isl.y + (sky ? -20 : 26)}
                        textAnchor="middle"
                        fontSize="13"
                        fontWeight="700"
                        fill={sel ? "#7dd3fc" : current ? "#fcd34d" : "#f8fafc"}
                        stroke="#020617"
                        strokeWidth="3"
                        paintOrder="stroke"
                      >
                        {isl.name}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </TransformComponent>
          </>
        )}
      </TransformWrapper>
      <div className="pointer-events-none absolute bottom-2 left-2 rounded bg-slate-950/70 px-2 py-1 text-[10px] text-slate-400">
        Schematische Karte · Lage der Inseln nicht maßstabsgetreu
      </div>
    </div>
  );
}
