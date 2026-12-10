// Selbst gezeichnete Flaggen – Windows zeigt Flaggen-Emojis nur als Buchstaben ("DE", "ES" …).

const FLAGS: Record<string, React.ReactNode> = {
  de: (
    <>
      <rect width="30" height="20" fill="#ffce00" />
      <rect width="30" height="13.33" fill="#dd0000" />
      <rect width="30" height="6.67" fill="#000" />
    </>
  ),
  en: (
    <>
      <rect width="30" height="20" fill="#012169" />
      <path d="M0 0 L30 20 M30 0 L0 20" stroke="#fff" strokeWidth="4" />
      <path d="M0 0 L30 20 M30 0 L0 20" stroke="#c8102e" strokeWidth="1.6" />
      <path d="M15 0 V20 M0 10 H30" stroke="#fff" strokeWidth="6" />
      <path d="M15 0 V20 M0 10 H30" stroke="#c8102e" strokeWidth="3.4" />
    </>
  ),
  es: (
    <>
      <rect width="30" height="20" fill="#aa151b" />
      <rect y="5" width="30" height="10" fill="#f1bf00" />
    </>
  ),
  fr: (
    <>
      <rect width="30" height="20" fill="#ef4135" />
      <rect width="20" height="20" fill="#fff" />
      <rect width="10" height="20" fill="#0055a4" />
    </>
  ),
  it: (
    <>
      <rect width="30" height="20" fill="#ce2b37" />
      <rect width="20" height="20" fill="#fff" />
      <rect width="10" height="20" fill="#009246" />
    </>
  ),
  pt: (
    <>
      <rect width="30" height="20" fill="#009c3b" />
      <path d="M15 2.5 L27 10 L15 17.5 L3 10 Z" fill="#ffdf00" />
      <circle cx="15" cy="10" r="4.6" fill="#002776" />
    </>
  ),
  pl: (
    <>
      <rect width="30" height="20" fill="#dc143c" />
      <rect width="30" height="10" fill="#fff" />
    </>
  ),
  tr: (
    <>
      <rect width="30" height="20" fill="#e30a17" />
      <circle cx="12" cy="10" r="5" fill="#fff" />
      <circle cx="13.3" cy="10" r="4" fill="#e30a17" />
      <path d="M19.4 10 l-2.1 0.7 1.3-1.8v2.2l-1.3-1.8z" fill="#fff" />
    </>
  ),
  ja: (
    <>
      <rect width="30" height="20" fill="#fff" />
      <circle cx="15" cy="10" r="6" fill="#bc002d" />
    </>
  ),
};

/** Runde Flagge für eine Sprache. */
export default function Flag({ code, className = "h-6 w-6" }: { code: string; className?: string }) {
  return (
    <svg
      viewBox="0 0 30 20"
      preserveAspectRatio="xMidYMid slice"
      className={"shrink-0 rounded-full ring-1 ring-black/30 " + className}
      aria-hidden="true"
    >
      {FLAGS[code]}
    </svg>
  );
}
