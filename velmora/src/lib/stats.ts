import { net } from "./pricing";
import { due } from "./orders";
import type { Entry, Order, Product } from "./types";

export const monthKey = (ms: number) => { const d = new Date(ms); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; };
export function lastMonths(n: number) { const out: string[] = []; const d = new Date(); d.setDate(1); for (let i = n - 1; i >= 0; i--) { const x = new Date(d.getFullYear(), d.getMonth() - i, 1); out.push(monthKey(x.getTime())); } return out; }

/** ملخص مالي لفترة: صافي المبيعات، تكلفة البضاعة، المصاريف، الضريبة */
export function summarize(orders: Order[], ledger: Entry[], from: number, to = Date.now()) {
  const os = orders.filter(o => o.status !== "cancelled" && o.createdAt >= from && o.createdAt <= to);
  const es = ledger.filter(e => e.date >= from && e.date <= to);
  const gross = os.reduce((s, o) => s + o.total, 0);
  const vatOut = os.reduce((s, o) => s + (o.vat || 0), 0);
  const netSales = gross - vatOut;
  const cogs = os.reduce((s, o) => s + o.items.reduce((a, i) => a + i.cost * i.qty, 0), 0);
  const exp = es.filter(e => e.type === "expense");
  const expGross = exp.reduce((s, e) => s + e.amount, 0);
  const vatIn = exp.reduce((s, e) => s + (e.vat || 0), 0);
  const expNet = expGross - vatIn;
  const otherIncome = es.filter(e => e.type === "income" && e.category === "other_income").reduce((s, e) => s + e.amount - (e.vat || 0), 0);
  const cashIn = es.filter(e => e.type === "income").reduce((s, e) => s + e.amount, 0);
  const grossProfit = netSales - cogs;
  return { count: os.length, gross, netSales, vatOut, cogs, grossProfit, expGross, expNet, vatIn, vatPayable: vatOut - vatIn, net: grossProfit - expNet + otherIncome, cashIn, cashOut: expGross, avg: os.length ? gross / os.length : 0, margin: netSales ? (grossProfit / netSales) * 100 : 0, otherIncome };
}
export function monthly(orders: Order[], ledger: Entry[], months: string[]) {
  return months.map(m => {
    const [y, mo] = m.split("-").map(Number); const from = new Date(y, mo - 1, 1).getTime(), to = new Date(y, mo, 1).getTime() - 1;
    return { m, ...summarize(orders, ledger, from, to) };
  });
}
export function topProducts(orders: Order[], from: number) {
  const map = new Map<string, { name: string; qty: number; revenue: number }>();
  orders.filter(o => o.status !== "cancelled" && o.createdAt >= from).forEach(o => o.items.forEach(i => { const x = map.get(i.pid) || { name: i.name, qty: 0, revenue: 0 }; x.qty += i.qty; x.revenue += net(i.qty * i.price, o.vatRate); map.set(i.pid, x); }));
  return [...map.entries()].map(([id, v]) => ({ id, ...v })).sort((a, b) => b.revenue - a.revenue);
}
export const receivables = (orders: Order[]) => orders.reduce((s, o) => s + Math.max(0, due(o)), 0);
export const inventory = (ps: Product[]) => ps.reduce((a, p) => ({ units: a.units + Math.max(0, p.stock), cost: a.cost + Math.max(0, p.stock) * p.cost, retail: a.retail + Math.max(0, p.stock) * p.price }), { units: 0, cost: 0, retail: 0 });
