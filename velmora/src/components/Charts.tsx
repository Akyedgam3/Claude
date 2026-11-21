// رسوم بيانية SVG خفيفة بدون مكتبات
import { useState } from "react";

export function Bars({ data, fmt, height = 220 }: { data: { label: string; a: number; b?: number }[]; fmt(n: number): string; height?: number }) {
  const [hover, setHover] = useState<number | null>(null);
  const max = Math.max(1, ...data.map(d => Math.max(d.a, d.b ?? 0)));
  const W = 100 / data.length;
  return (
    <div className="relative" style={{ height }}>
      <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" className="w-full h-full overflow-visible">
        {[.25, .5, .75, 1].map(g => <line key={g} x1="0" x2="100" y1={height - 24 - (height - 40) * g} y2={height - 24 - (height - 40) * g} stroke="rgba(201,164,92,.12)" strokeWidth=".3" vectorEffect="non-scaling-stroke" />)}
        {data.map((d, i) => {
          const h = ((height - 40) * Math.max(0, d.a)) / max; const hb = d.b !== undefined ? ((height - 40) * Math.max(0, d.b)) / max : 0;
          return (
            <g key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * W} y={0} width={W} height={height} fill="transparent" />
              <rect x={i * W + W * .18} y={height - 24 - h} width={W * (d.b !== undefined ? .34 : .64)} height={h} fill={hover === i ? "#f1d79a" : "url(#barg)"} />
              {d.b !== undefined && <rect x={i * W + W * .52} y={height - 24 - hb} width={W * .3} height={hb} fill="#1fb7a6" opacity=".75" />}
            </g>
          );
        })}
        <defs><linearGradient id="barg" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#e6c98a" /><stop offset="1" stopColor="#8f6f33" /></linearGradient></defs>
      </svg>
      <div className="absolute inset-x-0 bottom-0 flex text-[10px] text-cream/45">{data.map(d => <div key={d.label} style={{ width: `${W}%` }} className="text-center truncate">{d.label}</div>)}</div>
      {hover !== null && <div className="absolute top-0 panel px-3 py-2 text-xs pointer-events-none bg-[#082019]" style={{ left: `min(calc(${hover * W}% ), calc(100% - 140px))` }}><div className="text-cream/60">{data[hover].label}</div><div className="text-[var(--color-gold-2)]">{fmt(data[hover].a)}</div>{data[hover].b !== undefined && <div className="text-[var(--color-teal)]">{fmt(data[hover].b!)}</div>}</div>}
    </div>
  );
}

export function Donut({ parts, fmt }: { parts: { label: string; value: number; color: string }[]; fmt(n: number): string }) {
  const total = parts.reduce((s, p) => s + p.value, 0) || 1; let acc = 0;
  return (
    <div className="flex flex-col sm:flex-row xl:flex-col 2xl:flex-row items-center gap-6">
      <svg viewBox="0 0 42 42" className="w-36 h-36 -rotate-90 shrink-0">
        <circle cx="21" cy="21" r="15.9" fill="none" stroke="rgba(255,255,255,.06)" strokeWidth="5" />
        {parts.map(p => { const v = (p.value / total) * 100; const el = <circle key={p.label} cx="21" cy="21" r="15.9" fill="none" stroke={p.color} strokeWidth="5" strokeDasharray={`${v} ${100 - v}`} strokeDashoffset={-acc} />; acc += v; return el; })}
      </svg>
      <div className="space-y-2 text-sm flex-1 w-full">{parts.map(p => <div key={p.label} className="flex items-center gap-2"><span className="w-2.5 h-2.5" style={{ background: p.color }} /><span className="flex-1 text-cream/70">{p.label}</span><span>{fmt(p.value)}</span><span className="text-cream/40 text-xs w-10 text-end">{Math.round((p.value / total) * 100)}%</span></div>)}</div>
    </div>
  );
}
