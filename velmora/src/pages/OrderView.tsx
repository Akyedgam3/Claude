import { Link, useParams, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Layout";
import { Spinner } from "../components/ui";
import Icon from "../components/Icon";
import { StatusChip } from "./Account";
import { useI18n, type Key } from "../lib/i18n";
import { useData, useDoc } from "../lib/data";
import { due } from "../lib/orders";
import { ORDER_FLOW, type Order } from "../lib/types";

export default function OrderView() {
  const { id } = useParams(); const [sp] = useSearchParams(); const { t, money, date } = useI18n(); const { settings } = useData();
  const { row: o, loading } = useDoc<Order>("orders", id);
  if (loading) return <Spinner />;
  if (!o) return <Page><div className="text-center py-24">{t("notFound")}</div></Page>;
  const idx = ORDER_FLOW.indexOf(o.status);
  return (
    <Page className="max-w-4xl">
      {sp.get("new") && (
        <motion.div initial={{ opacity: 0, scale: .96 }} animate={{ opacity: 1, scale: 1 }} className="card frame p-8 text-center mb-10">
          <div className="w-14 h-14 rounded-full border border-[var(--color-gold)] grid place-items-center mx-auto text-[var(--color-gold-2)]"><Icon n="check" s={28} /></div>
          <h1 className="font-display text-3xl tracking-[.1em] mt-5">{t("thanks")}</h1>
          <p className="text-cream/60 mt-2">{t("orderNo")} <b className="text-cream">{o.no}</b></p>
        </motion.div>
      )}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><div className="eyebrow">{t("orderDetails")}</div><h2 className="font-display text-2xl tracking-[.1em] mt-2">{o.no}</h2><div className="text-sm text-cream/50 mt-1">{date(o.createdAt, true)}</div></div>
        <div className="flex gap-2"><StatusChip s={o.status} /><StatusChip s={o.payment.status} /><Link to={`/invoice/${o.id}`} className="btn btn-line btn-sm"><Icon n="print" s={16} />{t("invoice")}</Link></div>
      </div>
      {o.status !== "cancelled" && (
        <div className="grid grid-cols-4 gap-2 mt-10">
          {ORDER_FLOW.map((s, i) => <div key={s} className="text-center"><div className={`h-1 ${i <= idx ? "bg-[var(--color-gold)]" : "bg-cream/10"}`} /><div className={`text-[11px] mt-2 ${i <= idx ? "text-[var(--color-gold-2)]" : "text-cream/40"}`}>{t(`st_${s}` as Key)}</div></div>)}
        </div>
      )}
      {o.tracking && <div className="panel p-4 mt-6 text-sm">{t("tracking")}: <b>{o.tracking}</b></div>}
      {o.payment.method === "bank" && due(o) > 0 && (
        <div className="panel p-5 mt-6 text-sm space-y-1"><div className="eyebrow mb-2">{t("pay_bank")}</div><div>{t("bankInfo")}</div><div>{settings.bank.holder} · {settings.bank.bank}</div><div dir="ltr" className="rtl:text-end">IBAN {settings.bank.iban} · BIC {settings.bank.bic}</div><div>{t("reference")}: <b>{o.no}</b> · {t("amount")}: <b>{money(due(o))}</b></div></div>
      )}
      <div className="card mt-8 overflow-auto scroll-thin">
        <table className="tbl"><thead><tr><th>{t("sku")}</th><th>{t("items")}</th><th className="text-end">{t("qty")}</th><th className="text-end">€</th><th className="text-end">{t("total")}</th></tr></thead>
          <tbody>{o.items.map(i => <tr key={i.pid}><td className="text-cream/50">{i.sku}</td><td>{i.name}</td><td className="text-end">{i.qty}</td><td className="text-end">{money(i.price)}</td><td className="text-end">{money(i.qty * i.price)}</td></tr>)}</tbody></table>
        <div className="p-5 space-y-1 text-sm max-w-xs ms-auto">
          <div className="flex justify-between"><span>{t("subtotal")}</span><span>{money(o.subtotal)}</span></div>
          <div className="flex justify-between"><span>{t("shipping")}</span><span>{o.shipping ? money(o.shipping) : t("free")}</span></div>
          <div className="flex justify-between text-cream/50 text-xs"><span>{t("vat")} {o.vatRate}%</span><span>{money(o.vat)}</span></div>
          <div className="flex justify-between text-lg"><span>{t("total")}</span><span className="text-[var(--color-gold-2)]">{money(o.total)}</span></div>
        </div>
      </div>
      <div className="grid sm:grid-cols-2 gap-6 mt-6 text-sm">
        <div className="panel p-5"><div className="eyebrow mb-3">{t("shipTo")}</div>{o.ship.name}<br />{o.ship.company && <>{o.ship.company}<br /></>}{o.ship.address}<br />{o.ship.zip} {o.ship.city}, {o.ship.country}<br />{o.ship.email} · {o.ship.phone}</div>
        <div className="panel p-5"><div className="eyebrow mb-3">{t("payment")}</div>{t(`pay_${o.payment.method}` as Key)}<br />{t("a_paid")}: {money(o.payment.paid)}<br />{t("a_due")}: {money(due(o))}</div>
      </div>
      <Link to="/account" className="btn btn-line mt-10">{t("back")}</Link>
    </Page>
  );
}
