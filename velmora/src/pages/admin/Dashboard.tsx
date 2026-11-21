import { useState } from "react";
import { Link } from "react-router-dom";
import { AdminPage, Stat } from "./AdminLayout";
import { Bars, Donut } from "../../components/Charts";
import { StatusChip } from "../Account";
import { useI18n, LOCALES, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { useCol, useData } from "../../lib/data";
import { inventory, lastMonths, monthly, receivables, summarize, topProducts } from "../../lib/stats";
import { DAY } from "../../lib/util";
import type { Entry, Inquiry, Order, Profile } from "../../lib/types";

export const PERIODS: [number, Key][] = [[30, "a_p30"], [90, "a_p90"], [365, "a_p365"], [0, "a_pAll"]];
export function PeriodPicker({ v, set }: { v: number; set(n: number): void }) {
  const { t } = useI18n();
  return <div className="flex border border-[var(--color-line)]">{PERIODS.map(([d, k]) => <button key={d} onClick={() => set(d)} className={`px-3 py-1.5 text-xs ${v === d ? "bg-[var(--color-gold)] text-ink" : "text-cream/70 hover:bg-white/5"}`}>{t(k)}</button>)}</div>;
}

export default function Dashboard() {
  const { t, money, date, lang } = useI18n(); const { role } = useAuth(); const { all: products } = useData();
  const fin = ["admin", "manager", "accountant"].includes(role);
  const [days, setDays] = useState(30);
  const { rows: orders } = useCol<Order>("orders", { order: "createdAt" });
  const { rows: ledger } = useCol<Entry>("ledger", {}, fin);
  const { rows: users } = useCol<Profile>("users", {}, fin);
  const { rows: inq } = useCol<Inquiry>("inquiries", { where: ["status", "open"] });
  const from = days ? Date.now() - days * DAY : 0;
  const s = summarize(orders, ledger, from);
  const months = lastMonths(12); const mm = monthly(orders, ledger, months);
  const mlabel = (m: string) => new Date(m + "-01").toLocaleDateString(LOCALES[lang], { month: "short" });
  const top = topProducts(orders, from).slice(0, 6);
  const tiers = ["customer", "agent", "wholesale", "distributor"].map((r, i) => ({ label: t(`role_${r}` as Key), value: orders.filter(o => o.tier === r && o.status !== "cancelled" && o.createdAt >= from).reduce((a, o) => a + o.total - o.vat, 0), color: ["#e6c98a", "#1fb7a6", "#7fb3ff", "#c58bff"][i] }));
  const low = products.filter(p => p.stock <= (p.lowStock ?? 10));
  const inv = inventory(products);
  const newCust = users.filter(u => u.role === "customer" && u.createdAt >= from).length;
  const open = orders.filter(o => o.status === "new" || o.status === "processing").length;
  return (
    <AdminPage title={t("a_dashboard")} actions={<PeriodPicker v={days} set={setDays} />}>
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <Stat label={t("a_revenue")} value={money(s.netSales)} sub={`${t("a_grossSales")}: ${money(s.gross)}`} accent />
        <Stat label={t("a_ordersCount")} value={s.count} sub={`${t("a_avgOrder")}: ${money(s.avg)}`} />
        {fin ? <Stat label={t("a_net")} value={<span className={s.net < 0 ? "text-red-300" : "text-emerald-300"}>{money(s.net)}</span>} sub={`${t("a_margin")}: ${s.margin.toFixed(1)}%`} /> : <Stat label={t("a_openOrders")} value={open} />}
        {fin ? <Stat label={t("a_receivables")} value={money(receivables(orders))} sub={`${t("a_newCustomers")}: ${newCust}`} /> : <Stat label={t("a_lowStock")} value={low.length} />}
      </div>
      <div className="grid xl:grid-cols-3 gap-4 mt-4">
        <div className="card p-5 xl:col-span-2">
          <div className="flex justify-between items-center mb-4"><div className="eyebrow">{t("a_salesChart")}</div>{fin && <div className="flex gap-4 text-[11px] text-cream/60"><span className="flex items-center gap-1"><i className="w-2.5 h-2.5 bg-[var(--color-gold)]" />{t("a_revenue")}</span><span className="flex items-center gap-1"><i className="w-2.5 h-2.5 bg-[var(--color-teal)]" />{t("a_gross")}</span></div>}</div>
          <Bars data={mm.map(x => ({ label: mlabel(x.m), a: x.netSales, b: fin ? x.grossProfit : undefined }))} fmt={money} />
        </div>
        <div className="card p-5"><div className="eyebrow mb-5">{t("a_byTier")}</div><Donut parts={tiers} fmt={money} /></div>
      </div>
      <div className="grid xl:grid-cols-3 gap-4 mt-4">
        <div className="card p-5 xl:col-span-2 overflow-auto scroll-thin">
          <div className="flex justify-between mb-3"><div className="eyebrow">{t("a_recent")}</div><Link to="/admin/orders" className="text-xs text-[var(--color-gold-2)]">{t("viewAll")} →</Link></div>
          <table className="tbl"><tbody>{orders.slice(0, 8).map(o => <tr key={o.id}><td><Link to={`/admin/orders?o=${o.id}`} className="hover:text-[var(--color-gold-2)]">{o.no}</Link></td><td className="text-cream/70">{o.ship?.name}</td><td className="text-xs text-cream/50">{t(`role_${o.tier}` as Key)}</td><td><StatusChip s={o.status} /></td><td className="text-xs text-cream/50">{date(o.createdAt)}</td><td className="text-end">{money(o.total)}</td></tr>)}</tbody></table>
        </div>
        <div className="space-y-4">
          <div className="card p-5"><div className="eyebrow mb-3">{t("a_topProducts")}</div>
            {top.map((p, i) => <div key={p.id} className="py-2 text-sm"><div className="flex justify-between"><span>{p.name}</span><span className="text-cream/60">{p.qty} · {money(p.revenue)}</span></div><div className="h-1 bg-white/5 mt-1.5"><div className="h-full bg-[var(--color-gold)]" style={{ width: `${(p.revenue / (top[0]?.revenue || 1)) * 100}%`, opacity: 1 - i * .1 }} /></div></div>)}
          </div>
          <div className="card p-5 text-sm space-y-2">
            <div className="flex justify-between"><span className="text-cream/60">{t("a_lowStock")}</span><Link to="/admin/products" className={low.length ? "text-amber-300" : ""}>{low.length}</Link></div>
            <div className="flex justify-between"><span className="text-cream/60">{t("a_openOrders")}</span><Link to="/admin/orders">{open}</Link></div>
            <div className="flex justify-between"><span className="text-cream/60">{t("a_inquiries")}</span><Link to="/admin/inquiries">{inq.length}</Link></div>
            {fin && <div className="flex justify-between"><span className="text-cream/60">{t("a_invValue")}</span><span>{money(inv.cost)}</span></div>}
          </div>
        </div>
      </div>
    </AdminPage>
  );
}
