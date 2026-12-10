// Zusätzliche Illustrationen für die Seekarte – alles eigene Zeichnungen.

import { useI18n } from "@/lib/i18n";
// Koordinaten im viewBox 0 0 1600 790 (siehe WorldMap).

const none = { pointerEvents: "none" as const };

/** Segelschiff, das zwischen zwei Punkten hin- und herfährt (dreht beim Wenden um). */
function Voyager({
  from,
  to,
  dur,
  delay = 0,
  children,
}: {
  from: [number, number];
  to: [number, number];
  dur: number;
  delay?: number;
  children: React.ReactNode;
}) {
  const begin = `${-delay}s`;
  return (
    <g style={none}>
      <animateTransform attributeName="transform" type="translate" values={`${from.join(" ")};${to.join(" ")};${from.join(" ")}`} dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
      <g>
        <animateTransform attributeName="transform" type="scale" values="1 1;-1 1" keyTimes="0;0.5" calcMode="discrete" dur={`${dur}s`} begin={begin} repeatCount="indefinite" />
        <g>
          <animateTransform attributeName="transform" type="rotate" values="-4;4;-4" dur="3.4s" repeatCount="indefinite" />
          {children}
        </g>
        {/* Kielwasser */}
        <path d="M -16 9 q -10 3 -22 0 M -16 11 q -14 5 -30 2" fill="none" stroke="#e0f2fe" strokeOpacity="0.5" strokeWidth="1.2" />
      </g>
    </g>
  );
}

/** Marineschiff: weiße Segel mit blauen Streifen. */
export function MarineShip() {
  return (
    <g filter="url(#shadow)">
      <path d="M -20 0 H 22 L 15 10 H -15 Z" fill="#e2e8f0" stroke="#1e3a8a" strokeWidth="1" />
      <path d="M -15 5 H 17" stroke="#1d4ed8" strokeWidth="1.4" />
      {[-7, 7].map((x) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2="-26" stroke="#334155" strokeWidth="1.3" />
          <path d={`M ${x - 7} -23 Q ${x} -19 ${x + 7} -23 V -7 Q ${x} -4 ${x - 7} -7 Z`} fill="#f8fafc" stroke="#1e3a8a" strokeWidth="0.7" />
          <path d={`M ${x - 7} -15 Q ${x} -12 ${x + 7} -15`} stroke="#2563eb" strokeWidth="1.6" fill="none" />
        </g>
      ))}
      <path d="M 7 -26 l 8 2 l -8 2 Z" fill="#2563eb" />
    </g>
  );
}

/** Handelsschiff mit bunten Segeln. */
export function MerchantShip() {
  return (
    <g filter="url(#shadow)">
      <path d="M -17 0 H 17 L 12 9 H -12 Z" fill="#92400e" stroke="#451a03" strokeWidth="1" />
      <line x1="0" y1="0" x2="0" y2="-24" stroke="#451a03" strokeWidth="1.3" />
      <path d="M -9 -21 Q 0 -16 9 -21 V -6 Q 0 -2 -9 -6 Z" fill="#fbbf24" stroke="#451a03" strokeWidth="0.7" />
      <path d="M -9 -14 Q 0 -10 9 -14" stroke="#dc2626" strokeWidth="2" fill="none" />
      <path d="M 0 -24 l 7 2 l -7 2 Z" fill="#16a34a" />
      {[-9, -3, 3].map((x) => (
        <rect key={x} x={x} y="2" width="4" height="4" rx="1" fill="#a16207" stroke="#451a03" strokeWidth="0.5" />
      ))}
    </g>
  );
}

/** Fremdes Piratenschiff mit schwarzen Segeln. */
export function RivalPirateShip() {
  return (
    <g filter="url(#shadow)">
      <path d="M -20 0 H 20 L 14 10 H -14 Z" fill="#3f1d0b" stroke="#0f0703" strokeWidth="1" />
      {[-7, 7].map((x, i) => (
        <g key={x}>
          <line x1={x} y1="0" x2={x} y2={i ? -24 : -28} stroke="#0f0703" strokeWidth="1.3" />
          <path d={`M ${x - 7} ${i ? -21 : -25} Q ${x} ${i ? -17 : -21} ${x + 7} ${i ? -21 : -25} V -6 Q ${x} -3 ${x - 7} -6 Z`} fill="#111827" stroke="#000" strokeWidth="0.6" />
        </g>
      ))}
      {/* eigener Totenkopf (Fantasie-Bande) */}
      <circle cx="-7" cy="-15" r="3" fill="#f1f5f9" />
      <path d="M -10 -10 l 6 -2 M -4 -10 l -6 -2" stroke="#f1f5f9" strokeWidth="1" />
      <path d="M -7 -28 l -7 2 l 7 2 Z" fill="#dc2626" />
    </g>
  );
}

/** Drehender Strudel. */
export function Whirlpool({ x, y, r = 22, dur = 6 }: { x: number; y: number; r?: number; dur?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(1 0.55)`} style={none} opacity="0.75">
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur={`${dur}s`} repeatCount="indefinite" />
        {[1, 0.72, 0.46, 0.22].map((k, i) => (
          <path
            key={i}
            d={`M ${r * k} 0 A ${r * k} ${r * k} 0 1 1 ${-r * k * 0.7} ${-r * k * 0.7}`}
            fill="none"
            stroke={i % 2 ? "#a5f3fc" : "#e0f2fe"}
            strokeOpacity={0.5 + i * 0.1}
            strokeWidth={2.4 - i * 0.4}
            strokeLinecap="round"
          />
        ))}
      </g>
      <circle r={r * 0.12} fill="#020617" opacity="0.7" />
    </g>
  );
}

/** Riesenkrake: Tentakel tauchen auf und ab. */
export function Kraken({ x, y }: { x: number; y: number }) {
  const t = (dx: number, h: number, flip: number, d: number) => (
    <g key={dx} transform={`translate(${dx} 0)`}>
      <g>
        <animateTransform attributeName="transform" type="translate" values={`0 6;0 -4;0 6`} dur={`${d}s`} repeatCount="indefinite" />
        <path
          d={`M -5 6 C -6 ${-h * 0.4}, ${8 * flip} ${-h * 0.6}, ${3 * flip} ${-h} C ${-2 * flip} ${-h - 6}, ${-9 * flip} ${-h + 2}, ${-4 * flip} ${-h + 6} C ${2 * flip} ${-h * 0.6}, 6 ${-h * 0.3}, 5 6 Z`}
          fill="#be185d"
          stroke="#500724"
          strokeWidth="1"
        />
        {[0.25, 0.45, 0.65].map((k) => (
          <circle key={k} cx={flip * 1.5} cy={-h * k} r="1.4" fill="#fbcfe8" />
        ))}
      </g>
    </g>
  );
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      {t(-22, 30, 1, 4.2)}
      {t(0, 42, -1, 5)}
      {t(20, 26, 1, 3.6)}
      <path d="M -38 8 q 8 -4 16 0 t 16 0 t 16 0 t 16 0 t 16 0" fill="none" stroke="#e0f2fe" strokeOpacity="0.55" strokeWidth="1.6" />
    </g>
  );
}

/** Eisberg (North Blue). */
export function Iceberg({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={none} filter="url(#shadow)">
      <path d="M -18 4 L -10 -14 L -2 -6 L 6 -22 L 18 4 Z" fill="#f0f9ff" stroke="#7dd3fc" strokeWidth="1" />
      <path d="M 6 -22 L 9 -4 L 18 4 Z" fill="#bae6fd" />
      <path d="M -10 -14 L -6 0 L -18 4 Z" fill="#e0f2fe" />
      <path d="M -22 6 h 44" stroke="#e0f2fe" strokeOpacity="0.5" strokeWidth="1.4" />
    </g>
  );
}

/** Leuchtturm mit kreisendem Lichtstrahl. */
export function Lighthouse({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      <g opacity="0.55">
        <animateTransform attributeName="transform" type="rotate" values="-40 0 -30;40 0 -30;-40 0 -30" dur="6s" repeatCount="indefinite" />
        <path d="M 0 -30 L 90 -50 L 90 -10 Z" fill="url(#beam)" />
        <path d="M 0 -30 L -90 -50 L -90 -10 Z" fill="url(#beam)" transform="scale(1 1)" opacity="0.6" />
      </g>
      <g filter="url(#shadow)">
        <ellipse cy="4" rx="14" ry="5" fill="#78716c" stroke="#1c1917" strokeWidth="0.8" />
        <path d="M -6 2 L -4 -24 H 4 L 6 2 Z" fill="#f8fafc" stroke="#1e293b" strokeWidth="0.8" />
        <path d="M -5.4 -6 H 5.4 M -4.8 -14 H 4.8" stroke="#dc2626" strokeWidth="3" />
        <rect x="-4.5" y="-32" width="9" height="8" fill="#fde047" stroke="#1e293b" strokeWidth="0.8" />
        <path d="M -6 -32 L 0 -38 L 6 -32 Z" fill="#dc2626" stroke="#1e293b" strokeWidth="0.8" />
        <circle cy="-28" r="3" fill="#fff7ae">
          <animate attributeName="opacity" values="1;0.4;1" dur="1.5s" repeatCount="indefinite" />
        </circle>
      </g>
    </g>
  );
}

/** Gewitterwolke mit Blitzen (Neue Welt). */
export function StormCloud({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`} style={none}>
      <path d="M 2 10 L -6 28 L 2 26 L -4 44 L 12 20 L 4 22 L 10 10 Z" fill="#fde047" opacity="0">
        <animate attributeName="opacity" values="0;0;1;0;1;0;0" keyTimes="0;0.7;0.72;0.74;0.76;0.8;1" dur="5s" repeatCount="indefinite" />
      </path>
      <g fill="#334155" opacity="0.92">
        <ellipse cx="0" cy="0" rx="46" ry="14" />
        <ellipse cx="-20" cy="-10" rx="22" ry="15" />
        <ellipse cx="10" cy="-14" rx="26" ry="18" />
        <ellipse cx="34" cy="-4" rx="16" ry="11" />
      </g>
      <g stroke="#93c5fd" strokeOpacity="0.5" strokeWidth="1.2">
        {[-30, -18, -6, 6, 18, 30].map((dx) => (
          <line key={dx} x1={dx} y1="12" x2={dx - 4} y2="26">
            <animate attributeName="y1" values="12;20;12" dur="0.9s" begin={`${dx / 60}s`} repeatCount="indefinite" />
          </line>
        ))}
      </g>
    </g>
  );
}

/** Springender Fisch / Delfin. */
export function JumpingFish({ x, y, delay = 0, color = "#38bdf8" }: { x: number; y: number; delay?: number; color?: string }) {
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      <g opacity="0">
        <animate attributeName="opacity" values="0;1;1;0;0" keyTimes="0;0.05;0.3;0.36;1" dur="7s" begin={`${delay}s`} repeatCount="indefinite" />
        <animateMotion path="M -24 0 Q 0 -40 24 0" rotate="auto" dur="7s" keyPoints="0;1;1" keyTimes="0;0.35;1" calcMode="linear" begin={`${delay}s`} repeatCount="indefinite" />
        <path d="M -9 0 Q 0 -6 9 0 Q 0 6 -9 0 Z" fill={color} stroke="#0c4a6e" strokeWidth="0.6" />
        <path d="M -9 0 l -6 -4 v 8 Z" fill={color} />
        <circle cx="5" cy="-1" r="0.9" fill="#020617" />
      </g>
      <ellipse cx="-24" cy="2" rx="6" ry="2" fill="none" stroke="#e0f2fe" strokeOpacity="0.4" />
      <ellipse cx="24" cy="2" rx="6" ry="2" fill="none" stroke="#e0f2fe" strokeOpacity="0.4" />
    </g>
  );
}

/** Flaschenpost. */
export function Bottle({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      <g>
        <animateTransform attributeName="transform" type="rotate" values="-18;12;-18" dur="4s" repeatCount="indefinite" />
        <rect x="-8" y="-3.5" width="14" height="7" rx="3" fill="#86efac" fillOpacity="0.75" stroke="#14532d" strokeWidth="0.6" />
        <rect x="6" y="-1.6" width="4" height="3.2" fill="#a16207" />
        <rect x="-5" y="-2" width="8" height="4" fill="#fef3c7" />
      </g>
      <path d="M -14 5 q 5 -2 10 0 t 10 0 t 10 0" fill="none" stroke="#e0f2fe" strokeOpacity="0.45" />
    </g>
  );
}

/** Schiffswrack: Mast ragt aus dem Wasser. */
export function Wreck({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={none} opacity="0.85">
      <path d="M -14 4 L -6 -6 L 10 -2 L 14 4 Z" fill="#57341a" stroke="#1c0f05" strokeWidth="0.8" />
      <line x1="0" y1="-2" x2="6" y2="-30" stroke="#3b220f" strokeWidth="1.8" />
      <path d="M 6 -28 L 18 -22 L 4 -18 Z" fill="#e7e5e4" opacity="0.85" />
      <path d="M -20 6 q 6 -3 12 0 t 12 0 t 12 0" fill="none" stroke="#e0f2fe" strokeOpacity="0.5" />
    </g>
  );
}

/** Schwimmende Fässer. */
export function Barrels({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      {[
        [0, 0, 0],
        [12, 4, 1.2],
        [-10, 5, 2.1],
      ].map(([dx, dy, d], i) => (
        <g key={i} transform={`translate(${dx} ${dy})`}>
          <g>
            <animateTransform attributeName="transform" type="translate" values="0 0;0 -2;0 0" dur="2.6s" begin={`${d}s`} repeatCount="indefinite" />
            <rect x="-4" y="-5" width="8" height="9" rx="2" fill="#a16207" stroke="#451a03" strokeWidth="0.6" />
            <path d="M -4 -2 H 4 M -4 1.5 H 4" stroke="#451a03" strokeWidth="0.7" />
          </g>
        </g>
      ))}
    </g>
  );
}

/** Möwenschwarm, der über die Karte zieht. */
export function GullFlock({ y, dur, delay = 0 }: { y: number; dur: number; delay?: number }) {
  return (
    <g style={none}>
      <animateTransform attributeName="transform" type="translate" from={`-80 ${y}`} to={`1680 ${y - 60}`} dur={`${dur}s`} begin={`${-delay}s`} repeatCount="indefinite" />
      {[
        [0, 0, 1],
        [16, -8, 0.8],
        [-14, -10, 0.7],
        [8, 10, 0.6],
      ].map(([dx, dy, s], i) => (
        <path key={i} d={`M ${dx - 7 * s} ${dy} q ${3.5 * s} ${-5 * s} ${7 * s} 0 q ${3.5 * s} ${-5 * s} ${7 * s} 0`} fill="none" stroke="#f8fafc" strokeWidth="1.6" strokeLinecap="round">
          <animate attributeName="d" dur="0.7s" repeatCount="indefinite" values={`M ${dx - 7 * s} ${dy} q ${3.5 * s} ${-5 * s} ${7 * s} 0 q ${3.5 * s} ${-5 * s} ${7 * s} 0;M ${dx - 7 * s} ${dy} q ${3.5 * s} ${2 * s} ${7 * s} 0 q ${3.5 * s} ${2 * s} ${7 * s} 0;M ${dx - 7 * s} ${dy} q ${3.5 * s} ${-5 * s} ${7 * s} 0 q ${3.5 * s} ${-5 * s} ${7 * s} 0`} />
        </path>
      ))}
    </g>
  );
}

/** Schatzkarte-Kartusche mit Titel. */
export function Cartouche({ x, y }: { x: number; y: number }) {
  const { t } = useI18n();
  return (
    <g transform={`translate(${x} ${y})`} style={none} filter="url(#shadow)">
      <path d="M -150 -26 H 150 Q 160 -26 160 -16 V 16 Q 160 26 150 26 H -150 Q -160 26 -160 16 V -16 Q -160 -26 -150 -26 Z" fill="url(#parch)" stroke="#7c5a2e" strokeWidth="2" />
      <path d="M -160 -10 q -18 4 -22 20 q 10 -6 22 -4 Z M 160 -10 q 18 4 22 20 q -10 -6 -22 -4 Z" fill="#d6b77c" stroke="#7c5a2e" strokeWidth="1.5" />
      <text y="-3" textAnchor="middle" fontSize="22" fill="#3b2410" fontFamily="var(--font-pirate), Georgia, serif">
        {t("cartoucheTitle")}
      </text>
      <text y="16" textAnchor="middle" fontSize="10" fill="#6b4a22" letterSpacing="3" fontWeight="700">
        {t("cartoucheSub")}
      </text>
    </g>
  );
}

/** Rätselhafte Insel am Ende der Grand Line (nur ohne Begrenzung sichtbar). */
export function MysteryIsland({ x, y }: { x: number; y: number }) {
  const { t } = useI18n();
  return (
    <g transform={`translate(${x} ${y})`} style={none}>
      <circle r="34" fill="#fde047" opacity="0.18" filter="url(#glow)">
        <animate attributeName="r" values="26;40;26" dur="3s" repeatCount="indefinite" />
      </circle>
      <ellipse cy="6" rx="22" ry="8" fill="#1f2937" opacity="0.7" />
      <path d="M -18 6 Q -6 -14 0 -6 Q 8 -20 18 6 Z" fill="#111827" opacity="0.8" />
      <text y="-12" textAnchor="middle" fontSize="26" fontWeight="900" fill="#fde047" stroke="#713f12" strokeWidth="1" paintOrder="stroke">
        ?
        <animate attributeName="opacity" values="1;0.5;1" dur="2s" repeatCount="indefinite" />
      </text>
      <text y="30" textAnchor="middle" fontSize="11" fontWeight="800" fill="#fef9c3" stroke="#020617" strokeWidth="3" paintOrder="stroke">
        {t("mystery")}
      </text>
    </g>
  );
}

/** Verzierte Ecke (Seil + Messing). */
export function Corner({ x, y, rot }: { x: number; y: number; rot: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rot})`} style={none}>
      <path d="M 0 60 V 10 Q 0 0 10 0 H 60" fill="none" stroke="#c8a46a" strokeWidth="5" strokeLinecap="round" />
      <path d="M 0 60 V 10 Q 0 0 10 0 H 60" fill="none" stroke="#8a6a3a" strokeWidth="5" strokeDasharray="3 4" strokeLinecap="round" />
      <circle cx="10" cy="10" r="7" fill="#f5c451" stroke="#7c4a1e" strokeWidth="2" />
      <circle cx="10" cy="10" r="2.5" fill="#7c4a1e" />
    </g>
  );
}

/** Alle Deko-Elemente der Karte. */
export default function MapDecor({ showSecret }: { showSecret: boolean }) {
  return (
    <g>
      {/* North Blue: Eis */}
      <Iceberg x={1470} y={140} s={1.1} />
      <Iceberg x={1395} y={215} s={0.75} />
      <Iceberg x={1545} y={250} s={0.9} />

      {/* Strudel */}
      <Whirlpool x={1010} y={640} r={26} />
      <Whirlpool x={560} y={665} r={18} dur={4.5} />
      <Whirlpool x={1520} y={340} r={16} dur={5} />
      <Whirlpool x={60} y={170} r={14} dur={4} />

      {/* Seeungeheuer & Leben */}
      <Kraken x={1330} y={655} />
      <JumpingFish x={300} y={650} />
      <JumpingFish x={830} y={700} delay={2.5} color="#94a3b8" />
      <JumpingFish x={1200} y={250} delay={4.5} color="#f472b6" />
      <JumpingFish x={900} y={180} delay={1.2} />

      {/* Treibgut */}
      <Bottle x={700} y={615} />
      <Barrels x={1120} y={710} />
      <Wreck x={1450} y={720} />
      <Wreck x={300} y={95} />

      {/* Wetter */}
      <StormCloud x={1120} y={300} s={0.9} />
      <StormCloud x={1480} y={420} s={0.6} />

      {/* Leuchtturm an der Einfahrt zur Grand Line */}
      <Lighthouse x={150} y={545} />

      {/* Schiffe auf See */}
      <Voyager from={[960, 230]} to={[1340, 170]} dur={60}>
        <MarineShip />
      </Voyager>
      <Voyager from={[620, 620]} to={[960, 700]} dur={70} delay={20}>
        <MerchantShip />
      </Voyager>
      <Voyager from={[1180, 600]} to={[1560, 650]} dur={55} delay={10}>
        <RivalPirateShip />
      </Voyager>
      <Voyager from={[200, 640]} to={[480, 600]} dur={50} delay={30}>
        <MarineShip />
      </Voyager>

      {/* Möwen */}
      <GullFlock y={300} dur={48} />
      <GullFlock y={650} dur={62} delay={25} />

      {showSecret && <MysteryIsland x={1520} y={470} />}

      <Cartouche x={230} y={700} />
    </g>
  );
}
