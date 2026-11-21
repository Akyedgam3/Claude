// رسم زجاجة VELMORA بالـ SVG بلون السائل — للبطاقات والقوائم
export default function BottleArt({ liquid = "#1fb7c1", className = "", box }: { liquid?: string; className?: string; box?: "green" | "cream" }) {
  const id = liquid.replace("#", "");
  return (
    <svg viewBox="0 0 200 240" className={className} aria-hidden>
      <defs>
        <linearGradient id={`l${id}`} x1="0" x2="1"><stop offset="0" stopColor={liquid} stopOpacity=".95" /><stop offset=".45" stopColor={liquid} stopOpacity=".55" /><stop offset="1" stopColor={liquid} stopOpacity=".95" /></linearGradient>
        <radialGradient id={`c${id}`} cx=".35" cy=".3" r=".75"><stop offset="0" stopColor="#fff6dc" /><stop offset=".25" stopColor="#f0cf86" /><stop offset=".7" stopColor="#b8893c" /><stop offset="1" stopColor="#6e4f1f" /></radialGradient>
        <linearGradient id={`g${id}`} x1="0" x2="1"><stop offset="0" stopColor="#fff" stopOpacity=".5" /><stop offset=".2" stopColor="#fff" stopOpacity=".08" /><stop offset=".85" stopColor="#fff" stopOpacity=".05" /><stop offset="1" stopColor="#fff" stopOpacity=".4" /></linearGradient>
      </defs>
      {box && <rect x="18" y="70" width="164" height="140" fill={box === "green" ? "#0f3a2e" : "#efe5cf"} stroke="#c9a45c" strokeWidth="2" opacity=".55" />}
      <ellipse cx="100" cy="226" rx="70" ry="8" fill="#000" opacity=".35" />
      <rect x="38" y="112" width="124" height="112" rx="16" fill={`url(#l${id})`} />
      <rect x="44" y="128" width="112" height="90" rx="10" fill={liquid} opacity=".55" />
      <path d="M100 112c0 30 10 50 26 70" stroke="#fff" strokeOpacity=".5" strokeWidth="2" fill="none" />
      <rect x="38" y="112" width="124" height="112" rx="16" fill={`url(#g${id})`} stroke="#fff" strokeOpacity=".55" strokeWidth="2" />
      <rect x="86" y="100" width="28" height="14" rx="2" fill="#cfcfcf" />
      <circle cx="100" cy="68" r="38" fill={`url(#c${id})`} />
      <ellipse cx="88" cy="54" rx="12" ry="7" fill="#fff" opacity=".55" />
    </svg>
  );
}
