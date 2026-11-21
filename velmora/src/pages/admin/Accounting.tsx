import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AdminPage, Stat } from "./AdminLayout";
import { PeriodPicker } from "./Dashboard";
import { Bars } from "../../components/Charts";
import { Field, Modal, useToast } from "../../components/ui";
import Icon from "../../components/Icon";
import { useI18n, LOCALES, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { useCol, useData } from "../../lib/data";
import { backend } from "../../lib/backend";
import { due } from "../../lib/orders";
import { inventory, lastMonths, monthly, summarize } from "../../lib/stats";
import { DAY, downloadCsv } from "../../lib/util";
import { isPartner, type Entry, type LedgerType, type Order, type Profile } from "../../lib/types";

export const CATS: Record<LedgerType, string[]> = { income: ["sales", "partner_payment", "other_income"], expense: ["production", "packaging", "shipping", "marketing", "rent", "salaries", "taxes", "refund", "other"] };

function EntryForm({ onClose }: { onClose(): void }) {
  const { t } = useI18n(); const { user } = useAuth(); const { settings } = useData(); const toast = useToast();
  const [f, setF] = useState({ type: "expense" as LedgerType, category: "production", amount: "", vatRate: settings.vatRate, date: new Date().toISOString().slice(0, 10), note: "", method: "bank" });
  const save = async () => {
    const amount = +f.amount; if (!(amount > 0)) return;
    await (await backend()).add("ledger", { type: f.type, category: f.category, amount, vat: +(amount - amount / (1 + f.vatRate / 100)).toFixed(2), date: new Date(f.date).getTime() + 12 * 36e5, note: f.note, method: f.method, createdBy: user?.email || "", createdAt: Date.now() });
    toast(t("saved")); onClose();
  };
  return (
    <Modal open onClose={onClose} title={t("a_addEntry")}>
      <div className="grid grid-cols-2 gap-4">
        <div className="col-span-2 flex gap-2">{(["income", "expense"] as const).map(x => <button key={x} onClick={() => setF({ ...f, type: x, category: CATS[x][0] })} className={`btn btn-sm flex-1 ${f.type === x ? "btn-gold" : "btn-line"}`}>{t(x === "income" ? "a_income" : "a_expense")}</button>)}</div>
        <Field label={t("a_category")}><select className="field" value={f.category} onChange={e => setF({ ...f, category: e.target.value })}>{CATS[f.type].map(c => <option key={c} value={c}>{t(`cat_${c}` as Key)}</option>)}</select></Field>
        <Field label={`${t("a_amount")} (${t("a_vatIncluded")})`}><input type="number" step=".01" className="field" value={f.amount} onChange={e => setF({ ...f, amount: e.target.value })} /></Field>
        <Field label={t("a_vatRate")}><select className="field" value={f.vatRate} onChange={e => setF({ ...f, vatRate: +e.target.value })}>{[19, 7, 0].map(v => <option key={v} value={v}>{v}%</option>)}</select></Field>
        <Field label={t("a_date")}><input type="date" className="field" value={f.date} onChange={e => setF({ ...f, date: e.target.value })} /></Field>
        <Field label={t("a_method")}><select className="field" value={f.method} onChange={e => setF({ ...f, method: e.target.value })}>{["bank", "cash", "card", "paypal"].map(m => <option key={m}>{m}</option>)}</select></Field>
        <Field label={t("a_note")}><input className="field" value={f.note} onChange={e => setF({ ...f, note: e.target.value })} /></Field>
      </div>
      <div className="flex justify-end gap-2 mt-6"><button onClick={onClose} className="btn btn-line btn-sm">{t("a_cancel")}</button><button onClick={save} className="btn btn-gold btn-sm">{t("a_save")}</button></div>
    </Modal>
  );
}

export default function Accounting() {
  const { t, money, date, lang } = useI18n(); const { role } = useAuth(); const { all: products } = useData();
  const [tab, setTab] = useState<"overview" | "ledger" | "recv" | "vat" | "inventory">("overview");
  const [days, setDays] = useState(365); const [add, setAdd] = useState(false); const [type, setType] = useState("all");
  const { rows: orders } = useCol<Order>("orders", { order: "createdAt" });
  const { rows: ledger } = useCol<Entry>("ledger", { order: "date" });
  const { rows: users } = useCol<Profile>("users", {});
  const from = days ? Date.now() - days * DAY : 0;
  const s = summarize(orders, ledger, from);
  const months = lastMonths(days && days <= 90 ? 3 : 12); const mm = monthly(orders, ledger, months);
  const ml = (m: string) => new Date(m + "-01").toLocaleDateString(LOCALES[lang], { month: "short", year: "2-digit" });
  const entries = ledger.filter(e => e.date >= from && (type === "all" || e.type === type));
  const expByCat = useMemo(() => { const m = new Map<string, number>(); ledger.filter(e => e.type === "expense" && e.date >= from).forEach(e => m.set(e.category, (m.get(e.category) || 0) + e.amount - (e.vat || 0))); return [...m.entries()].sort((a, b) => b[1] - a[1]); }, [ledger, from]);
  const open = orders.filter(o => due(o) > 0);
  const aging = (o: Order) => { const d = (Date.now() - o.createdAt) / DAY; return d <= 30 ? 0 : d <= 60 ? 1 : d <= 90 ? 2 : 3; };
  const byCustomer = useMemo(() => { const m = new Map<string, { name: string; tier: string; b: number[] }>(); open.forEach(o => { const u = users.find(x => x.id === o.uid); const x = m.get(o.uid) || { name: u?.company || o.ship.company || o.ship.name, tier: o.tier, b: [0, 0, 0, 0] }; x.b[aging(o)] += due(o); m.set(o.uid, x); }); return [...m.entries()].sort((a, b) => b[1].b.reduce((p, c) => p + c) - a[1].b.reduce((p, c) => p + c)); }, [open, users]); // eslint-disable-line react-hooks/exhaustive-deps
  const inv = inventory(products);
  const del = async (e: Entry) => { if (confirm(t("a_confirmDelete"))) await (await backend()).remove("ledger", e.id); };
  const tabs: [typeof tab, Key][] = [["overview", "a_pnl"], ["ledger", "a_ledger"], ["recv", "a_recv"], ["vat", "a_vat"], ["inventory", "a_inventory"]];
  const exportLedger = () => downloadCsv("velmora-journal.csv", [["Date", "Type", "Category", "Gross", "VAT", "Net", "Method", "Ref", "Note"], ...entries.map(e => [new Date(e.date).toISOString().slice(0, 10), e.type, e.category, e.amount.toFixed(2), (e.vat || 0).toFixed(2), (e.amount - (e.vat || 0)).toFixed(2), e.method || "", e.orderId || "", e.note || ""])]);
  const exportPnl = () => downloadCsv("velmora-pnl.csv", [["Month", "Net sales", "COGS", "Gross profit", "Expenses (net)", "Net profit", "Output VAT", "Input VAT", "VAT payable"], ...mm.map(x => [x.m, x.netSales.toFixed(2), x.cogs.toFixed(2), x.grossProfit.toFixed(2), x.expNet.toFixed(2), x.net.toFixed(2), x.vatOut.toFixed(2), x.vatIn.toFixed(2), x.vatPayable.toFixed(2)])]);
  return (
    <AdminPage title={t("a_accounting")} actions={<><PeriodPicker v={days} set={setDays} /><button onClick={() => setAdd(true)} className="btn btn-gold btn-sm"><Icon n="plus" s={16} />{t("a_addEntry")}</button></>}>
      <div className="grid grid-cols-2 xl:grid-cols-5 gap-4">
        <Stat label={t("a_netSales")} value={money(s.netSales)} accent />
        <Stat label={t("a_cogs")} value={money(s.cogs)} />
        <Stat label={t("a_gross")} value={money(s.grossProfit)} sub={`${t("a_margin")} ${s.margin.toFixed(1)}%`} />
        <Stat label={t("a_expenses")} value={money(s.expNet)} />
        <Stat label={t("a_net")} value={<span className={s.net < 0 ? "text-red-300" : "text-emerald-300"}>{money(s.net)}</span>} />
      </div>
      <div className="flex gap-6 border-b border-[var(--color-line)] mt-8 mb-6 overflow-auto">{tabs.map(([k, l]) => <button key={k} onClick={() => setTab(k)} className={`pb-3 text-sm whitespace-nowrap ${tab === k ? "text-[var(--color-gold-2)] border-b border-[var(--color-gold-2)]" : "text-cream/60"}`}>{t(l)}</button>)}</div>

      {tab === "overview" && (
        <div className="grid xl:grid-cols-3 gap-4">
          <div className="card p-5 xl:col-span-2">
            <div className="flex justify-between mb-4"><div className="eyebrow">{t("a_pnl")}</div><button onClick={exportPnl} className="text-xs text-[var(--color-gold-2)] flex items-center gap-1"><Icon n="download" s={14} />CSV</button></div>
            <Bars data={mm.map(x => ({ label: ml(x.m), a: x.netSales, b: x.net }))} fmt={money} />
            <div className="overflow-auto scroll-thin mt-6"><table className="tbl">
              <thead><tr><th /><th className="text-end">{t("a_netSales")}</th><th className="text-end">{t("a_cogs")}</th><th className="text-end">{t("a_gross")}</th><th className="text-end">{t("a_expenses")}</th><th className="text-end">{t("a_net")}</th></tr></thead>
              <tbody>{[...mm].reverse().map(x => <tr key={x.m}><td>{ml(x.m)}</td><td className="text-end">{money(x.netSales)}</td><td className="text-end text-cream/60">{money(x.cogs)}</td><td className="text-end">{money(x.grossProfit)}</td><td className="text-end text-cream/60">{money(x.expNet)}</td><td className={`text-end ${x.net < 0 ? "text-red-300" : "text-emerald-300"}`}>{money(x.net)}</td></tr>)}</tbody>
            </table></div>
          </div>
          <div className="space-y-4">
            <div className="card p-5 text-sm space-y-2">
              <div className="eyebrow mb-3">{t("a_pnl")}</div>
              {[[t("a_grossSales"), s.gross], [`− ${t("vat")}`, -s.vatOut], [t("a_netSales"), s.netSales], [`− ${t("a_cogs")}`, -s.cogs], [t("a_gross"), s.grossProfit], [`− ${t("a_expenses")}`, -s.expNet], [`+ ${t("cat_other_income")}`, s.otherIncome]].map(([l, v]) => <div key={l as string} className="flex justify-between"><span className="text-cream/65">{l}</span><span>{money(v as number)}</span></div>)}
              <div className="flex justify-between border-t border-[var(--color-line)] pt-2 text-base"><span>{t("a_net")}</span><span className={s.net < 0 ? "text-red-300" : "text-emerald-300"}>{money(s.net)}</span></div>
              <div className="flex justify-between text-xs text-cream/50 pt-3"><span>{t("a_cashIn")} / {t("a_cashOut")}</span><span>{money(s.cashIn)} / {money(s.cashOut)}</span></div>
            </div>
            <div className="card p-5"><div className="eyebrow mb-3">{t("a_expenses")}</div>
              {expByCat.map(([c, v]) => <div key={c} className="py-1.5 text-sm"><div className="flex justify-between"><span className="text-cream/70">{t(`cat_${c}` as Key)}</span><span>{money(v)}</span></div><div className="h-1 bg-white/5 mt-1"><div className="h-full bg-[var(--color-teal)]/70" style={{ width: `${(v / (expByCat[0]?.[1] || 1)) * 100}%` }} /></div></div>)}
            </div>
          </div>
        </div>
      )}

      {tab === "ledger" && (
        <>
          <div className="flex gap-2 mb-4">{["all", "income", "expense"].map(x => <button key={x} onClick={() => setType(x)} className={`btn btn-sm ${type === x ? "btn-gold" : "btn-line"}`}>{x === "all" ? t("a_all") : t(x === "income" ? "a_income" : "a_expense")}</button>)}<button onClick={exportLedger} className="btn btn-line btn-sm ms-auto"><Icon n="download" s={16} />{t("a_exportCsv")}</button></div>
          <div className="card overflow-auto scroll-thin"><table className="tbl">
            <thead><tr><th>{t("a_date")}</th><th>{t("a_category")}</th><th>{t("a_note")}</th><th>{t("a_method")}</th><th className="text-end">{t("vat")}</th><th className="text-end">{t("a_amount")}</th><th /></tr></thead>
            <tbody>{entries.map(e => <tr key={e.id}><td className="text-xs text-cream/60">{date(e.date)}</td><td>{t(`cat_${e.category}` as Key)}</td><td className="text-cream/70">{e.orderId ? <Link to={`/admin/orders?o=${e.orderId}`} className="hover:text-[var(--color-gold-2)]">{e.note}</Link> : e.note}{e.partnerUid && <span className="text-xs text-cream/40"> · {users.find(u => u.id === e.partnerUid)?.company}</span>}</td><td className="text-xs">{e.method}</td><td className="text-end text-cream/50">{money(e.vat || 0)}</td><td className={`text-end ${e.type === "income" ? "text-emerald-300" : "text-red-300"}`}>{e.type === "income" ? "+" : "−"}{money(e.amount)}</td><td>{role === "admin" && <button onClick={() => del(e)} className="p-1 hover:text-red-300"><Icon n="trash" s={14} /></button>}</td></tr>)}</tbody>
          </table>{!entries.length && <div className="p-10 text-center text-cream/50">{t("a_noData")}</div>}</div>
        </>
      )}

      {tab === "recv" && (
        <div className="card overflow-auto scroll-thin"><table className="tbl">
          <thead><tr><th>{t("a_customer")}</th><th>{t("a_tier")}</th><th className="text-end">0–30</th><th className="text-end">31–60</th><th className="text-end">61–90</th><th className="text-end">90+</th><th className="text-end">{t("a_total")}</th></tr></thead>
          <tbody>{byCustomer.map(([uid, x]) => <tr key={uid}><td>{isPartner(x.tier as Profile["role"]) ? <Link to="/admin/partners" className="hover:text-[var(--color-gold-2)]">{x.name}</Link> : x.name}</td><td className="text-xs">{t(`role_${x.tier}` as Key)}</td>{x.b.map((v, i) => <td key={i} className={`text-end ${v && i >= 2 ? "text-red-300" : v ? "" : "text-cream/30"}`}>{money(v)}</td>)}<td className="text-end text-[var(--color-gold-2)]">{money(x.b.reduce((a, c) => a + c, 0))}</td></tr>)}</tbody>
          <tfoot><tr><td colSpan={6} className="text-end p-3 text-cream/60">{t("a_receivables")}</td><td className="text-end p-3 text-lg text-[var(--color-gold-2)]">{money(open.reduce((a, o) => a + due(o), 0))}</td></tr></tfoot>
        </table></div>
      )}

      {tab === "vat" && (
        <div className="card overflow-auto scroll-thin"><table className="tbl">
          <thead><tr><th /><th className="text-end">{t("a_outputVat")}</th><th className="text-end">{t("a_inputVat")}</th><th className="text-end">{t("a_vatPayable")}</th></tr></thead>
          <tbody>{[...mm].reverse().map(x => <tr key={x.m}><td>{ml(x.m)}</td><td className="text-end">{money(x.vatOut)}</td><td className="text-end text-cream/60">{money(x.vatIn)}</td><td className="text-end text-[var(--color-gold-2)]">{money(x.vatPayable)}</td></tr>)}</tbody>
          <tfoot><tr><td className="p-3">{t("a_total")}</td><td className="text-end p-3">{money(mm.reduce((a, x) => a + x.vatOut, 0))}</td><td className="text-end p-3">{money(mm.reduce((a, x) => a + x.vatIn, 0))}</td><td className="text-end p-3 text-lg text-[var(--color-gold-2)]">{money(mm.reduce((a, x) => a + x.vatPayable, 0))}</td></tr></tfoot>
        </table></div>
      )}

      {tab === "inventory" && (
        <>
          <div className="grid grid-cols-3 gap-4 mb-4"><Stat label={t("a_units")} value={inv.units} /><Stat label={t("a_invValue")} value={money(inv.cost)} accent /><Stat label={t("a_retailValue")} value={money(inv.retail)} /></div>
          <div className="card overflow-auto scroll-thin"><table className="tbl">
            <thead><tr><th>{t("a_sku")}</th><th>{t("a_name")}</th><th className="text-end">{t("a_stock")}</th><th className="text-end">{t("a_cost")}</th><th className="text-end">{t("a_invValue")}</th><th className="text-end">{t("a_retailValue")}</th></tr></thead>
            <tbody>{products.map(p => <tr key={p.id}><td className="text-xs text-cream/50">{p.sku}</td><td>{p.name.en || p.name.de}</td><td className={`text-end ${p.stock <= (p.lowStock ?? 10) ? "text-amber-300" : ""}`}>{p.stock}</td><td className="text-end">{money(p.cost)}</td><td className="text-end">{money(Math.max(0, p.stock) * p.cost)}</td><td className="text-end text-cream/60">{money(Math.max(0, p.stock) * p.price)}</td></tr>)}</tbody>
          </table></div>
        </>
      )}
      {add && <EntryForm onClose={() => setAdd(false)} />}
    </AdminPage>
  );
}
