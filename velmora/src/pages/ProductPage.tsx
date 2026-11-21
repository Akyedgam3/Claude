import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Layout";
import ProductCard, { ProductImage } from "../components/ProductCard";
import Icon from "../components/Icon";
import { useToast } from "../components/ui";
import { useI18n, type Key } from "../lib/i18n";
import { useData } from "../lib/data";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { minQty, unitPrice } from "../lib/pricing";
import { asset } from "../lib/util";
import { PARTNER_ROLES } from "../lib/types";

const Viewer = lazy(() => import("../three/Viewer"));

export default function ProductPage() {
  const { id } = useParams(); const { t, pick, money } = useI18n(); const { products } = useData(); const { role, profile, partner } = useAuth();
  const cart = useCart(); const toast = useToast();
  const p = products.find(x => x.id === id);
  const mq = p ? minQty(p, role) : 1;
  const [qty, setQty] = useState(mq); const [view, setView] = useState<"3d" | number>("3d");
  const spray = useRef(0);
  useEffect(() => setQty(q => Math.max(q, mq)), [mq]);
  if (!p) return <Page><div className="text-center py-24">{t("notFound")} · <Link to="/shop" className="underline">{t("shop")}</Link></div></Page>;
  const price = unitPrice(p, role, profile);
  const imgs = [p.image, ...(p.gallery || [])].filter(Boolean) as string[];
  const related = products.filter(x => x.id !== p.id).slice(0, 3);
  return (
    <Page>
      <Link to="/shop" className="text-xs tracking-[.2em] uppercase text-cream/60 hover:text-cream inline-flex items-center gap-2"><Icon n="back" s={14} className="rtl:rotate-180" />{t("shop")}</Link>
      <div className="grid lg:grid-cols-2 gap-10 lg:gap-16 mt-6">
        <div>
          <div className="card frame relative aspect-square overflow-hidden bg-[radial-gradient(circle_at_50%_45%,#1d4d40,#06191a_70%)]">
            {view === "3d" ? (
              <>
                <Suspense fallback={<ProductImage p={{ ...p, image: undefined }} />}><Viewer liquid={p.liquid} spray={spray} /></Suspense>
                <button onClick={() => { spray.current = performance.now(); }} className="absolute bottom-5 start-1/2 -translate-x-1/2 rtl:translate-x-1/2 btn btn-gold btn-sm z-[3]"><Icon n="spray" s={16} />{t("c3t")}</button>
              </>
            ) : <img src={asset(imgs[view])} alt="" className="w-full h-full object-cover" />}
          </div>
          <div className="flex gap-3 mt-3 overflow-auto scroll-thin">
            <button onClick={() => setView("3d")} className={`w-20 h-20 shrink-0 border grid place-items-center font-display text-sm ${view === "3d" ? "border-[var(--color-gold-2)] text-[var(--color-gold-2)]" : "border-[var(--color-line)]"}`}>3D</button>
            {imgs.map((s, i) => <button key={s} onClick={() => setView(i)} className={`w-20 h-20 shrink-0 border overflow-hidden ${view === i ? "border-[var(--color-gold-2)]" : "border-[var(--color-line)]"}`}><img src={asset(s)} className="w-full h-full object-cover" alt="" /></button>)}
          </div>
        </div>
        <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: .1 }}>
          <div className="eyebrow">{p.sizeMl} ml · {t("eau")} · {t((p.gender || "unisex") as Key)}</div>
          <h1 className="font-display text-4xl md:text-6xl tracking-[.1em] mt-4">{pick(p.name)}</h1>
          <p className="font-serif italic text-2xl text-cream/70 mt-3">{pick(p.tagline)}</p>
          <div className="gold-rule w-40 my-7" style={{ marginInlineStart: 0 }} />
          <div className="flex items-end gap-4">
            <div className="text-3xl text-[var(--color-gold-2)]">{money(price)}</div>
            {partner && <div className="text-cream/40 line-through mb-1">{t("retail")} {money(p.price)}</div>}
            <div className="text-xs text-cream/50 mb-1.5">{t("inclVat")}</div>
          </div>
          <p className="text-cream/75 leading-relaxed mt-6">{pick(p.desc)}</p>
          {p.notes && (
            <div className="grid grid-cols-3 gap-4 mt-8">
              {(["top", "heart", "base"] as const).map(n => <div key={n} className="border-t border-[var(--color-gold)]/50 pt-3"><div className="eyebrow !text-[10px]">{t(n)}</div><div className="text-sm text-cream/80 mt-2">{pick(p.notes![n])}</div></div>)}
            </div>
          )}
          <div className="flex items-center gap-3 mt-10 flex-wrap">
            <div className="flex items-center border border-[var(--color-line)]">
              <button className="w-11 h-12 grid place-items-center" onClick={() => setQty(Math.max(1, qty - 1))}><Icon n="minus" s={16} /></button>
              <input value={qty} onChange={e => setQty(Math.max(1, parseInt(e.target.value) || 1))} className="w-14 h-12 text-center bg-transparent outline-none" inputMode="numeric" />
              <button className="w-11 h-12 grid place-items-center" onClick={() => setQty(qty + 1)}><Icon n="plus" s={16} /></button>
            </div>
            <button disabled={p.stock <= 0} onClick={() => { cart.add(p.id, Math.max(qty, mq)); toast(t("added")); cart.setOpen(true); }} className="btn btn-gold flex-1 min-w-48">{p.stock <= 0 ? t("outOfStock") : t("addToCart")}</button>
          </div>
          {partner && <div className="text-xs text-amber-200/80 mt-3">{t("minQty", { n: mq })}</div>}
          <div className="text-xs mt-3 text-cream/50">{p.stock > (p.lowStock ?? 10) ? t("inStock") : p.stock > 0 ? t("lowStock") : t("outOfStock")} · {t("sku")} {p.sku}</div>
          <div className="grid grid-cols-3 gap-3 mt-10 text-center text-[11px] text-cream/60">
            {[["gift", t("giftWrap")], ["truck", t("fastShip")], ["shield", t("secure")]].map(([i, l]) => <div key={l} className="panel py-4 px-2 flex flex-col items-center gap-2"><Icon n={i} s={22} w={1.2} className="text-[var(--color-gold-2)]" />{l}</div>)}
          </div>
          {partner && (
            <div className="panel p-5 mt-6">
              <div className="eyebrow mb-3">{t("priceList")}</div>
              <table className="tbl"><tbody>{PARTNER_ROLES.map(r => <tr key={r} className={r === role ? "text-[var(--color-gold-2)]" : "text-cream/50"}><td>{t(`tier_${r}`)}</td><td>{t("minQty", { n: p.tiers[r].minQty })}</td><td className="text-end">{r === role ? money(price) : "—"}</td></tr>)}</tbody></table>
            </div>
          )}
        </motion.div>
      </div>
      <div className="mt-24">
        <div className="eyebrow text-center mb-10">{t("related")}</div>
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">{related.map((x, i) => <ProductCard key={x.id} p={x} i={i} />)}</div>
      </div>
    </Page>
  );
}
