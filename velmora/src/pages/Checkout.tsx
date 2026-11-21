import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Page } from "../components/Layout";
import { Field } from "../components/ui";
import BottleArt from "../components/BottleArt";
import { useI18n, type Key } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { useCart } from "../lib/cart";
import { useCol, useData } from "../lib/data";
import { minQty, totals, unitPrice } from "../lib/pricing";
import { due, placeOrder } from "../lib/orders";
import { isPartner, type Address, type Order, type PayMethod } from "../lib/types";
import { asset } from "../lib/util";

export default function Checkout() {
  const { t, money, pick, lang } = useI18n(); const { user, role, profile, ready } = useAuth(); const cart = useCart(); const { products, settings } = useData();
  const nav = useNavigate();
  const [a, setA] = useState<Address>({ name: "", email: "", phone: "", company: "", address: "", zip: "", city: "", country: "DE", vatId: "" });
  const partner = isPartner(role);
  const methods = settings.methods.filter(m => partner ? true : m !== "credit");
  const [method, setMethod] = useState<PayMethod>(partner ? "credit" : methods[0] || "bank");
  const [note, setNote] = useState(""); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const { rows: myOrders } = useCol<Order>("orders", { where: ["uid", user?.uid || "-"] }, partner && !!user);
  useEffect(() => { if (ready && !user) nav("/login?next=/checkout"); }, [ready, user, nav]);
  useEffect(() => { if (profile) setA(x => ({ ...x, name: x.name || profile.name || "", email: x.email || profile.email || "", phone: x.phone || profile.phone || "", company: x.company || profile.company || "", address: x.address || profile.address || "", zip: x.zip || profile.zip || "", city: x.city || profile.city || "", country: profile.country || x.country, vatId: x.vatId || profile.vatId || "" })); }, [profile]);
  useEffect(() => { if (partner) setMethod("credit"); }, [partner]);

  const lines = cart.lines.map(l => ({ ...l, p: products.find(p => p.id === l.pid) })).filter(l => l.p).map(l => ({ ...l, price: unitPrice(l.p!, role, profile) }));
  const tot = totals(lines, role, settings);
  const belowMin = lines.filter(l => l.qty < minQty(l.p!, role));
  const balance = myOrders.reduce((s, o) => s + due(o), 0);
  const creditOk = method !== "credit" || !profile?.creditLimit || balance + tot.total <= profile.creditLimit;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setErr("");
    if (!a.name || !a.email || !a.address || !a.zip || !a.city) return setErr(t("required"));
    if (belowMin.length || !creditOk) return;
    setBusy(true);
    try {
      const id = await placeOrder({ uid: user!.uid, role, profile, lines, products, settings, ship: a, method, note, lang });
      cart.clear(); nav(`/order/${id}?new=1`);
    } catch (x) { console.error(x); setErr(t("errorGeneric")); } finally { setBusy(false); }
  };
  const f = (k: keyof Address, label: Key, req = false, cls = "") => <Field label={t(label) + (req ? " *" : "")} className={cls}><input className="field" value={a[k] || ""} onChange={e => setA({ ...a, [k]: e.target.value })} /></Field>;

  if (!lines.length) return <Page><div className="text-center py-24"><p className="text-cream/60">{t("empty")}</p><Link to="/shop" className="btn btn-gold mt-6">{t("continue")}</Link></div></Page>;
  return (
    <Page>
      <h1 className="font-display text-3xl md:text-4xl tracking-[.12em]">{t("checkout")}</h1>
      <form onSubmit={submit} className="grid lg:grid-cols-[1fr_400px] gap-10 mt-10">
        <div className="space-y-8">
          <section className="card p-6">
            <div className="eyebrow mb-5">{t("shipTo")}</div>
            <div className="grid sm:grid-cols-2 gap-4">
              {f("name", "name", true)}{f("email", "email", true)}{f("phone", "phone")}{f("company", "company")}
              {f("address", "address", true, "sm:col-span-2")}{f("zip", "zip", true)}{f("city", "city", true)}{f("country", "country")}{partner && f("vatId", "vatId")}
              <Field label={t("note")} className="sm:col-span-2"><textarea className="field min-h-20" value={note} onChange={e => setNote(e.target.value)} /></Field>
            </div>
          </section>
          <section className="card p-6">
            <div className="eyebrow mb-5">{t("payment")}</div>
            <div className="grid sm:grid-cols-2 gap-3">
              {methods.map(m => (
                <label key={m} className={`panel p-4 flex items-center gap-3 cursor-pointer ${method === m ? "!border-[var(--color-gold-2)]" : ""}`}>
                  <input type="radio" checked={method === m} onChange={() => setMethod(m)} className="accent-[#c9a45c]" />{t(`pay_${m}` as Key)}
                </label>
              ))}
            </div>
            {method === "bank" && <div className="text-sm text-cream/70 mt-4">{t("bankInfo")} <b>{settings.bank.holder}</b> · IBAN <span dir="ltr">{settings.bank.iban}</span> · BIC {settings.bank.bic}</div>}
            {partner && method === "credit" && profile?.creditLimit ? (
              <div className={`text-sm mt-4 ${creditOk ? "text-cream/70" : "text-red-300"}`}>{t("balance")}: {money(balance)} · {t("creditLimit")}: {money(profile.creditLimit)} · {t("available")}: {money(Math.max(0, profile.creditLimit - balance))}</div>
            ) : null}
          </section>
        </div>
        <aside className="card p-6 h-fit lg:sticky lg:top-28">
          <div className="eyebrow mb-5">{t("items")}</div>
          <div className="space-y-4 max-h-80 overflow-auto scroll-thin">
            {lines.map(l => (
              <div key={l.pid} className="flex gap-3 items-center">
                <div className="w-14 h-16 bg-black/20 overflow-hidden grid place-items-center shrink-0">{l.p!.image ? <img src={asset(l.p!.image)} className="w-full h-full object-cover" alt="" /> : <BottleArt liquid={l.p!.liquid} className="w-12" />}</div>
                <div className="flex-1 text-sm"><div>{pick(l.p!.name)}</div><div className="text-cream/50 text-xs">{l.qty} × {money(l.price)}</div>
                  {l.qty < minQty(l.p!, role) && <div className="text-xs text-amber-300">{t("minQty", { n: minQty(l.p!, role) })}</div>}</div>
                <div className="text-sm">{money(l.qty * l.price)}</div>
              </div>
            ))}
          </div>
          <div className="border-t border-[var(--color-line)] mt-5 pt-4 space-y-2 text-sm">
            <div className="flex justify-between"><span>{t("subtotal")}</span><span>{money(tot.subtotal)}</span></div>
            <div className="flex justify-between"><span>{t("shipping")}</span><span>{tot.shipping ? money(tot.shipping) : t("free")}</span></div>
            <div className="flex justify-between text-cream/50 text-xs"><span>{t("vat")} {settings.vatRate}%</span><span>{money(tot.vat)}</span></div>
            <div className="flex justify-between text-lg pt-2"><span>{t("total")}</span><span className="text-[var(--color-gold-2)]">{money(tot.total)}</span></div>
          </div>
          {err && <div className="text-red-300 text-sm mt-3">{err}</div>}
          {!creditOk && <div className="text-red-300 text-sm mt-3">{t("creditLimit")} · {t("available")}: {money(Math.max(0, (profile?.creditLimit || 0) - balance))}</div>}
          {!!belowMin.length && <div className="text-amber-300 text-sm mt-3">{t("minQty", { n: minQty(belowMin[0].p!, role) })}</div>}
          <button disabled={busy || !!belowMin.length || !creditOk} className="btn btn-gold w-full mt-5">{busy ? t("loading") : t("placeOrder")}</button>
          {!tot.shipping && !partner ? null : !partner && <div className="text-xs text-cream/50 mt-3 text-center">{t("freeFrom", { n: money(settings.freeShippingOver) })}</div>}
        </aside>
      </form>
    </Page>
  );
}
