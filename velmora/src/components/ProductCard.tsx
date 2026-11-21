import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import type { Product } from "../lib/types";
import { useI18n } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { minQty, unitPrice } from "../lib/pricing";
import { asset } from "../lib/util";
import BottleArt from "./BottleArt";
import { useToast } from "./ui";

export function ProductImage({ p, className = "" }: { p: Product; className?: string }) {
  return p.image
    ? <img src={asset(p.image)} alt="" loading="lazy" className={`w-full h-full object-cover ${className}`} />
    : <div className={`w-full h-full grid place-items-center ${p.box === "cream" ? "bg-[radial-gradient(circle_at_50%_40%,#2a4a40,#0b2a24)]" : "bg-[radial-gradient(circle_at_50%_40%,#1d4d40,#06191a)]"} ${className}`}><BottleArt liquid={p.liquid} className="w-[58%] drop-shadow-[0_20px_30px_rgba(0,0,0,.5)]" /></div>;
}

export default function ProductCard({ p, i = 0 }: { p: Product; i?: number }) {
  const { t, pick, money } = useI18n(); const { role, profile, partner } = useAuth(); const cart = useCart(); const toast = useToast();
  const price = unitPrice(p, role, profile); const mq = minQty(p, role);
  return (
    <motion.article initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-60px" }} transition={{ delay: (i % 3) * .1, duration: .6 }} className="group card frame flex flex-col">
      <Link to={`/product/${p.id}`} className="block relative aspect-[4/5] overflow-hidden">
        <div className="absolute inset-0 transition-transform duration-[1.2s] group-hover:scale-105"><ProductImage p={p} /></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#06191a] via-transparent to-transparent opacity-80" />
        <div className="absolute top-4 start-4 eyebrow !text-[10px] z-[3]">{p.sizeMl} ml · {t("eau")}</div>
        {p.stock <= 0 && <div className="absolute top-4 end-4 chip text-red-300 z-[3]">{t("outOfStock")}</div>}
      </Link>
      <div className="p-5 pt-4 flex-1 flex flex-col">
        <Link to={`/product/${p.id}`} className="font-display text-xl tracking-[.14em] hover:text-[var(--color-gold-2)]">{pick(p.name)}</Link>
        <p className="font-serif italic text-cream/60 mt-1 text-lg leading-snug flex-1">{pick(p.tagline)}</p>
        <div className="flex items-end justify-between mt-4 gap-3">
          <div>
            <div className="text-lg text-[var(--color-gold-2)]">{money(price)}</div>
            {partner && <div className="text-xs text-cream/40 line-through">{money(p.price)}</div>}
          </div>
          <button disabled={p.stock <= 0} onClick={() => { cart.add(p.id, mq); toast(t("added")); }} className="btn btn-line btn-sm">{t("addToCart")}</button>
        </div>
        {partner && <div className="text-[11px] text-cream/45 mt-2">{t("minQty", { n: mq })}</div>}
      </div>
    </motion.article>
  );
}
