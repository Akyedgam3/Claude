import { isPartner, type Product, type Profile, type Role, type Settings } from "./types";

/** سعر القطعة حسب فئة المستخدم (شامل الضريبة) */
export function unitPrice(p: Product, role: Role, profile?: Profile | null) {
  if (!isPartner(role)) return p.price;
  const base = p.tiers?.[role]?.price ?? p.price;
  const extra = profile?.extraDiscount ? base * (profile.extraDiscount / 100) : 0;
  return +(base - extra).toFixed(2);
}
export const minQty = (p: Product, role: Role) => (isPartner(role) ? p.tiers?.[role]?.minQty ?? 1 : 1);

export function totals(lines: { price: number; qty: number }[], role: Role, s: Settings) {
  const subtotal = +lines.reduce((a, l) => a + l.price * l.qty, 0).toFixed(2);
  const shipping = isPartner(role) || subtotal === 0 || subtotal >= s.freeShippingOver ? 0 : s.shippingFlat;
  const total = +(subtotal + shipping).toFixed(2);
  const vat = +(total - total / (1 + s.vatRate / 100)).toFixed(2);
  return { subtotal, shipping, total, vat, discount: 0 };
}
export const net = (gross: number, rate = 19) => gross / (1 + rate / 100);
