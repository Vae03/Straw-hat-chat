"use client";

// Animierter Hintergrund: Blick vom Schiffsdeck aufs Meer, mit Tageszeit (Morgen, Tag, Abend, Nacht).
// Alles eigene Zeichnung.

import { useSyncExternalStore } from "react";

type Phase = "dawn" | "day" | "sunset" | "night";

const phaseOf = (h: number): Phase => (h >= 5 && h < 8 ? "dawn" : h >= 8 && h < 17 ? "day" : h >= 17 && h < 20 ? "sunset" : "night");
const noop = () => () => {};

const PAL: Record<Phase, { sky: [string, string, string]; sea: [string, string]; sun: string; sunX: number; sunY: number; sunR: number; land: string; cloud: string; cloudO: number }> = {
  dawn: { sky: ["#2c3a85", "#d58fa6", "#ffd9a8"], sea: ["#5b7fb5", "#10244d"], sun: "#ffd28a", sunX: 330, sunY: 470, sunR: 60, land: "#3a3d6e", cloud: "#ffd3c4", cloudO: 0.75 },
  day: { sky: ["#1b64c9", "#5cb6f2", "#d4f1ff"], sea: ["#2d93d3", "#062d5c"], sun: "#fff3b0", sunX: 1240, sunY: 150, sunR: 58, land: "#2f6a8a", cloud: "#ffffff", cloudO: 0.9 },
  sunset: { sky: ["#1d1b57", "#b8407a", "#ff9e57"], sea: ["#7a3f74", "#120f3a"], sun: "#ffb057", sunX: 1150, sunY: 478, sunR: 78, land: "#3b1f4d", cloud: "#ffb28f", cloudO: 0.7 },
  night: { sky: ["#020617", "#0a1a45", "#1d3b72"], sea: ["#0d2350", "#01040f"], sun: "#f1f5f9", sunX: 1240, sunY: 150, sunR: 40, land: "#0b1530", cloud: "#94a3b8", cloudO: 0.25 },
};

const STARS = Array.from({ length: 90 }, (_, i) => {
  const r = (n: number) => {
    const x = Math.sin(i * 7919 + n * 104729) * 43758.5453;
    return x - Math.floor(x);
  };
  return { x: r(1) * 1600, y: r(2) * 440, s: 0.6 + r(3) * 1.6, d: 2 + r(4) * 4, delay: r(5) * 4 };
});

const CLOUDS = [
  { y: 110, s: 1.3, dur: 160, delay: -20 },
  { y: 220, s: 0.9, dur: 120, delay: -70 },
  { y: 70, s: 0.7, dur: 190, delay: -120 },
  { y: 300, s: 1.1, dur: 140, delay: -40 },
  { y: 180, s: 1.6, dur: 220, delay: -160 },
];

const GULLS = [
  { y: 230, s: 1, dur: 34, delay: -5 },
  { y: 260, s: 0.7, dur: 34, delay: -6.5 },
  { y: 170, s: 0.8, dur: 46, delay: -25 },
];

/** Welle als wiederholbarer Pfad (Periode 400). */
function wavePath(y: number, amp: number) {
  let d = `M 0 ${y}`;
  for (let x = 0; x < 3200; x += 400) d += ` q 100 ${-amp} 200 0 t 200 0`;
  return d + ` V 900 H 0 Z`;
}

function Cloud({ s, color, o }: { s: number; color: string; o: number }) {
  return (
    <g transform={`scale(${s})`} opacity={o}>
      <ellipse cx="0" cy="0" rx="90" ry="22" fill={color} />
      <ellipse cx="-35" cy="-16" rx="40" ry="26" fill={color} />
      <ellipse cx="18" cy="-24" rx="48" ry="32" fill={color} />
      <ellipse cx="62" cy="-8" rx="32" ry="18" fill={color} />
    </g>
  );
}

/** Ferne Zukunfts-Insel am Horizont (eigene Fantasie-Zeichnung). */
function FutureIsland({ land, night }: { land: string; night: boolean }) {
  const light = night ? "#7dd3fc" : "#e0f2fe";
  return (
    <g transform="translate(1000 520)">
      <path d="M -40 0 C 0 -30, 40 -46, 90 -50 C 150 -56, 190 -80, 240 -78 C 300 -76, 330 -40, 400 -30 C 440 -24, 470 -10, 500 0 Z" fill={land} />
      {/* Kuppeln */}
      <path d="M 120 -52 a 46 40 0 0 1 92 0 Z" fill={land} />
      <path d="M 128 -52 a 38 32 0 0 1 76 0" fill="none" stroke={light} strokeOpacity="0.35" strokeWidth="2" />
      <path d="M 250 -76 a 24 22 0 0 1 48 0 Z" fill={land} />
      {/* Türme */}
      <rect x="225" y="-170" width="10" height="100" fill={land} />
      <ellipse cx="230" cy="-150" rx="26" ry="6" fill="none" stroke={land} strokeWidth="5" />
      <circle cx="230" cy="-176" r="5" fill={light} className="scene-beacon" />
      <rect x="330" y="-120" width="7" height="80" fill={land} />
      <circle cx="333.5" cy="-125" r="3.5" fill={light} className="scene-beacon" style={{ animationDelay: "1.2s" }} />
      <rect x="95" y="-95" width="6" height="45" fill={land} />
      <circle cx="98" cy="-99" r="3" fill={light} className="scene-beacon" style={{ animationDelay: "0.6s" }} />
      {/* Fenster-Lichter */}
      {[150, 165, 180, 270, 285].map((x, i) => (
        <rect key={x} x={x} y={i < 3 ? -40 : -66} width="5" height="3" fill={light} opacity={night ? 0.9 : 0.35} />
      ))}
    </g>
  );
}

/** Kleines Segelschiff in der Ferne. */
function DistantShip({ x, y, s, color }: { x: number; y: number; s: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="scene-bob" style={{ ["--dur" as string]: "5s" }}>
        <path d="M -22 0 H 22 L 15 9 H -15 Z" fill={color} />
        <rect x="-1" y="-34" width="2" height="34" fill={color} />
        <path d="M 2 -32 Q 18 -20 2 -6 Z" fill={color} opacity="0.85" />
        <path d="M -2 -28 Q -16 -18 -2 -8 Z" fill={color} opacity="0.7" />
      </g>
    </g>
  );
}

export default function OceanScene() {
  const phase = useSyncExternalStore(noop, () => phaseOf(new Date().getHours()), () => "day" as Phase);
  const p = PAL[phase];
  const night = phase === "night";

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      <svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice" className="h-full w-full">
        <defs>
          <linearGradient id="os-sky" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sky[0]} />
            <stop offset="0.6" stopColor={p.sky[1]} />
            <stop offset="1" stopColor={p.sky[2]} />
          </linearGradient>
          <linearGradient id="os-sea" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={p.sea[0]} />
            <stop offset="1" stopColor={p.sea[1]} />
          </linearGradient>
          <radialGradient id="os-sun">
            <stop offset="0" stopColor={p.sun} stopOpacity="0.9" />
            <stop offset="0.35" stopColor={p.sun} stopOpacity="0.35" />
            <stop offset="1" stopColor={p.sun} stopOpacity="0" />
          </radialGradient>
          <linearGradient id="os-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#030b1a" stopOpacity="0.35" />
            <stop offset="0.35" stopColor="#030b1a" stopOpacity="0.05" />
            <stop offset="0.75" stopColor="#030b1a" stopOpacity="0.3" />
            <stop offset="1" stopColor="#030b1a" stopOpacity="0.75" />
          </linearGradient>
        </defs>

        <rect width="1600" height="900" fill="url(#os-sky)" />

        {night &&
          STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.s} fill="#fff" className="scene-twinkle" style={{ ["--dur" as string]: `${s.d}s`, ["--delay" as string]: `${-s.delay}s` }} />
          ))}

        {/* Sonne / Mond */}
        <circle cx={p.sunX} cy={p.sunY} r={p.sunR * 4} fill="url(#os-sun)" />
        <circle cx={p.sunX} cy={p.sunY} r={p.sunR} fill={p.sun} />
        {night && <circle cx={p.sunX + 16} cy={p.sunY - 10} r={p.sunR} fill={p.sky[0]} opacity="0.9" />}

        {/* Wolken */}
        {CLOUDS.map((c, i) => (
          <g key={i} className="scene-drift" style={{ ["--dur" as string]: `${c.dur}s`, ["--delay" as string]: `${c.delay}s` }}>
            <g transform={`translate(0 ${c.y})`}>
              <Cloud s={c.s} color={p.cloud} o={p.cloudO} />
            </g>
          </g>
        ))}

        <FutureIsland land={p.land} night={night} />
        <DistantShip x={360} y={522} s={0.7} color={p.land} />

        {/* Meer */}
        <rect y="520" width="1600" height="380" fill="url(#os-sea)" />
        {/* Glitzern unter Sonne/Mond */}
        {Array.from({ length: 12 }, (_, i) => (
          <rect
            key={i}
            x={p.sunX - 60 + ((i * 37) % 120) - i * 2}
            y={530 + i * 22}
            width={40 + ((i * 53) % 70)}
            height="3"
            rx="1.5"
            fill={p.sun}
            className="scene-shimmer"
            style={{ ["--delay" as string]: `${-(i * 0.37)}s` }}
          />
        ))}

        {/* Wellen in drei Ebenen */}
        <g className="scene-wave" style={{ ["--dur" as string]: "26s" }}>
          <path d={wavePath(560, 8)} fill={p.sea[0]} opacity="0.35" />
        </g>
        <g className="scene-wave" style={{ ["--dur" as string]: "18s" }}>
          <path d={wavePath(650, 14)} fill={p.sea[1]} opacity="0.35" />
        </g>
        <g className="scene-wave" style={{ ["--dur" as string]: "12s" }}>
          <path d={wavePath(770, 20)} fill={p.sea[1]} opacity="0.6" />
          <path d={wavePath(770, 20)} fill="none" stroke="#e0f2fe" strokeOpacity="0.25" strokeWidth="2" />
        </g>

        {/* Möwen */}
        {!night &&
          GULLS.map((g, i) => (
            <g key={i} className="scene-gull" style={{ ["--dur" as string]: `${g.dur}s`, ["--delay" as string]: `${g.delay}s` }}>
              <g transform={`translate(0 ${g.y}) scale(${g.s})`}>
                <path d="M -14 0 Q -7 -8 0 0 Q 7 -8 14 0" fill="none" stroke="#1e293b" strokeWidth="2.4" strokeLinecap="round" className="scene-flap" />
              </g>
            </g>
          ))}

        <rect width="1600" height="900" fill="url(#os-fade)" />
      </svg>

      {/* Reling des eigenen Schiffs im Vordergrund */}
      <div className="absolute inset-x-0 bottom-0 h-14 opacity-80">
        <div
          className="absolute inset-x-0 bottom-0 h-11"
          style={{ background: "repeating-linear-gradient(90deg, transparent 0 62px, #4a2a10 62px 74px)" }}
        />
        <div className="wood absolute inset-x-0 top-0 h-3.5 rounded-sm" />
        <div className="wood absolute inset-x-0 bottom-0 h-2" />
      </div>
    </div>
  );
}
