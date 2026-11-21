import { useEffect, useState, type ReactNode } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import Logo, { Monogram } from "./Logo";
import Icon from "./Icon";
import { LANG_NAMES, useI18n } from "../lib/i18n";
import { LANGS } from "../lib/types";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { useData } from "../lib/data";
import { minQty, totals, unitPrice } from "../lib/pricing";
import { asset } from "../lib/util";
import BottleArt from "./BottleArt";
import { FB_CONFIGURED } from "../lib/backend";

export function LangMenu({ up }: { up?: boolean }) {
  const { lang, setLang } = useI18n(); const [o, setO] = useState(false);
  return (
    <div className="relative" onMouseLeave={() => setO(false)}>
      <button onClick={() => setO(!o)} className="flex items-center gap-1.5 p-2 text-xs uppercase tracking-widest hover:text-[var(--color-gold-2)]" aria-label="language"><Icon n="globe" s={18} />{lang}</button>
      <AnimatePresence>{o && (
        <motion.div initial={{ opacity: 0, y: up ? 6 : -6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
          className={`absolute end-0 ${up ? "bottom-full mb-1" : "top-full mt-1"} card bg-[#082019] min-w-40 py-1 z-50`}>
          {LANGS.map(l => <button key={l} onClick={() => { setLang(l); setO(false); }} className={`block w-full text-start px-4 py-2 text-sm hover:bg-white/5 ${l === lang ? "text-[var(--color-gold-2)]" : ""}`}>{LANG_NAMES[l]}</button>)}
        </motion.div>)}
      </AnimatePresence>
    </div>
  );
}

function CartDrawer() {
  const { t, money, pick, dir } = useI18n(); const cart = useCart(); const { products, settings } = useData(); const { role, profile } = useAuth();
  const lines = cart.lines.map(l => ({ ...l, p: products.find(p => p.id === l.pid) })).filter(l => l.p).map(l => ({ ...l, price: unitPrice(l.p!, role, profile) }));
  const tot = totals(lines, role, settings);
  return (
    <AnimatePresence>
      {cart.open && (
        <motion.div className="fixed inset-0 z-[70] bg-black/60" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => cart.setOpen(false)}>
          <motion.aside onClick={e => e.stopPropagation()} initial={{ x: dir === "rtl" ? "-100%" : "100%" }} animate={{ x: 0 }} exit={{ x: dir === "rtl" ? "-100%" : "100%" }} transition={{ type: "tween", duration: .35 }}
            className="absolute top-0 end-0 h-full w-full max-w-md bg-[#071c18] border-s border-[var(--color-line)] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-[var(--color-line)]">
              <div className="font-display tracking-[.2em]">{t("cart")} ({cart.count})</div>
              <button onClick={() => cart.setOpen(false)}><Icon n="close" /></button>
            </div>
            <div className="flex-1 overflow-auto scroll-thin p-5 space-y-4">
              {!lines.length && <div className="text-center py-20 text-cream/60"><Icon n="bag" s={40} className="mx-auto mb-4 opacity-40" />{t("empty")}</div>}
              {lines.map(l => {
                const mq = minQty(l.p!, role);
                return (
                  <div key={l.pid} className="flex gap-4 border-b border-[var(--color-line)] pb-4">
                    <div className="w-20 h-24 shrink-0 bg-black/20 grid place-items-center overflow-hidden">{l.p!.image ? <img src={asset(l.p!.image)} className="w-full h-full object-cover" alt="" /> : <BottleArt liquid={l.p!.liquid} className="w-16" />}</div>
                    <div className="flex-1 min-w-0">
                      <div className="font-display tracking-wider text-sm">{pick(l.p!.name)}</div>
                      <div className="text-xs text-cream/50">{l.p!.sizeMl} ml · {money(l.price)}</div>
                      <div className="mt-2 flex items-center gap-2">
                        <button className="w-7 h-7 border border-[var(--color-line)] grid place-items-center" onClick={() => cart.setQty(l.pid, l.qty - 1)}><Icon n="minus" s={14} /></button>
                        <span className="w-8 text-center text-sm">{l.qty}</span>
                        <button className="w-7 h-7 border border-[var(--color-line)] grid place-items-center" onClick={() => cart.setQty(l.pid, l.qty + 1)}><Icon n="plus" s={14} /></button>
                        <button className="ms-auto text-xs text-cream/50 hover:text-cream" onClick={() => cart.remove(l.pid)}>{t("remove")}</button>
                      </div>
                      {l.qty < mq && <div className="text-xs text-amber-300 mt-1">{t("minQty", { n: mq })}</div>}
                    </div>
                    <div className="text-sm">{money(l.price * l.qty)}</div>
                  </div>
                );
              })}
            </div>
            {!!lines.length && (
              <div className="p-5 border-t border-[var(--color-line)] space-y-2 text-sm">
                <div className="flex justify-between"><span>{t("subtotal")}</span><span>{money(tot.subtotal)}</span></div>
                <div className="flex justify-between text-cream/70"><span>{t("shipping")}</span><span>{tot.shipping ? money(tot.shipping) : t("free")}</span></div>
                <div className="flex justify-between font-medium text-base pt-2"><span>{t("total")} <span className="text-xs text-cream/50">{t("inclVat")}</span></span><span className="text-[var(--color-gold-2)]">{money(tot.total)}</span></div>
                <Link to="/checkout" onClick={() => cart.setOpen(false)} className="btn btn-gold w-full mt-3">{t("checkout")}</Link>
              </div>
            )}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function Header() {
  const { t, pick } = useI18n(); const { user, staff, partner } = useAuth(); const cart = useCart(); const { settings } = useData();
  const [menu, setMenu] = useState(false); const [solid, setSolid] = useState(false); const loc = useLocation();
  const home = loc.pathname === "/";
  useEffect(() => { const f = () => setSolid(window.scrollY > 40); f(); window.addEventListener("scroll", f, { passive: true }); return () => window.removeEventListener("scroll", f); }, []);
  useEffect(() => { setMenu(false); cart.setOpen(false); }, [loc.pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  const links: [string, string][] = [["/", t("home")], ["/shop", t("shop")], ["/story", t("story")], ["/wholesale", t("wholesale")], ["/contact", t("contact")]];
  const ann = pick(settings.announcement);
  return (
    <>
      {ann && <div className="bg-[#041412] text-center text-[11px] tracking-[.25em] uppercase text-[var(--color-gold-2)] py-2 px-3 border-b border-[var(--color-line)] relative z-40 rtl:tracking-normal">{ann}</div>}
      <header className={`sticky top-0 z-40 transition-all duration-500 ${solid || !home ? "bg-[#06191a]/90 backdrop-blur-md border-b border-[var(--color-line)]" : "bg-transparent"}`}>
        <div className="max-w-7xl mx-auto px-4 h-16 md:h-20 grid grid-cols-[1fr_auto_1fr] items-center">
          <nav className="hidden lg:flex items-center gap-7 text-[12px] tracking-[.2em] uppercase rtl:tracking-normal rtl:text-sm">
            {links.slice(1).map(([to, l]) => <NavLink key={to} to={to} className={({ isActive }) => `hover:text-[var(--color-gold-2)] transition ${isActive ? "text-[var(--color-gold-2)]" : "text-cream/80"}`}>{l}</NavLink>)}
          </nav>
          <button className="lg:hidden justify-self-start p-2" onClick={() => setMenu(true)} aria-label={t("menu")}><Icon n="menu" /></button>
          <Link to="/" aria-label="VELMORA"><Logo /></Link>
          <div className="flex items-center justify-end gap-1 sm:gap-2">
            <div className="hidden sm:block"><LangMenu /></div>
            {staff && <Link to="/admin" className="hidden md:inline-flex btn btn-line btn-sm">{t("admin")}</Link>}
            <Link to={user ? "/account" : "/login"} className="p-2 hover:text-[var(--color-gold-2)] relative" aria-label={t("account")}>
              <Icon n="user" />{partner && <span className="absolute top-1 end-1 w-2 h-2 bg-[var(--color-gold)] rounded-full" />}
            </Link>
            <button onClick={() => cart.setOpen(true)} className="p-2 relative hover:text-[var(--color-gold-2)]" aria-label={t("cart")}>
              <Icon n="bag" />{cart.count > 0 && <span className="absolute -top-0.5 -end-0.5 min-w-5 h-5 px-1 grid place-items-center text-[10px] bg-[var(--color-gold)] text-ink rounded-full">{cart.count}</span>}
            </button>
          </div>
        </div>
      </header>
      <AnimatePresence>
        {menu && (
          <motion.div className="fixed inset-0 z-[60] bg-[#041412]/98 backdrop-blur flex flex-col" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="flex justify-between items-center p-4"><Logo small /><button onClick={() => setMenu(false)} className="p-2"><Icon n="close" /></button></div>
            <nav className="flex-1 flex flex-col items-center justify-center gap-7">
              {links.map(([to, l], i) => <motion.div key={to} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .05 * i }}><Link to={to} className="font-display text-2xl tracking-[.2em]">{l}</Link></motion.div>)}
              {staff && <Link to="/admin" className="btn btn-line">{t("admin")}</Link>}
              <Link to={user ? "/account" : "/login"} className="btn btn-gold">{user ? t("account") : t("login")}</Link>
            </nav>
            <div className="p-6 flex justify-center"><LangMenu up /></div>
          </motion.div>
        )}
      </AnimatePresence>
      <CartDrawer />
    </>
  );
}

function Footer() {
  const { t } = useI18n(); const { settings: s } = useData();
  return (
    <footer className="relative border-t border-[var(--color-line)] bg-[#041412] mt-0">
      <div className="max-w-7xl mx-auto px-4 py-16 grid gap-12 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo />
          <p className="font-serif italic text-xl text-cream/70 mt-5 max-w-sm">{t("signature")}</p>
          <div className="font-script text-4xl gold-text mt-6" dir="ltr">For a more elegant You</div>
        </div>
        <div>
          <div className="eyebrow mb-5">VELMORA</div>
          <ul className="space-y-3 text-sm text-cream/70">
            <li><Link to="/shop" className="hover:text-cream">{t("shop")}</Link></li>
            <li><Link to="/story" className="hover:text-cream">{t("story")}</Link></li>
            <li><Link to="/wholesale" className="hover:text-cream">{t("wholesale")}</Link></li>
            <li><Link to="/login" className="hover:text-cream">{t("partnerLogin")}</Link></li>
          </ul>
        </div>
        <div>
          <div className="eyebrow mb-5">{t("contact")}</div>
          <ul className="space-y-3 text-sm text-cream/70">
            <li dir="ltr" className="rtl:text-end">{s.phone}</li><li>{s.email}</li><li>{s.address}</li>
          </ul>
          <div className="flex gap-3 mt-5 text-[var(--color-gold-2)]">
            {s.instagram && <a href={s.instagram} target="_blank" rel="noreferrer" aria-label="Instagram"><Icon n="ig" /></a>}
            {s.facebook && <a href={s.facebook} target="_blank" rel="noreferrer" aria-label="Facebook"><Icon n="fb" /></a>}
            {s.tiktok && <a href={s.tiktok} target="_blank" rel="noreferrer" aria-label="TikTok"><Icon n="tt" /></a>}
            {s.whatsapp && <a href={`https://wa.me/${s.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer" aria-label="WhatsApp"><Icon n="wa" /></a>}
          </div>
        </div>
      </div>
      <div className="border-t border-[var(--color-line)]">
        <div className="max-w-7xl mx-auto px-4 py-6 flex flex-wrap gap-4 items-center justify-between text-xs text-cream/50">
          <div className="flex items-center gap-2"><Monogram s={22} />© {new Date().getFullYear()} VELMORA. {t("rights")}</div>
          <div className="flex gap-5"><Link to="/legal/imprint">{t("imprint")}</Link><Link to="/legal/privacy">{t("privacy")}</Link><Link to="/legal/terms">{t("terms")}</Link><LangMenu up /></div>
        </div>
        {!FB_CONFIGURED && <div className="text-center text-[10px] text-cream/30 pb-4">{t("demoMode")}</div>}
      </div>
    </footer>
  );
}

export default function Layout({ children }: { children: ReactNode }) {
  const loc = useLocation();
  useEffect(() => { if (!loc.hash) window.scrollTo(0, 0); }, [loc.pathname, loc.hash]);
  return <div className="min-h-screen flex flex-col"><Header /><main className="flex-1">{children}</main><Footer /></div>;
}

export function Page({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .5 }} className={`max-w-7xl mx-auto px-4 py-12 md:py-16 ${className}`}>{children}</motion.div>;
}
