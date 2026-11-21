import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Page } from "../components/Layout";
import { Field, Spinner, useToast } from "../components/ui";
import Icon from "../components/Icon";
import { useI18n, type Key } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { useCol, useData } from "../lib/data";
import { backend } from "../lib/backend";
import { due } from "../lib/orders";
import { unitPrice } from "../lib/pricing";
import type { Entry, Order, PartnerRole, Profile } from "../lib/types";

export function StatusChip({ s }: { s: string }) {
  const { t } = useI18n();
  const c: Record<string, string> = { new: "text-sky-300", processing: "text-amber-300", shipped: "text-violet-300", delivered: "text-emerald-300", cancelled: "text-red-300", unpaid: "text-red-300", partial: "text-amber-300", paid: "text-emerald-300", refunded: "text-cream/50" };
  const k = (["new", "processing", "shipped", "delivered", "cancelled"].includes(s) ? `st_${s}` : `ps_${s}`) as Key;
  return <span className={`chip ${c[s] || ""}`}>{t(k)}</span>;
}

export function Statement({ uid }: { uid: string }) {
  const { t, money, date } = useI18n();
  const { rows: orders } = useCol<Order>("orders", { where: ["uid", uid] });
  const { rows: pays } = useCol<Entry>("ledger", { where: ["partnerUid", uid] });
  const rows = [
    ...orders.filter(o => o.status !== "cancelled").map(o => ({ at: o.createdAt, ref: o.no, d: o.total, c: 0, id: o.id })),
    ...pays.filter(p => p.type === "income").map(p => ({ at: p.date, ref: (p.note || t("payment")) + (p.method ? ` · ${p.method}` : ""), d: 0, c: p.amount, id: p.id })),
  ].sort((a, b) => a.at - b.at);
  let run = 0;
  return (
    <div className="overflow-auto scroll-thin">
      <table className="tbl">
        <thead><tr><th>{t("date")}</th><th>Ref.</th><th className="text-end">{t("a_debit")}</th><th className="text-end">{t("a_credit2")}</th><th className="text-end">{t("a_running")}</th></tr></thead>
        <tbody>{rows.map(r => { run += r.d - r.c; return <tr key={r.id}><td>{date(r.at)}</td><td>{r.ref}</td><td className="text-end">{r.d ? money(r.d) : ""}</td><td className="text-end text-emerald-300">{r.c ? money(r.c) : ""}</td><td className="text-end">{money(run)}</td></tr>; })}</tbody>
      </table>
    </div>
  );
}

export default function Account() {
  const { t, money, date, pick } = useI18n(); const { user, profile, role, partner, ready, logout } = useAuth(); const { products } = useData();
  const nav = useNavigate(); const toast = useToast();
  const [tab, setTab] = useState<"orders" | "partner" | "profile">("orders");
  const { rows: orders, loading } = useCol<Order>("orders", { where: ["uid", user?.uid || "-"], order: "createdAt" }, !!user);
  const [f, setF] = useState<Partial<Profile>>({});
  useEffect(() => { if (ready && !user) nav("/login"); }, [ready, user, nav]);
  useEffect(() => { if (profile) setF(profile); }, [profile]);
  useEffect(() => { if (partner) setTab("partner"); }, [partner]);
  if (!user) return <Spinner />;
  const balance = orders.reduce((s, o) => s + due(o), 0);
  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    const { name, phone, company, address, zip, city, country, vatId } = f;
    await (await backend()).update("users", user.uid, { name, phone, company, address, zip, city, country, vatId });
    toast(t("saved"));
  };
  const tabs: ["orders" | "partner" | "profile", string][] = [...(partner ? [["partner", t("partnerArea")] as ["partner", string]] : []), ["orders", t("orders")], ["profile", t("profile")]];
  return (
    <Page>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><div className="eyebrow">{t("myAccount")}</div><h1 className="font-display text-3xl md:text-4xl tracking-[.1em] mt-3">{profile?.name || user.email}</h1>
          {partner && <div className="chip text-[var(--color-gold-2)] mt-3">{t(`tier_${role as PartnerRole}`)}{profile?.company ? ` · ${profile.company}` : ""}</div>}</div>
        <button onClick={() => logout().then(() => nav("/"))} className="btn btn-line btn-sm"><Icon n="logout" s={16} />{t("logout")}</button>
      </div>
      <div className="flex gap-6 border-b border-[var(--color-line)] mt-10 overflow-auto">
        {tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`pb-3 text-sm tracking-[.15em] uppercase whitespace-nowrap rtl:tracking-normal ${tab === k ? "text-[var(--color-gold-2)] border-b border-[var(--color-gold-2)]" : "text-cream/60"}`}>{l}</button>)}
      </div>

      {tab === "orders" && (loading ? <Spinner /> : !orders.length ? <div className="py-20 text-center text-cream/60">{t("noOrders")} <Link to="/shop" className="text-[var(--color-gold-2)] underline">{t("shop")}</Link></div> : (
        <div className="overflow-auto scroll-thin mt-6"><table className="tbl">
          <thead><tr><th>{t("orderNo")}</th><th>{t("date")}</th><th>{t("status")}</th><th>{t("payment")}</th><th className="text-end">{t("total")}</th><th /></tr></thead>
          <tbody>{orders.map(o => <tr key={o.id}><td className="font-medium">{o.no}</td><td>{date(o.createdAt)}</td><td><StatusChip s={o.status} /></td><td><StatusChip s={o.payment.status} /></td><td className="text-end">{money(o.total)}</td><td className="text-end"><Link to={`/order/${o.id}`} className="text-[var(--color-gold-2)]">{t("orderDetails")} →</Link></td></tr>)}</tbody>
        </table></div>
      ))}

      {tab === "partner" && partner && (
        <div className="space-y-8 mt-8">
          <div className="grid sm:grid-cols-3 gap-4">
            {[[t("balance"), money(balance)], [t("creditLimit"), profile?.creditLimit ? money(profile.creditLimit) : "—"], [t("available"), profile?.creditLimit ? money(Math.max(0, profile.creditLimit - balance)) : "—"]].map(([l, v]) => <div key={l} className="card p-6"><div className="label">{l}</div><div className="text-2xl text-[var(--color-gold-2)] mt-2">{v}</div></div>)}
          </div>
          <div className="card p-6">
            <div className="flex justify-between items-center mb-4"><div className="eyebrow">{t("priceList")}</div><Link to="/shop" className="btn btn-gold btn-sm">{t("shop")}</Link></div>
            <div className="overflow-auto scroll-thin"><table className="tbl"><thead><tr><th>{t("sku")}</th><th>{t("collection")}</th><th>ml</th><th className="text-end">{t("retail")}</th><th className="text-end">{t("yourPrice")}</th><th className="text-end">Min.</th></tr></thead>
              <tbody>{products.map(p => <tr key={p.id}><td className="text-cream/60">{p.sku}</td><td><Link to={`/product/${p.id}`} className="hover:text-[var(--color-gold-2)]">{pick(p.name)}</Link></td><td>{p.sizeMl}</td><td className="text-end text-cream/50">{money(p.price)}</td><td className="text-end text-[var(--color-gold-2)]">{money(unitPrice(p, role, profile))}</td><td className="text-end">{p.tiers[role as PartnerRole]?.minQty}</td></tr>)}</tbody></table></div>
          </div>
          <div className="card p-6"><div className="eyebrow mb-4">{t("statement")}</div><Statement uid={user.uid} /></div>
        </div>
      )}

      {tab === "profile" && (
        <form onSubmit={save} className="card p-6 mt-8 grid sm:grid-cols-2 gap-4 max-w-3xl">
          {(["name", "phone", "company", "address", "zip", "city", "country", "vatId"] as const).map(k => <Field key={k} label={t(k)}><input className="field" value={(f[k] as string) || ""} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>)}
          <Field label={t("email")}><input className="field opacity-60" value={user.email} disabled /></Field>
          <div className="sm:col-span-2"><button className="btn btn-gold">{t("save")}</button></div>
        </form>
      )}
    </Page>
  );
}
