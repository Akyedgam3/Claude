import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { AdminPage } from "./AdminLayout";
import { Field, Modal, useToast } from "../../components/ui";
import Icon from "../../components/Icon";
import { StatusChip } from "../Account";
import { useI18n, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { useCol, useData } from "../../lib/data";
import { backend } from "../../lib/backend";
import { due, recordPayment, setStatus } from "../../lib/orders";
import { downloadCsv } from "../../lib/util";
import type { Order, OrderStatus } from "../../lib/types";

const STATUSES: OrderStatus[] = ["new", "processing", "shipped", "delivered", "cancelled"];

export function OrderModal({ o, onClose }: { o: Order | null; onClose(): void }) {
  const { t, money, date } = useI18n(); const { all: products, settings } = useData(); const { user, role } = useAuth(); const toast = useToast();
  const [amt, setAmt] = useState(""); const [method, setMethod] = useState("bank"); const [track, setTrack] = useState(""); const [busy, setBusy] = useState(false);
  const fin = ["admin", "manager", "accountant"].includes(role);
  if (!o) return <Modal open={false} onClose={onClose}>{null}</Modal>;
  const by = user?.email || "";
  const go = async (f: () => Promise<void>) => { setBusy(true); try { await f(); toast(t("saved")); } catch (e) { alert(String(e)); } finally { setBusy(false); } };
  return (
    <Modal open={!!o} onClose={onClose} title={o.no} wide>
      <div className="grid md:grid-cols-2 gap-6">
        <div className="space-y-4 text-sm">
          <div className="flex gap-2 flex-wrap"><StatusChip s={o.status} /><StatusChip s={o.payment.status} /><span className="chip text-cream/60">{t(`role_${o.tier}` as Key)}</span></div>
          <div className="panel p-4"><div className="label">{t("a_customer")}</div>{o.ship.name}{o.ship.company && ` · ${o.ship.company}`}<br />{o.ship.address}, {o.ship.zip} {o.ship.city}, {o.ship.country}<br />{o.ship.email} · <span dir="ltr">{o.ship.phone}</span>{o.ship.vatId && <><br />{t("vatId")}: {o.ship.vatId}</>}</div>
          {o.note && <div className="panel p-4"><div className="label">{t("note")}</div>{o.note}</div>}
          <table className="tbl"><tbody>{o.items.map(i => <tr key={i.pid}><td>{i.name}<div className="text-xs text-cream/40">{i.sku}</div></td><td className="text-end">{i.qty} × {money(i.price)}</td><td className="text-end">{money(i.qty * i.price)}</td></tr>)}</tbody></table>
          <div className="space-y-1 max-w-xs ms-auto">
            <div className="flex justify-between"><span>{t("shipping")}</span><span>{money(o.shipping)}</span></div>
            <div className="flex justify-between text-cream/50"><span>{t("vat")}</span><span>{money(o.vat)}</span></div>
            <div className="flex justify-between text-lg"><span>{t("total")}</span><span className="text-[var(--color-gold-2)]">{money(o.total)}</span></div>
            <div className="flex justify-between text-emerald-300"><span>{t("a_paid")}</span><span>{money(o.payment.paid)}</span></div>
            <div className="flex justify-between text-red-300"><span>{t("a_due")}</span><span>{money(due(o))}</span></div>
          </div>
        </div>
        <div className="space-y-5">
          <div><div className="label">{t("a_changeStatus")}</div>
            <div className="flex flex-wrap gap-2">{STATUSES.map(s => <button key={s} disabled={busy || s === o.status} onClick={() => go(() => setStatus(o, s, products, by))} className={`btn btn-sm ${s === o.status ? "btn-gold" : "btn-line"}`}>{t(`st_${s}` as Key)}</button>)}</div>
            <p className="text-xs text-cream/40 mt-2">{t("a_stockNote")}</p>
          </div>
          <div className="flex gap-2 items-end"><Field label={t("a_trackingNo")} className="flex-1"><input className="field" defaultValue={o.tracking} onChange={e => setTrack(e.target.value)} /></Field><button disabled={busy} onClick={() => go(async () => (await backend()).update("orders", o.id, { tracking: track }))} className="btn btn-line btn-sm h-[46px]">{t("a_save")}</button></div>
          {fin && due(o) > 0 && (
            <div className="panel p-4 space-y-3">
              <div className="label">{t("a_recordPayment")}</div>
              <div className="flex gap-2"><input className="field" type="number" step=".01" placeholder={String(due(o))} value={amt} onChange={e => setAmt(e.target.value)} />
                <select className="field !w-36" value={method} onChange={e => setMethod(e.target.value)}>{["bank", "cash", "paypal", "card", "cod"].map(m => <option key={m}>{m}</option>)}</select></div>
              <div className="flex gap-2">
                <button disabled={busy || !(+amt > 0)} onClick={() => go(async () => { await recordPayment(o, +amt, method, by, settings.vatRate); setAmt(""); })} className="btn btn-line btn-sm">{t("a_recordPayment")}</button>
                <button disabled={busy} onClick={() => go(() => recordPayment(o, due(o), method, by, settings.vatRate))} className="btn btn-gold btn-sm">{t("a_markPaid")}</button>
              </div>
            </div>
          )}
          <div className="flex gap-2 flex-wrap">
            <Link to={`/invoice/${o.id}`} className="btn btn-line btn-sm"><Icon n="print" s={16} />{t("a_print")}</Link>
            {role === "admin" && <button onClick={() => confirm(t("a_confirmDelete")) && go(async () => { await (await backend()).remove("orders", o.id); onClose(); })} className="btn btn-sm text-red-300 border-red-300/40"><Icon n="trash" s={16} />{t("a_delete")}</button>}
          </div>
          <div><div className="label">{t("a_history")}</div><ul className="text-xs text-cream/60 space-y-1">{o.history?.map((h, i) => <li key={i}>{date(h.at, true)} · {t(`st_${h.status}` as Key)}{h.by && ` · ${h.by}`}</li>)}</ul></div>
        </div>
      </div>
    </Modal>
  );
}

export default function AdminOrders() {
  const { t, money, date } = useI18n(); const [sp, setSp] = useSearchParams();
  const { rows } = useCol<Order>("orders", { order: "createdAt" });
  const [st, setSt] = useState("all"); const [tier, setTier] = useState("all"); const [pay, setPay] = useState("all"); const [q, setQ] = useState("");
  const list = useMemo(() => rows.filter(o => (st === "all" || o.status === st) && (tier === "all" || o.tier === tier) && (pay === "all" || o.payment.status === pay) && (!q || `${o.no} ${o.ship?.name} ${o.ship?.email} ${o.ship?.company}`.toLowerCase().includes(q.toLowerCase()))), [rows, st, tier, pay, q]);
  const open = rows.find(o => o.id === sp.get("o")) || null;
  const csv = () => downloadCsv("velmora-orders.csv", [["No", "Date", "Customer", "Company", "Channel", "Status", "Payment", "Method", "Net", "VAT", "Total", "Paid", "Due"], ...list.map(o => [o.no, new Date(o.createdAt).toISOString().slice(0, 10), o.ship.name, o.ship.company || "", o.tier, o.status, o.payment.status, o.payment.method, (o.total - o.vat).toFixed(2), o.vat.toFixed(2), o.total.toFixed(2), o.payment.paid.toFixed(2), due(o).toFixed(2)])]);
  return (
    <AdminPage title={t("a_orders")} actions={<button onClick={csv} className="btn btn-line btn-sm"><Icon n="download" s={16} />{t("a_exportCsv")}</button>}>
      <div className="flex flex-wrap gap-2 mb-4">
        <input className="field !py-2 max-w-60" placeholder={t("a_search")} value={q} onChange={e => setQ(e.target.value)} />
        <select className="field !py-2 !w-auto" value={st} onChange={e => setSt(e.target.value)}><option value="all">{t("a_status")}: {t("a_all")}</option>{STATUSES.map(s => <option key={s} value={s}>{t(`st_${s}` as Key)}</option>)}</select>
        <select className="field !py-2 !w-auto" value={tier} onChange={e => setTier(e.target.value)}><option value="all">{t("a_tier")}: {t("a_all")}</option>{["customer", "agent", "wholesale", "distributor"].map(s => <option key={s} value={s}>{t(`role_${s}` as Key)}</option>)}</select>
        <select className="field !py-2 !w-auto" value={pay} onChange={e => setPay(e.target.value)}><option value="all">{t("payment")}: {t("a_all")}</option>{["unpaid", "partial", "paid"].map(s => <option key={s} value={s}>{t(`ps_${s}` as Key)}</option>)}</select>
      </div>
      <div className="card overflow-auto scroll-thin">
        <table className="tbl">
          <thead><tr><th>{t("orderNo")}</th><th>{t("a_date")}</th><th>{t("a_customer")}</th><th>{t("a_tier")}</th><th>{t("a_status")}</th><th>{t("payment")}</th><th className="text-end">{t("a_total")}</th><th className="text-end">{t("a_due")}</th></tr></thead>
          <tbody>{list.map(o => (
            <tr key={o.id} className="cursor-pointer" onClick={() => setSp({ o: o.id })}>
              <td className="font-medium">{o.no}</td><td className="text-cream/60 text-xs">{date(o.createdAt, true)}</td><td>{o.ship?.name}<div className="text-xs text-cream/40">{o.ship?.company}</div></td>
              <td className="text-xs">{t(`role_${o.tier}` as Key)}</td><td><StatusChip s={o.status} /></td><td><StatusChip s={o.payment.status} /></td>
              <td className="text-end">{money(o.total)}</td><td className={`text-end ${due(o) > 0 ? "text-red-300" : "text-cream/40"}`}>{money(due(o))}</td>
            </tr>))}
          </tbody>
        </table>
        {!list.length && <div className="p-10 text-center text-cream/50">{t("a_noData")}</div>}
      </div>
      <OrderModal o={open} onClose={() => setSp({})} />
    </AdminPage>
  );
}
