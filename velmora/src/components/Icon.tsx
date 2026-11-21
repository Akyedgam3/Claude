const P: Record<string, string> = {
  bag: "M6 7h12l-1 13H7L6 7Zm3 0a3 3 0 0 1 6 0",
  user: "M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-7 8a7 7 0 0 1 14 0",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Zm-9-9h18M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3Z",
  menu: "M4 7h16M4 12h16M4 17h16", close: "M6 6l12 12M18 6 6 18", plus: "M12 5v14M5 12h14", minus: "M5 12h14",
  arrow: "M5 12h14m-5-5 5 5-5 5", back: "M19 12H5m5 5-5-5 5-5", check: "M5 12.5 10 17 19 7", search: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 3-4.3-4.3",
  diamond: "M6 4h12l3 5-9 11L3 9l3-5Zm-3 5h18M9 4l3 16 3-16", leaf: "M5 19C5 10 11 5 20 4c-1 9-6 15-15 15Zm0 0 8-8", infinity: "M7 9a3 3 0 1 0 0 6c3 0 7-6 10-6a3 3 0 1 1 0 6c-3 0-7-6-10-6Z",
  truck: "M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z", shield: "M12 3 5 6v6c0 4 3 7.5 7 9 4-1.5 7-5 7-9V6l-7-3Z", gift: "M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1-3-5-3-5-1s5 1 5 1Zm0 0c1-3 5-3 5-1s-5 1-5 1Z",
  chart: "M4 20V10m6 10V4m6 16v-7m4 7H2", box: "M3 7l9-4 9 4-9 4-9-4Zm0 0v10l9 4m0-10v10m9-14v10l-9 4", users: "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM2 21a7 7 0 0 1 14 0m1-10a3 3 0 1 0 0-6m2 16a6 6 0 0 0-3-5",
  handshake: "M3 11l4-4 4 2 3-2 7 5-3 3-4-3-2 2-3-2-3 3-3-4Z", book: "M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5Zm0 14h15", mail: "M3 6h18v12H3zM3 6l9 7 9-7", cog: "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm7.4-3a7.4 7.4 0 0 0-.1-1.2l2-1.6-2-3.4-2.4 1a7 7 0 0 0-2-1.2L14.5 3h-5l-.4 2.6a7 7 0 0 0-2 1.2l-2.4-1-2 3.4 2 1.6a7.4 7.4 0 0 0 0 2.4l-2 1.6 2 3.4 2.4-1a7 7 0 0 0 2 1.2l.4 2.6h5l.4-2.6a7 7 0 0 0 2-1.2l2.4 1 2-3.4-2-1.6c.1-.4.1-.8.1-1.2Z",
  team: "M12 12a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Zm-6 8a6 6 0 0 1 12 0M5 10a2.5 2.5 0 1 0 0-5M19 10a2.5 2.5 0 1 1 0-5M2 18a4 4 0 0 1 3-4m17 4a4 4 0 0 0-3-4",
  print: "M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z", download: "M12 3v12m-5-5 5 5 5-5M4 21h16", trash: "M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13", edit: "M4 20h4L19 9l-4-4L4 16v4Z", eye: "M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Zm10 3a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11", home: "M3 11l9-7 9 7v9h-6v-6H9v6H3z", spray: "M8 10h8v11H8zM10 10V7h4v3M12 7V4h3M18 4h1M19 6h2M18 8h1",
  wa: "M4 20l1.3-4A8 8 0 1 1 8 19l-4 1Zm5-11c0 3 3 6 6 6l1.3-1.3-2-1-1 1c-1 0-2-1-2-2l1-1-1-2L9 9Z", ig: "M4 4h16v16H4zM12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM17 7h.01", fb: "M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8Z", tt: "M14 3v11a3 3 0 1 1-3-3m3-8c0 3 2 5 5 5",
};
export default function Icon({ n, s = 20, w = 1.5, className = "" }: { n: keyof typeof P | string; s?: number; w?: number; className?: string }) {
  return <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden><path d={P[n] || ""} /></svg>;
}
