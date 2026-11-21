// قسم التمرير ثلاثي الأبعاد: الزجاجة ترتفع، الكرة تنفتح، يُرش العطر، المكوّنات تدور، ثم تعود بين العلبتين
import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion, useMotionValueEvent, useScroll, useTransform } from "framer-motion";
import { useI18n } from "../lib/i18n";
import { useData } from "../lib/data";
import { asset } from "../lib/util";
import { Monogram } from "./Logo";
import Icon from "./Icon";

const StoryScene = lazy(() => import("../three/StoryScene"));
const CH = 5;

function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== "undefined" && window.matchMedia(q).matches);
  useEffect(() => { const mq = window.matchMedia(q); const f = () => setM(mq.matches); mq.addEventListener("change", f); return () => mq.removeEventListener("change", f); }, [q]);
  return m;
}
function webgl() { try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; } }

export default function ScrollStory() {
  const { t, pick, dir } = useI18n(); const { products } = useData();
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: p } = useScroll({ target: ref, offset: ["start start", "end end"] });
  const [ch, setCh] = useState(0); const [ready, setReady] = useState(false);
  useMotionValueEvent(p, "change", v => setCh(Math.min(CH - 1, Math.max(0, Math.floor(v * CH * 1.0001)))));
  const desktop = useMedia("(min-width: 900px)");
  const reduced = useMedia("(prefers-reduced-motion: reduce)");
  const [gl] = useState(webgl);
  const side = desktop ? (dir === "rtl" ? -1 : 1) : 0;
  const hint = useTransform(p, [0, .05], [1, 0]);
  const sig = products.find(x => x.id === "azure-oasis") || products[0];
  const keys = ["c1", "c2", "c3", "c4", "c5"] as const;
  const k = keys[ch];

  return (
    <section ref={ref} className="relative" style={{ height: `${CH * 110}vh` }}>
      <div className="sticky top-0 h-[100svh] overflow-hidden bg-[#06191a]">
        {/* صورة احتياطية حتى يجهز المشهد */}
        <div className={`absolute inset-0 transition-opacity duration-1000 ${ready && gl && !reduced ? "opacity-0" : "opacity-100"}`}>
          <img src={asset("img/campaign-palace.jpg")} alt="" className="w-full h-full object-cover opacity-60" />
          <div className="absolute inset-0 bg-gradient-to-b from-[#06191a]/40 via-transparent to-[#06191a]" />
        </div>
        {gl && !reduced && (
          <div className="absolute inset-0">
            <Suspense fallback={null}><StoryScene progress={p} side={side} compact={!desktop} onReady={() => setTimeout(() => setReady(true), 400)} /></Suspense>
          </div>
        )}
        {/* تدرّج لقراءة النص */}
        <div className="absolute inset-0 pointer-events-none" style={{ background: desktop ? `linear-gradient(${dir === "rtl" ? "270deg" : "90deg"}, rgba(6,25,26,.85) 0%, rgba(6,25,26,.35) 38%, transparent 60%)` : "linear-gradient(0deg, rgba(6,25,26,.95) 0%, rgba(6,25,26,.6) 32%, transparent 55%)" }} />

        <div className="relative h-full max-w-7xl mx-auto px-5 md:px-8 flex items-end md:items-center pb-24 md:pb-0">
          <div className="max-w-md md:max-w-lg">
            <AnimatePresence mode="wait">
              <motion.div key={ch} initial={{ opacity: 0, y: 28, filter: "blur(6px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} exit={{ opacity: 0, y: -18, filter: "blur(4px)" }} transition={{ duration: .55, ease: [.2, .7, .2, 1] }}>
                {ch === 0 ? (
                  <div>
                    {desktop && <Monogram s={84} />}
                    <h1 className="wordmark gold-text text-5xl md:text-7xl mt-5 !tracking-[.22em]" dir="ltr">VELMORA</h1>
                    <div className="gold-rule w-56 my-5" />
                    <p className="font-serif italic text-2xl md:text-3xl text-cream/90">{t("tagline")}</p>
                    <p className="text-cream/65 mt-4 max-w-sm">{t("c1d")}</p>
                    <div className="mt-8 flex gap-3 flex-wrap">
                      <Link to="/shop" className="btn btn-gold">{t("discover")}</Link>
                      <Link to="/wholesale" className="btn btn-line">{t("wholesale")}</Link>
                    </div>
                  </div>
                ) : (
                  <div>
                    <div className="eyebrow flex items-center gap-3"><span className="font-display text-[var(--color-gold-2)]">0{ch + 1}</span><span className="w-8 h-px bg-current" />{t(`${k}k`)}</div>
                    <h2 className="font-display text-4xl md:text-6xl tracking-[.06em] mt-5 leading-[1.1]">{t(`${k}t`)}</h2>
                    <p className="font-serif text-xl md:text-2xl text-cream/75 mt-5 italic">{t(`${k}d`)}</p>
                    {ch === 3 && sig?.notes && (
                      <div className="mt-8 grid grid-cols-3 gap-3 md:gap-5">
                        {(["top", "heart", "base"] as const).map((n, i) => (
                          <motion.div key={n} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i * .12 }} className="border-t border-[var(--color-gold)]/50 pt-3">
                            <div className="eyebrow !text-[10px]">{t(n)}</div>
                            <div className="text-sm text-cream/80 mt-2 leading-relaxed">{pick(sig.notes![n])}</div>
                          </motion.div>
                        ))}
                      </div>
                    )}
                    {ch === CH - 1 && (
                      <div className="mt-8 flex gap-3 flex-wrap">
                        <Link to={`/product/${sig?.id}`} className="btn btn-gold">{pick(sig?.name)}</Link>
                        <Link to="/shop" className="btn btn-line">{t("collection")}</Link>
                      </div>
                    )}
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        {/* مؤشر الفصول */}
        <div className="absolute top-1/2 -translate-y-1/2 end-4 md:end-8 flex flex-col gap-3" aria-hidden>
          {Array.from({ length: CH }).map((_, i) => <span key={i} className={`block w-px transition-all duration-500 ${i === ch ? "h-10 bg-[var(--color-gold-2)]" : "h-4 bg-cream/25"}`} />)}
        </div>
        <motion.div style={{ opacity: hint }} className="absolute bottom-6 inset-x-0 flex flex-col items-center gap-2 text-[10px] tracking-[.35em] uppercase text-cream/60 pointer-events-none">
          {t("scroll")}<motion.span animate={{ y: [0, 6, 0] }} transition={{ repeat: Infinity, duration: 1.8 }}><Icon n="arrow" s={16} className="rotate-90" /></motion.span>
        </motion.div>
      </div>
    </section>
  );
}
