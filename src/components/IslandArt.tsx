// Selbst gezeichnete Insel-Illustrationen (SVG), zentriert um (0,0).
// Breite ca. 60, Höhe ca. 50 Einheiten. Keine Bilder aus dem Anime – alles eigene Zeichnung.

const O = "#1e293b"; // Outline
const ow = 0.8;

type P = { children?: React.ReactNode };

/** Insel-Grundform mit flachem Wasserrand, Strand und Wiese. */
function Base({ w = 24, h = 10, sand = "#e9cf94", top = "#5fae5c", children }: P & { w?: number; h?: number; sand?: string; top?: string }) {
  return (
    <g>
      <ellipse cy={3} rx={w + 6} ry={h + 4} fill="#67e8f9" opacity="0.28" />
      <ellipse cy={2} rx={w} ry={h} fill={sand} stroke={O} strokeWidth={ow} />
      <ellipse cy={0} rx={w - 5} ry={h - 3.5} fill={top} />
      {children}
    </g>
  );
}

const Palm = ({ x = 0, y = 0, s = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 q -1 -7 2 -13" stroke="#8b5a2b" strokeWidth="1.6" fill="none" />
    <path d="M2 -13 q -6 -2 -9 2 M2 -13 q 6 -3 9 1 M2 -13 q -2 -5 -7 -6 M2 -13 q 3 -5 8 -5" stroke="#2f8f3a" strokeWidth="2" fill="none" strokeLinecap="round" />
  </g>
);

const Tree = ({ x = 0, y = 0, s = 1, c = "#2f8f3a" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-0.8} y={-4} width={1.6} height={4} fill="#7c4a1e" />
    <circle cy={-7} r={4.5} fill={c} stroke={O} strokeWidth={ow * 0.8} />
  </g>
);

const Pine = ({ x = 0, y = 0, s = 1, snow = false }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 -14 L5 -3 H-5 Z" fill={snow ? "#e2e8f0" : "#1f6b3a"} stroke={O} strokeWidth={ow * 0.8} />
    <rect x={-0.8} y={-3} width={1.6} height={3} fill="#7c4a1e" />
  </g>
);

const House = ({ x = 0, y = 0, s = 1, roof = "#c2410c", wall = "#fef3c7" }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <rect x={-4} y={-6} width={8} height={6} fill={wall} stroke={O} strokeWidth={ow * 0.8} />
    <path d="M-5.5 -6 L0 -10.5 L5.5 -6 Z" fill={roof} stroke={O} strokeWidth={ow * 0.8} />
    <rect x={-1} y={-3} width={2} height={3} fill="#78350f" />
  </g>
);

const Mountain = ({ x = 0, y = 0, s = 1, c = "#8a7b6a", snow = true }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-12 0 L0 -20 L12 0 Z" fill={c} stroke={O} strokeWidth={ow} />
    {snow && <path d="M-4.2 -13 L0 -20 L4.2 -13 L2 -14.5 L0 -12.5 L-2 -14.5 Z" fill="#f8fafc" />}
  </g>
);

const Flag = ({ x = 0, y = 0, c = "#e11d48" }) => (
  <g transform={`translate(${x} ${y})`}>
    <line y2={-9} stroke={O} strokeWidth="0.8" />
    <path d="M0 -9 L6 -7.5 L0 -6 Z" fill={c} />
  </g>
);

const Cloud = ({ x = 0, y = 0, s = 1, o = 1 }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`} opacity={o}>
    <ellipse rx={14} ry={5} fill="#f8fafc" />
    <circle cx={-6} cy={-3} r={5} fill="#f8fafc" />
    <circle cx={3} cy={-5} r={6.5} fill="#ffffff" />
    <circle cx={10} cy={-2} r={4} fill="#f1f5f9" />
  </g>
);

const ART: Record<string, () => React.ReactNode> = {
  dawn: () => (
    <Base>
      <House x={-9} y={2} roof="#b45309" />
      <House x={9} y={3} s={0.8} roof="#dc2626" />
      <g transform="translate(1 0)">
        <path d="M-2.5 0 L-1.5 -14 H1.5 L2.5 0 Z" fill="#f5f5f4" stroke={O} strokeWidth={ow} />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 0 -14" to="360 0 -14" dur="8s" repeatCount="indefinite" />
          {[0, 90, 180, 270].map((r) => (
            <rect key={r} x={-1} y={-24} width={2.2} height={10} fill="#a16207" transform={`rotate(${r} 0 -14)`} />
          ))}
        </g>
      </g>
      <Tree x={-17} y={-1} s={0.7} />
    </Base>
  ),
  shells: () => (
    <Base top="#7fa86b">
      <rect x={-7} y={-16} width={14} height={16} fill="#e2e8f0" stroke={O} strokeWidth={ow} />
      <rect x={-9} y={-18} width={18} height={3} fill="#1d4ed8" />
      <rect x={-2} y={-7} width={4} height={7} fill="#334155" />
      <Flag x={0} y={-18} c="#2563eb" />
      <House x={13} y={3} s={0.7} roof="#475569" />
    </Base>
  ),
  orange: () => (
    <Base top="#8fbf6a">
      <House x={-10} y={2} roof="#f97316" />
      <House x={0} y={0} s={1.1} roof="#fb923c" />
      <House x={10} y={3} roof="#ea580c" />
      <circle cx={-16} cy={-2} r={2} fill="#f97316" />
    </Base>
  ),
  syrup: () => (
    <Base>
      <path d="M8 2 Q 14 -12 22 -6 L 20 4 Z" fill="#a8a29e" stroke={O} strokeWidth={ow} />
      <House x={15} y={-6} s={0.8} roof="#2563eb" wall="#f8fafc" />
      <House x={-6} y={3} roof="#b91c1c" />
      <Tree x={-14} y={0} />
      <Tree x={2} y={-1} s={0.8} />
    </Base>
  ),
  baratie: () => (
    <g>
      <ellipse cy={4} rx={30} ry={8} fill="#67e8f9" opacity="0.28" />
      <path d="M-24 0 Q 0 12 24 0 L 20 -6 H -20 Z" fill="#f8fafc" stroke={O} strokeWidth={ow} />
      <path d="M-28 -2 L -20 -8 L -20 0 Z" fill="#fbbf24" stroke={O} strokeWidth={ow} />
      <path d="M24 -2 L 32 -9 L 31 3 Z" fill="#fbbf24" stroke={O} strokeWidth={ow} />
      <rect x={-12} y={-15} width={24} height={9} rx={2} fill="#fde68a" stroke={O} strokeWidth={ow} />
      <path d="M-14 -15 Q 0 -24 14 -15 Z" fill="#dc2626" stroke={O} strokeWidth={ow} />
      {[-8, -3, 2, 7].map((x) => (
        <rect key={x} x={x - 1} y={-12} width={2.5} height={3} fill="#0ea5e9" />
      ))}
    </g>
  ),
  arlong: () => (
    <Base top="#6b9e5a">
      <rect x={-8} y={-18} width={16} height={18} fill="#cbd5e1" stroke={O} strokeWidth={ow} />
      {[-8, 0, 8].map((x) => (
        <path key={x} d={`M${x - 4} -18 L${x} -26 L${x + 4} -18 Z`} fill="#0f766e" stroke={O} strokeWidth={ow * 0.8} />
      ))}
      <Palm x={14} y={2} s={0.8} />
      <Tree x={-15} y={2} s={0.7} c="#ca8a04" />
    </Base>
  ),
  loguetown: () => (
    <Base top="#9ca36b">
      <House x={-12} y={3} roof="#64748b" />
      <House x={12} y={3} roof="#78716c" />
      <rect x={-6} y={-6} width={12} height={6} fill="#57534e" stroke={O} strokeWidth={ow} />
      <line x1={-4} y1={-6} x2={-4} y2={-20} stroke="#44403c" strokeWidth="1.6" />
      <line x1={4} y1={-6} x2={4} y2={-20} stroke="#44403c" strokeWidth="1.6" />
      <line x1={-6} y1={-20} x2={6} y2={-20} stroke="#44403c" strokeWidth="2" />
    </Base>
  ),
  reverse: () => (
    <g>
      <g>
        <animateTransform attributeName="transform" type="rotate" from="0" to="-360" dur="6s" repeatCount="indefinite" />
        {[10, 15, 20].map((r) => (
          <circle key={r} r={r} fill="none" stroke="#e0f2fe" strokeWidth="1.5" strokeDasharray={`${r} ${r / 2}`} opacity="0.75" />
        ))}
      </g>
      <Mountain y={-4} s={1.2} c="#9f4636" />
    </g>
  ),
  whiskey: () => (
    <Base sand="#f0d28b" top="#c9b26b">
      {[-12, -2, 9].map((x, i) => (
        <g key={x} transform={`translate(${x} ${2 - i})`}>
          <path d="M-2 0 V -14 Q 0 -17 2 -14 V 0 Z" fill="#3f8f4a" stroke={O} strokeWidth={ow * 0.8} />
          <path d="M-2 -7 H -5 V -11" stroke="#3f8f4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          <path d="M2 -5 H 5 V -9" stroke="#3f8f4a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
        </g>
      ))}
      <House x={17} y={3} s={0.6} roof="#a16207" />
    </Base>
  ),
  littlegarden: () => (
    <Base top="#2f7d32" w={25}>
      <g transform="translate(2 -2)">
        <path d="M-10 0 L-3 -18 H3 L10 0 Z" fill="#6b4f3a" stroke={O} strokeWidth={ow} />
        <path d="M-3 -18 Q 0 -24 3 -18" fill="#ef4444" />
        <circle cx={1} cy={-25} r={2.4} fill="#9ca3af" opacity="0.7">
          <animate attributeName="cy" values="-22;-32" dur="3s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.8;0" dur="3s" repeatCount="indefinite" />
        </circle>
      </g>
      <Tree x={-16} y={1} s={1.1} c="#166534" />
      <Tree x={16} y={2} s={1.2} c="#15803d" />
      <Palm x={-8} y={4} s={0.8} />
    </Base>
  ),
  drum: () => (
    <Base sand="#e2e8f0" top="#f8fafc">
      <g transform="translate(0 0)">
        <rect x={-7} y={-26} width={14} height={26} fill="#94a3b8" stroke={O} strokeWidth={ow} />
        <ellipse cy={-26} rx={7} ry={2.5} fill="#f8fafc" stroke={O} strokeWidth={ow} />
        <rect x={-3} y={-34} width={6} height={8} fill="#64748b" stroke={O} strokeWidth={ow * 0.8} />
        <Flag x={0} y={-34} c="#ec4899" />
      </g>
      <rect x={-19} y={-14} width={9} height={14} fill="#cbd5e1" stroke={O} strokeWidth={ow} />
      <ellipse cx={-14.5} cy={-14} rx={4.5} ry={1.6} fill="#f8fafc" stroke={O} strokeWidth={ow * 0.8} />
      <rect x={11} y={-10} width={8} height={10} fill="#cbd5e1" stroke={O} strokeWidth={ow} />
      <ellipse cx={15} cy={-10} rx={4} ry={1.5} fill="#f8fafc" stroke={O} strokeWidth={ow * 0.8} />
      <Pine x={-21} y={4} s={0.6} snow />
      <Pine x={21} y={4} s={0.6} snow />
    </Base>
  ),
  alabasta: () => (
    <Base sand="#f2c879" top="#e7b45a" w={27}>
      <path d="M-24 2 Q -14 -6 -4 2 Z" fill="#d99b3f" />
      <path d="M-2 0 L8 -16 L18 0 Z" fill="#e0a64b" stroke={O} strokeWidth={ow} />
      <path d="M8 -16 L18 0 L12 0 Z" fill="#c2852f" />
      <g transform="translate(-10 0)">
        <rect x={-6} y={-12} width={12} height={12} fill="#fef3c7" stroke={O} strokeWidth={ow} />
        <circle cy={-13} r={5} fill="#fde68a" stroke={O} strokeWidth={ow} />
        <rect x={-0.6} y={-22} width={1.2} height={5} fill={O} />
      </g>
      <Palm x={20} y={3} s={0.7} />
    </Base>
  ),
  jaya: () => (
    <Base w={25}>
      <path d="M-14 2 Q -10 -6 0 -4 L 2 2 Z" fill="#a16207" opacity="0.6" />
      <House x={-8} y={1} roof="#92400e" wall="#d6b48a" />
      <House x={2} y={3} s={0.8} roof="#78350f" wall="#d6b48a" />
      <Palm x={13} y={2} />
      <Palm x={-18} y={3} s={0.8} />
    </Base>
  ),
  skypiea: () => (
    <g>
      <Cloud x={0} y={2} s={1.7} />
      <Cloud x={-16} y={6} s={0.9} o={0.9} />
      <Cloud x={18} y={5} s={1} o={0.9} />
      <g transform="translate(0 -10)">
        <path d="M-6 0 Q -6 -12 0 -12 Q 6 -12 6 0 Z" fill="#facc15" stroke="#a16207" strokeWidth={ow} />
        <rect x={-7} y={-1} width={14} height={2} fill="#ca8a04" />
        <circle cy={2} r={1.6} fill="#a16207" />
        <animateTransform attributeName="transform" type="rotate" values="-8 0 -22;8 0 -22;-8 0 -22" dur="3s" repeatCount="indefinite" additive="sum" />
      </g>
      <Palm x={-10} y={-1} s={0.6} />
    </g>
  ),
  lrll: () => (
    <g>
      <ellipse cy={3} rx={32} ry={9} fill="#67e8f9" opacity="0.28" />
      {[-18, -6, 6, 18].map((x, i) => (
        <ellipse key={x} cx={x} cy={i % 2 ? 2 : -1} rx={7} ry={4} fill="#9bcf6a" stroke={O} strokeWidth={ow} />
      ))}
      <path d="M-24 0 Q 0 -8 24 0" stroke="#7a5c3a" strokeWidth="1.2" fill="none" strokeDasharray="2 2" />
      <Tree x={-6} y={-1} s={0.7} c="#65a30d" />
      <Tree x={18} y={1} s={0.6} c="#4d7c0f" />
    </g>
  ),
  water7: () => (
    <Base sand="#cbd5e1" top="#94a3b8" w={26}>
      {[-14, -7, 7, 14].map((x, i) => (
        <rect key={x} x={x - 3} y={-6 - (i % 2) * 4} width={6} height={6 + (i % 2) * 4} fill="#f1f5f9" stroke={O} strokeWidth={ow * 0.8} />
      ))}
      <path d="M-3 0 L-2 -24 H2 L3 0 Z" fill="#e2e8f0" stroke={O} strokeWidth={ow} />
      <path d="M0 -24 Q -10 -30 -12 -18 M0 -24 Q 10 -30 12 -18" stroke="#38bdf8" strokeWidth="1.6" fill="none">
        <animate attributeName="stroke-dasharray" values="0 30;30 0" dur="1.5s" repeatCount="indefinite" />
      </path>
      <path d="M-24 3 H 24" stroke="#38bdf8" strokeWidth="1.4" />
    </Base>
  ),
  enies: () => (
    <g>
      <circle r={22} fill="#0c4a6e" opacity="0.5" />
      <circle r={14} fill="#082f49" />
      <Base w={16} h={7} sand="#cbd5e1" top="#e2e8f0">
        <rect x={-5} y={-26} width={10} height={26} fill="#f8fafc" stroke={O} strokeWidth={ow} />
        <path d="M-6 -26 L0 -33 L6 -26 Z" fill="#1d4ed8" stroke={O} strokeWidth={ow} />
        <circle cy={-16} r={2.4} fill="#facc15" />
      </Base>
    </g>
  ),
  thriller: () => (
    <g>
      <ellipse cy={3} rx={30} ry={11} fill="#1e1b4b" opacity="0.5" />
      <path d="M-26 2 Q 0 14 26 2 L 22 -6 H -22 Z" fill="#3b2f4a" stroke={O} strokeWidth={ow} />
      <path d="M-14 -6 V -18 L -10 -14 L -6 -20 L -2 -14 V -6 Z" fill="#4c1d95" stroke={O} strokeWidth={ow} />
      <path d="M2 -6 L 4 -22 L 7 -16 L 10 -24 L 12 -6 Z" fill="#312e81" stroke={O} strokeWidth={ow} />
      <path d="M17 -6 q -3 -8 2 -12 q 3 4 -2 12" fill="#14532d" />
      <circle cx={-8} cy={-13} r={1.2} fill="#fde047">
        <animate attributeName="opacity" values="1;0.2;1" dur="2s" repeatCount="indefinite" />
      </circle>
      <ellipse cx={-20} cy={-14} rx={4} ry={3} fill="#e2e8f0" opacity="0.6">
        <animate attributeName="cy" values="-12;-18;-12" dur="3s" repeatCount="indefinite" />
      </ellipse>
    </g>
  ),
  sabaody: () => (
    <g>
      <ellipse cy={3} rx={30} ry={10} fill="#67e8f9" opacity="0.28" />
      {[-16, 0, 16].map((x, i) => (
        <g key={x} transform={`translate(${x} ${i === 1 ? -2 : 2})`}>
          <path d="M-3 0 Q -1 -10 -2 -16 H 2 Q 1 -10 3 0 Z" fill="#a16207" stroke={O} strokeWidth={ow * 0.8} />
          <ellipse cy={-18} rx={9} ry={6} fill="#4d7c0f" stroke={O} strokeWidth={ow * 0.8} />
        </g>
      ))}
      {[
        [-8, -10, 0],
        [8, -6, 1],
        [22, -14, 2],
      ].map(([x, y, d]) => (
        <circle key={x} cx={x} cy={y} r={3} fill="#e0f2fe" fillOpacity="0.35" stroke="#e0f2fe" strokeWidth="0.6">
          <animate attributeName="cy" values={`${y};${y - 16}`} dur="3s" begin={`${d}s`} repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0" dur="3s" begin={`${d}s`} repeatCount="indefinite" />
        </circle>
      ))}
    </g>
  ),
  amazonlily: () => (
    <Base top="#3f8f3a">
      <path d="M-14 2 Q -18 -14 -10 -22 Q -2 -28 0 -20 Q 2 -12 -4 -10" fill="none" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
      <path d="M14 2 Q 18 -14 10 -22 Q 2 -28 0 -20" fill="none" stroke="#9a3412" strokeWidth="5" strokeLinecap="round" />
      <circle cx={-4} cy={-10} r={2.4} fill="#9a3412" />
      <House x={0} y={3} s={0.7} roof="#db2777" />
    </Base>
  ),
  impeldown: () => (
    <g>
      <ellipse cy={3} rx={24} ry={9} fill="#0f172a" opacity="0.6" />
      <rect x={-9} y={-22} width={18} height={24} fill="#475569" stroke={O} strokeWidth={ow} />
      <path d="M-11 -22 H 11 L 8 -28 H -8 Z" fill="#334155" stroke={O} strokeWidth={ow} />
      {[-5, 0, 5].map((x) => (
        <line key={x} x1={x} y1={-18} x2={x} y2={-8} stroke="#0f172a" strokeWidth="1.4" />
      ))}
      <circle cy={-25} r={1.5} fill="#ef4444">
        <animate attributeName="opacity" values="1;0.2;1" dur="1.2s" repeatCount="indefinite" />
      </circle>
    </g>
  ),
  marineford: () => (
    <g>
      <path d="M-26 4 A 26 14 0 1 1 26 4 L 18 4 A 18 8 0 1 0 -18 4 Z" fill="#d6c7a1" stroke={O} strokeWidth={ow} />
      <rect x={-8} y={-22} width={16} height={18} fill="#f8fafc" stroke={O} strokeWidth={ow} />
      <path d="M-10 -22 L0 -30 L10 -22 Z" fill="#1d4ed8" stroke={O} strokeWidth={ow} />
      <text y={-10} textAnchor="middle" fontSize="5" fontWeight="900" fill="#1d4ed8">MARINE</text>
      <Flag x={0} y={-30} c="#2563eb" />
    </g>
  ),
  rusukaina: () => (
    <Base sand="#a8a29e" top="#78716c">
      <Mountain x={-6} y={2} s={0.9} c="#57534e" snow={false} />
      <Mountain x={8} y={3} s={0.7} c="#44403c" snow={false} />
      <path d="M14 -20 l -3 6 h 3 l -3 6" stroke="#facc15" strokeWidth="1.2" fill="none">
        <animate attributeName="opacity" values="0;0;1;0;0" dur="3s" repeatCount="indefinite" />
      </path>
    </Base>
  ),
  fishman: () => (
    <g>
      <circle cy={-6} r={22} fill="#7dd3fc" fillOpacity="0.25" stroke="#e0f2fe" strokeWidth="1.2" />
      <ellipse cy={10} rx={18} ry={5} fill="#0e7490" />
      <path d="M-14 10 Q -12 -8 -6 -10 Q -2 -2 -4 10 Z" fill="#f472b6" stroke={O} strokeWidth={ow * 0.8} />
      <path d="M-2 10 Q 0 -18 6 -16 Q 12 -4 8 10 Z" fill="#c4b5fd" stroke={O} strokeWidth={ow * 0.8} />
      <circle cx={13} cy={2} r={4} fill="#fbcfe8" stroke={O} strokeWidth={ow * 0.8} />
      <path d="M-18 -18 q 3 -2 6 0 q -3 2 -6 0 l -2 -1.5 v 3 Z" fill="#fde047">
        <animateTransform attributeName="transform" type="translate" values="0 0;30 4;0 0" dur="6s" repeatCount="indefinite" />
      </path>
    </g>
  ),
  punkhazard: () => (
    <Base w={26} top="#64748b">
      <path d="M-20 1 Q -12 -10 -2 -2 V 4 H -20 Z" fill="#dc2626" opacity="0.85" />
      <path d="M2 -2 Q 12 -10 20 1 V 4 H 2 Z" fill="#bae6fd" opacity="0.9" />
      <Mountain x={-10} y={0} s={0.8} c="#b91c1c" snow={false} />
      <Mountain x={10} y={0} s={0.8} c="#e0f2fe" snow={false} />
      <path d="M-10 -16 q 2 -4 0 -7" stroke="#f97316" strokeWidth="2" fill="none">
        <animate attributeName="opacity" values="1;0.3;1" dur="0.9s" repeatCount="indefinite" />
      </path>
    </Base>
  ),
  dressrosa: () => (
    <Base top="#84cc16" w={26}>
      <ellipse cx={-4} cy={-4} rx={11} ry={6} fill="#d6b48a" stroke={O} strokeWidth={ow} />
      <ellipse cx={-4} cy={-6} rx={7} ry={3} fill="#a16207" />
      {[-12, -7, -2, 3].map((x) => (
        <rect key={x} x={x} y={-6} width={1.5} height={3} fill="#78350f" />
      ))}
      {[
        [10, -2, "#f43f5e"],
        [15, 1, "#facc15"],
        [18, -4, "#ec4899"],
        [8, 3, "#f97316"],
      ].map(([x, y, c]) => (
        <circle key={String(x) + y} cx={x as number} cy={y as number} r={2} fill={c as string} />
      ))}
      <Tree x={14} y={2} s={0.6} c="#16a34a" />
    </Base>
  ),
  zou: () => (
    <g>
      <ellipse cy={4} rx={28} ry={8} fill="#67e8f9" opacity="0.28" />
      <g>
        <animateTransform attributeName="transform" type="translate" values="0 0;2 -1;0 0" dur="4s" repeatCount="indefinite" />
        <rect x={-15} y={-6} width={5} height={12} fill="#9ca3af" stroke={O} strokeWidth={ow} />
        <rect x={8} y={-6} width={5} height={12} fill="#9ca3af" stroke={O} strokeWidth={ow} />
        <ellipse cx={-2} cy={-12} rx={18} ry={11} fill="#a8a29e" stroke={O} strokeWidth={ow} />
        <circle cx={16} cy={-16} r={7} fill="#a8a29e" stroke={O} strokeWidth={ow} />
        <path d="M21 -13 Q 26 -4 22 4" stroke="#a8a29e" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        <ellipse cx={12} cy={-15} rx={4} ry={5.5} fill="#8b8580" />
        <circle cx={18} cy={-18} r={0.9} fill={O} />
        <ellipse cx={-4} cy={-21} rx={12} ry={4} fill="#4d7c0f" />
        <Tree x={-8} y={-21} s={0.55} c="#15803d" />
        <Tree x={0} y={-22} s={0.6} c="#166534" />
      </g>
    </g>
  ),
  wholecake: () => (
    <Base sand="#fbcfe8" top="#f9a8d4" w={25}>
      <rect x={-11} y={-8} width={22} height={8} rx={1.5} fill="#fdf2f8" stroke={O} strokeWidth={ow} />
      <rect x={-8} y={-15} width={16} height={7} rx={1.5} fill="#fbcfe8" stroke={O} strokeWidth={ow} />
      <rect x={-5} y={-21} width={10} height={6} rx={1.5} fill="#f9a8d4" stroke={O} strokeWidth={ow} />
      <circle cy={-23} r={2.2} fill="#e11d48" />
      <path d="M-11 -7 q 2 3 4 0 q 2 3 4 0 q 2 3 4 0 q 2 3 4 0 q 2 3 4 0 q 2 3 2 0" fill="none" stroke="#f472b6" strokeWidth="1" />
      <circle cx={17} cy={-1} r={2.5} fill="#a16207" />
      <circle cx={-17} cy={0} r={2} fill="#f472b6" />
    </Base>
  ),
  marygeoise: () => (
    <g>
      <rect x={-12} y={-18} width={24} height={14} fill="#fefce8" stroke={O} strokeWidth={ow} />
      <path d="M-12 -18 Q 0 -32 12 -18 Z" fill="#facc15" stroke={O} strokeWidth={ow} />
      {[-15, 15].map((x) => (
        <g key={x}>
          <rect x={x - 3} y={-24} width={6} height={20} fill="#f8fafc" stroke={O} strokeWidth={ow} />
          <path d={`M${x - 4} -24 L${x} -31 L${x + 4} -24 Z`} fill="#eab308" stroke={O} strokeWidth={ow * 0.8} />
        </g>
      ))}
      <rect x={-2} y={-10} width={4} height={6} fill="#a16207" />
    </g>
  ),
  wano: () => (
    <Base top="#4d7c0f" w={26}>
      <Mountain x={8} y={0} s={1.1} c="#475569" />
      <g transform="translate(-10 2)">
        <rect x={-6} y={-12} width={1.8} height={12} fill="#dc2626" />
        <rect x={4.2} y={-12} width={1.8} height={12} fill="#dc2626" />
        <rect x={-8} y={-14} width={16} height={2.2} fill="#dc2626" stroke={O} strokeWidth={ow * 0.6} />
        <rect x={-6} y={-10} width={12} height={1.5} fill="#dc2626" />
      </g>
      {[
        [-20, 0],
        [20, 2],
        [0, -2],
      ].map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
          <rect x={-0.7} y={-4} width={1.4} height={4} fill="#7c4a1e" />
          <circle cy={-7} r={4} fill="#f9a8d4" stroke={O} strokeWidth={ow * 0.6} />
        </g>
      ))}
    </Base>
  ),
  egghead: () => (
    <Base sand="#e2e8f0" top="#a5f3fc" w={25}>
      <ellipse cy={-12} rx={10} ry={13} fill="#f8fafc" stroke={O} strokeWidth={ow} />
      <ellipse cx={-3} cy={-16} rx={3} ry={4} fill="#e0f2fe" />
      <path d="M-10 -10 H 10" stroke="#22d3ee" strokeWidth="1.2" />
      <circle cx={16} cy={-6} r={4} fill="#c4b5fd" stroke={O} strokeWidth={ow * 0.8} />
      <circle cx={-16} cy={-4} r={3} fill="#67e8f9" stroke={O} strokeWidth={ow * 0.8} />
      <circle cy={-26} r={1.5} fill="#22d3ee">
        <animate attributeName="r" values="1;3;1" dur="1.6s" repeatCount="indefinite" />
      </circle>
    </Base>
  ),
  elbaf: () => (
    <Base top="#3f6212" w={27}>
      <path d="M-4 2 Q -2 -14 -5 -28 H 5 Q 2 -14 4 2 Z" fill="#78350f" stroke={O} strokeWidth={ow} />
      <ellipse cy={-32} rx={22} ry={10} fill="#166534" stroke={O} strokeWidth={ow} />
      <ellipse cx={-10} cy={-36} rx={10} ry={6} fill="#15803d" />
      <ellipse cx={10} cy={-35} rx={9} ry={6} fill="#22c55e" opacity="0.8" />
      <House x={-16} y={3} s={1.1} roof="#7c2d12" wall="#d6b48a" />
      <House x={16} y={3} s={1} roof="#7c2d12" wall="#d6b48a" />
    </Base>
  ),
};

export function hasArt(id: string) {
  return id in ART;
}

export default function IslandArt({ id, x = 0, y = 0, scale = 1, dim = false }: { id: string; x?: number; y?: number; scale?: number; dim?: boolean }) {
  const draw = ART[id];
  return (
    <g transform={`translate(${x} ${y}) scale(${scale})`} opacity={dim ? 0.6 : 1}>
      {draw ? draw() : <Base />}
    </g>
  );
}
