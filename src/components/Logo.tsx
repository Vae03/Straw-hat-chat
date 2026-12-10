/** Eigenes Logo: Steuerrad mit Kompass (wie das Discord-Server-Icon). */
export default function Logo({ className = "h-12 w-12" }: { className?: string }) {
  const spokes = Array.from({ length: 8 }, (_, i) => {
    const a = (i * Math.PI) / 4;
    return {
      x1: 50 + Math.cos(a) * 14,
      y1: 50 + Math.sin(a) * 14,
      x2: 50 + Math.cos(a) * 46,
      y2: 50 + Math.sin(a) * 46,
    };
  });
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="logo-gold" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="1" stopColor="#d97706" />
        </linearGradient>
      </defs>
      <g className="spin-slow" style={{ transformOrigin: "50px 50px" }}>
        {spokes.map((s, i) => (
          <g key={i}>
            <line x1={s.x1} y1={s.y1} x2={s.x2} y2={s.y2} stroke="#7c4a1e" strokeWidth="5" strokeLinecap="round" />
            <circle cx={s.x2} cy={s.y2} r="4.5" fill="#b45309" stroke="#3b1d07" strokeWidth="1.2" />
          </g>
        ))}
        <circle cx="50" cy="50" r="34" fill="none" stroke="#7c4a1e" strokeWidth="7" />
        <circle cx="50" cy="50" r="34" fill="none" stroke="#a16207" strokeWidth="2.5" />
      </g>
      <circle cx="50" cy="50" r="16" fill="#0b3a5c" stroke="url(#logo-gold)" strokeWidth="3" />
      <g className="needle">
        <path d="M50 37 L54 50 L50 63 L46 50 Z" fill="url(#logo-gold)" />
        <path d="M50 37 L54 50 L50 50 Z" fill="#ef4444" />
      </g>
      <circle cx="50" cy="50" r="2.5" fill="#1e293b" stroke="#fde68a" strokeWidth="1" />
    </svg>
  );
}
