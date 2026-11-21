import { useParams } from "react-router-dom";
import { Spinner } from "../components/ui";
import { Monogram } from "../components/Logo";
import { useI18n, type Key } from "../lib/i18n";
import { useData, useDoc } from "../lib/data";
import type { Order } from "../lib/types";

/** فاتورة قابلة للطباعة (Rechnung) */
export default function Invoice() {
  const { id } = useParams(); const { t, money, date } = useI18n(); const { settings: s } = useData();
  const { row: o, loading } = useDoc<Order>("orders", id);
  if (loading) return <Spinner />;
  if (!o) return null;
  const net = o.total - o.vat;
  return (
    <div className="bg-[#f6f1e6] text-[#1d1d1d] min-h-screen py-10 print:py-0">
      <div className="no-print max-w-[210mm] mx-auto mb-4 flex justify-end gap-2 px-4"><button onClick={() => history.back()} className="btn btn-sm border-[#1d1d1d]/30">{t("back")}</button><button onClick={() => print()} className="btn btn-gold btn-sm">{t("invoice")} · Print / PDF</button></div>
      <div className="max-w-[210mm] mx-auto bg-white p-10 md:p-14 shadow-xl print:shadow-none text-sm">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3"><Monogram s={56} /><div><div className="wordmark text-xl text-[#8f6f33]">VELMORA</div><div className="text-xs text-[#666] italic font-serif">{t("signature")}</div></div></div>
          <div className="text-end text-xs text-[#555] leading-5">{s.storeName}<br />{s.address}<br />{s.email}<br /><span dir="ltr">{s.phone}</span></div>
        </div>
        <div className="grid grid-cols-2 gap-8 mt-12">
          <div><div className="text-[10px] uppercase tracking-widest text-[#999] mb-1">{t("shipTo")}</div><div className="leading-5">{o.ship.company && <b>{o.ship.company}<br /></b>}{o.ship.name}<br />{o.ship.address}<br />{o.ship.zip} {o.ship.city}<br />{o.ship.country}{o.ship.vatId && <><br />{t("vatId")}: {o.ship.vatId}</>}</div></div>
          <div className="text-end"><div className="font-display text-2xl tracking-widest text-[#8f6f33]">{t("invoice").toUpperCase()}</div>
            <div className="mt-2 leading-6">{t("orderNo")}: <b>{o.no}</b><br />{t("date")}: {date(o.createdAt)}<br />{t("payment")}: {t(`pay_${o.payment.method}` as Key)}</div></div>
        </div>
        <table className="w-full mt-10 text-sm">
          <thead><tr className="border-b-2 border-[#8f6f33] text-[10px] uppercase tracking-widest text-[#777]"><th className="text-start py-2">{t("sku")}</th><th className="text-start">{t("items")}</th><th className="text-end">{t("qty")}</th><th className="text-end">€</th><th className="text-end">{t("total")}</th></tr></thead>
          <tbody>{o.items.map(i => <tr key={i.pid} className="border-b border-[#eee]"><td className="py-2 text-[#777]">{i.sku}</td><td>{i.name}</td><td className="text-end">{i.qty}</td><td className="text-end">{money(i.price)}</td><td className="text-end">{money(i.price * i.qty)}</td></tr>)}</tbody>
        </table>
        <div className="mt-6 ms-auto w-64 space-y-1">
          <div className="flex justify-between"><span>{t("subtotal")}</span><span>{money(o.subtotal)}</span></div>
          <div className="flex justify-between"><span>{t("shipping")}</span><span>{money(o.shipping)}</span></div>
          <div className="flex justify-between text-[#666]"><span>Netto</span><span>{money(net)}</span></div>
          <div className="flex justify-between text-[#666]"><span>{t("vat")} {o.vatRate}%</span><span>{money(o.vat)}</span></div>
          <div className="flex justify-between font-bold text-base border-t-2 border-[#8f6f33] pt-2"><span>{t("total")}</span><span>{money(o.total)}</span></div>
          {o.payment.paid > 0 && <div className="flex justify-between text-[#2e7d32]"><span>{t("a_paid")}</span><span>{money(o.payment.paid)}</span></div>}
        </div>
        <div className="mt-14 pt-5 border-t border-[#eee] text-[11px] text-[#777] grid grid-cols-2 gap-4">
          <div>{s.bank.holder} · {s.bank.bank}<br />IBAN {s.bank.iban} · BIC {s.bank.bic}</div>
          <div className="text-end font-script text-2xl text-[#8f6f33]" dir="ltr">For a more elegant You</div>
        </div>
      </div>
    </div>
  );
}
