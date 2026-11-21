/** شعار VELMORA: إكليل دائري مع حرف V */
export function Monogram({ s = 44, className = "" }: { s?: number; className?: string }) {
  const dots = Array.from({ length: 28 }, (_, i) => i);
  return (
    <svg width={s} height={s} viewBox="0 0 100 100" className={className} aria-hidden>
      <defs><linearGradient id="vmg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#9a7434" /><stop offset=".4" stopColor="#f1d79a" /><stop offset=".7" stopColor="#c9a45c" /><stop offset="1" stopColor="#8f6f33" /></linearGradient></defs>
      <g fill="none" stroke="url(#vmg)">
        <circle cx="50" cy="50" r="34" strokeWidth="2.2" /><circle cx="50" cy="50" r="29" strokeWidth=".9" />
        {dots.map(i => { const a = (i / 28) * Math.PI * 2; return <ellipse key={i} cx={50 + Math.cos(a) * 40} cy={50 + Math.sin(a) * 40} rx="3.4" ry="1.4" transform={`rotate(${(a * 180) / Math.PI + 90} ${50 + Math.cos(a) * 40} ${50 + Math.sin(a) * 40})`} strokeWidth="1" /> })}
        <path d="M37 33h9M54 33h9M41 33l9 34 9-34" strokeWidth="3" strokeLinejoin="round" />
      </g>
    </svg>
  );
}
export default function Logo({ small }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5" dir="ltr">
      <Monogram s={small ? 34 : 42} />
      <span className={`wordmark gold-text ${small ? "text-base" : "text-lg"}`}>VELMORA</span>
    </span>
  );
}
