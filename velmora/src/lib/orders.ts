// منطق الطلبات والمحاسبة المشترك بين الزبون ولوحة التحكم
import { backend } from "./backend";
import { totals, unitPrice } from "./pricing";
import { isPartner, type Address, type Entry, type Lang, type Order, type OrderStatus, type PayMethod, type Product, type Profile, type Role, type Settings } from "./types";

export function orderNo(prefix = "VM-") {
  const d = new Date(); const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `${prefix}${ymd}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
}

export async function placeOrder(a: { uid: string; role: Role; profile: Profile | null; lines: { pid: string; qty: number }[]; products: Product[]; settings: Settings; ship: Address; method: PayMethod; note: string; lang: Lang }) {
  const items = a.lines.map(l => { const p = a.products.find(x => x.id === l.pid)!; return { pid: p.id, sku: p.sku, name: p.name.en || p.name.de || p.id, qty: l.qty, price: unitPrice(p, a.role, a.profile), cost: p.cost }; });
  const tot = totals(items, a.role, a.settings);
  const now = Date.now();
  const order: Omit<Order, "id"> = {
    no: orderNo(a.settings.invoicePrefix), uid: a.uid, tier: a.role, items, ship: a.ship, note: a.note, ...tot, vatRate: a.settings.vatRate,
    payment: { method: a.method, status: "unpaid", paid: 0 }, status: "new", stockApplied: false,
    history: [{ at: now, status: "new" }], createdAt: now, lang: a.lang,
  };
  const id = await (await backend()).add("orders", order);
  return id;
}

/** تغيير الحالة مع خصم/إرجاع المخزون */
export async function setStatus(o: Order, status: OrderStatus, products: Product[], by: string, extra: Partial<Order> = {}) {
  const b = await backend();
  let stockApplied = !!o.stockApplied;
  const apply = async (sign: 1 | -1) => {
    for (const it of o.items) { const p = products.find(x => x.id === it.pid); if (p) await b.update("products", p.id, { stock: (p.stock || 0) - sign * it.qty }); }
  };
  if (!stockApplied && status !== "new" && status !== "cancelled") { await apply(1); stockApplied = true; }
  if (stockApplied && status === "cancelled") { await apply(-1); stockApplied = false; }
  await b.update("orders", o.id, { ...extra, status, stockApplied, history: [...(o.history || []), { at: Date.now(), status, by }] });
}

/** تسجيل دفعة على طلب = قيد إيراد في الدفتر + تحديث حالة الدفع */
export async function recordPayment(o: Order, amount: number, method: string, by: string, rate = 19) {
  const b = await backend();
  const paid = +Math.min(o.total, (o.payment?.paid || 0) + amount).toFixed(2);
  await b.update("orders", o.id, { payment: { ...o.payment, paid, status: paid >= o.total - .005 ? "paid" : paid > 0 ? "partial" : "unpaid" } });
  const e: Omit<Entry, "id"> = { type: "income", category: isPartner(o.tier) ? "partner_payment" : "sales", amount, vat: +(amount - amount / (1 + rate / 100)).toFixed(2), date: Date.now(), orderId: o.id, method, note: o.no, createdBy: by, createdAt: Date.now() };
  if (isPartner(o.tier)) e.partnerUid = o.uid;
  await b.add("ledger", e);
}

export const due = (o: Order) => o.status === "cancelled" ? 0 : +(o.total - (o.payment?.paid || 0)).toFixed(2);

/** دفعة من شريك: تُوزَّع على أقدم الطلبات المفتوحة أولاً، والزائد يُسجَّل كرصيد دائن */
export async function partnerPayment(uid: string, orders: Order[], amount: number, method: string, by: string, rate = 19) {
  let left = amount;
  const open = orders.filter(o => o.uid === uid && due(o) > 0).sort((a, b) => a.createdAt - b.createdAt);
  for (const o of open) { if (left <= 0) break; const part = Math.min(left, due(o)); await recordPayment(o, part, method, by, rate); left = +(left - part).toFixed(2); }
  if (left > 0) await (await backend()).add("ledger", { type: "income", category: "partner_payment", amount: left, vat: 0, date: Date.now(), partnerUid: uid, method, note: "Advance / credit", createdBy: by, createdAt: Date.now() });
}
