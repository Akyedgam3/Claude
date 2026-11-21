import { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useScroll, useTransform } from "framer-motion";
import ScrollStory from "../components/ScrollStory";
import ProductCard from "../components/ProductCard";
import { SectionTitle } from "../components/ui";
import Icon from "../components/Icon";
import { useI18n } from "../lib/i18n";
import { useData } from "../lib/data";
import { asset } from "../lib/util";
import { PARTNER_ROLES } from "../lib/types";

function Parallax({ src, className = "", amount = 80 }: { src: string; className?: string; amount?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [-amount, amount]);
  return <div ref={ref} className={`overflow-hidden relative ${className}`}><motion.img style={{ y, scale: 1.18 }} src={asset(src)} alt="" loading="lazy" className="absolute inset-0 w-full h-full object-cover" /></div>;
}

export function Pillars() {
  const { t } = useI18n();
  const items: [string, string][] = [["diamond", t("premiumQuality")], ["leaf", t("exclusive")], ["infinity", t("timeless")]];
  return (
    <section className="border-y border-[var(--color-line)] bg-[#041412]">
      <div className="max-w-5xl mx-auto grid grid-cols-3 divide-x divide-[var(--color-line)] rtl:divide-x-reverse">
        {items.map(([i, l]) => (
          <div key={l} className="flex flex-col items-center gap-3 py-8 md:py-10 px-2 text-center">
            <Icon n={i} s={30} w={1} className="text-[var(--color-gold-2)]" />
            <div className="text-[10px] md:text-xs tracking-[.25em] uppercase text-cream/80 rtl:tracking-normal">{l}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function Home() {
  const { t } = useI18n(); const { products } = useData();
  const featured = products.filter(p => p.featured).concat(products.filter(p => !p.featured)).slice(0, 6);
  return (
    <>
      <div className="-mt-16 md:-mt-20"><ScrollStory /></div>
      <Pillars />

      <section className="marble relative py-24 md:py-32">
        <div className="max-w-7xl mx-auto px-4">
          <SectionTitle eyebrow="VELMORA" title={t("collectionTitle")} sub={t("collectionSub")} />
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-16">{featured.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
          <div className="text-center mt-14"><Link to="/shop" className="btn btn-line">{t("viewAll")} <Icon n="arrow" s={16} className="rtl:rotate-180" /></Link></div>
        </div>
      </section>

      <section className="relative grid lg:grid-cols-2 min-h-[80vh]">
        <Parallax src="img/campaign-sunset.jpg" className="min-h-[50vh] lg:min-h-full" />
        <div className="flex items-center bg-[#082019] px-6 md:px-16 py-20">
          <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }} transition={{ duration: .8 }} className="max-w-lg">
            <div className="eyebrow">{t("story")}</div>
            <h2 className="font-display text-3xl md:text-5xl tracking-[.06em] mt-5 leading-tight">{t("storyTitle")}</h2>
            <div className="gold-rule w-32 my-7 rtl:ms-auto" style={{ marginInlineStart: 0 }} />
            <p className="text-cream/70 leading-relaxed">{t("storyText")}</p>
            <blockquote className="font-serif italic text-2xl text-[var(--color-gold-2)] mt-8 border-s-2 border-[var(--color-gold)] ps-5">“{t("storyQuote")}”</blockquote>
            <Link to="/story" className="btn btn-line mt-10">{t("story")}</Link>
          </motion.div>
        </div>
      </section>

      <section className="py-24 md:py-32 bg-[#06191a]">
        <div className="max-w-7xl mx-auto px-4">
          <SectionTitle eyebrow={t("unboxTitle")} title={t("galleryTitle")} sub={t("unboxText")} />
          <div className="grid grid-cols-2 md:grid-cols-4 md:grid-rows-2 gap-3 md:gap-4 mt-16 md:h-[720px]">
            <Parallax src="img/collection.jpg" className="col-span-2 row-span-2 frame aspect-square md:aspect-auto" amount={40} />
            <Parallax src="img/duo.jpg" className="frame aspect-[3/4] md:aspect-auto row-span-2" amount={50} />
            <Parallax src="img/bottle.jpg" className="frame aspect-[3/4] md:aspect-auto" amount={30} />
            <Parallax src="img/collection-2.jpg" className="frame aspect-[3/4] md:aspect-auto" amount={30} />
          </div>
        </div>
      </section>

      <section className="relative h-[85vh] min-h-[520px] overflow-hidden grid place-items-center text-center">
        <Parallax src="img/campaign-marble.jpg" className="!absolute inset-0" amount={120} />
        <div className="absolute inset-0 bg-[#041412]/65" />
        <motion.div initial={{ opacity: 0, scale: .95 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} transition={{ duration: 1 }} className="relative px-4">
          <div className="font-script text-6xl md:text-8xl gold-text leading-tight" dir="ltr">For a more<br />elegant You</div>
          <p className="font-serif italic text-xl md:text-2xl text-cream/80 mt-6">{t("signature")}</p>
          <Link to="/shop" className="btn btn-gold mt-10">{t("discover")}</Link>
        </motion.div>
      </section>

      <section className="py-24 md:py-32 marble">
        <div className="max-w-7xl mx-auto px-4">
          <SectionTitle eyebrow={t("wholesale")} title={t("wholesaleTitle")} sub={t("wholesaleText")} />
          <div className="grid md:grid-cols-3 gap-6 mt-16">
            {PARTNER_ROLES.map((r, i) => (
              <motion.div key={r} initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: i * .12 }} className="card frame p-8 text-center">
                <div className="font-display text-5xl gold-text">0{i + 1}</div>
                <div className="font-display text-xl tracking-[.2em] mt-4">{t(`tier_${r}`)}</div>
                <p className="text-cream/60 mt-3 text-sm">{t(`tierD_${r}`)}</p>
              </motion.div>
            ))}
          </div>
          <div className="text-center mt-12 flex gap-3 justify-center flex-wrap">
            <Link to="/wholesale" className="btn btn-gold">{t("becomePartner")}</Link>
            <Link to="/login" className="btn btn-line">{t("partnerLogin")}</Link>
          </div>
        </div>
      </section>
    </>
  );
}
