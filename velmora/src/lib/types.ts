export const LANGS = ["de", "en", "ar", "fr", "tr", "es", "it", "ru"] as const;
export type Lang = (typeof LANGS)[number];
export type ML = Partial<Record<Lang, string>>;

/** customer = زبون عادي · agent = وكيل · wholesale = جملة · distributor = جملة الجملة */
export const PARTNER_ROLES = ["agent", "wholesale", "distributor"] as const;
export type PartnerRole = (typeof PARTNER_ROLES)[number];
export const STAFF_ROLES = ["admin", "manager", "accountant", "staff"] as const;
export type StaffRole = (typeof STAFF_ROLES)[number];
export type Role = "customer" | PartnerRole | StaffRole;
export const isPartner = (r?: Role): r is PartnerRole => !!r && (PARTNER_ROLES as readonly string[]).includes(r);
export const isStaff = (r?: Role): r is StaffRole => !!r && (STAFF_ROLES as readonly string[]).includes(r);

export interface Profile {
  id: string; name: string; email: string; role: Role; phone?: string; company?: string; vatId?: string;
  address?: string; zip?: string; city?: string; country?: string;
  creditLimit?: number; extraDiscount?: number; active?: boolean; provider?: string; notes?: string;
  createdAt: number; createdBy?: string;
}

export interface Product {
  id: string; sku: string; name: ML; tagline?: ML; desc?: ML;
  notes?: { top?: ML; heart?: ML; base?: ML };
  family?: string; gender?: "women" | "men" | "unisex"; sizeMl: number;
  price: number; cost: number;
  tiers: Record<PartnerRole, { price: number; minQty: number }>;
  stock: number; lowStock?: number; liquid: string; box: "green" | "cream";
  image?: string; gallery?: string[]; featured?: boolean; active?: boolean; order?: number; createdAt?: number;
}

export type OrderStatus = "new" | "processing" | "shipped" | "delivered" | "cancelled";
export const ORDER_FLOW: OrderStatus[] = ["new", "processing", "shipped", "delivered"];
export type PayMethod = "bank" | "cod" | "paypal" | "card" | "credit";
export type PayStatus = "unpaid" | "partial" | "paid" | "refunded";

export interface OrderItem { pid: string; sku: string; name: string; qty: number; price: number; cost: number }
export interface Address { name: string; email: string; phone: string; company?: string; address: string; zip: string; city: string; country: string; vatId?: string }
export interface Order {
  id: string; no: string; uid: string; tier: Role; items: OrderItem[]; ship: Address; note?: string;
  subtotal: number; discount: number; shipping: number; vat: number; total: number; vatRate: number;
  payment: { method: PayMethod; status: PayStatus; paid: number }; status: OrderStatus; stockApplied?: boolean;
  history: { at: number; status: string; by?: string; note?: string }[]; tracking?: string;
  createdAt: number; lang?: Lang;
}

export type LedgerType = "income" | "expense";
export interface Entry {
  id: string; type: LedgerType; category: string; amount: number; vat?: number; date: number; note?: string;
  method?: string; orderId?: string; partnerUid?: string; createdBy?: string; createdAt: number;
}

export interface Inquiry { id: string; name: string; email: string; phone?: string; company?: string; city?: string; country?: string; tier?: PartnerRole; message: string; status: "open" | "done"; createdAt: number; uid?: string }

export interface Settings {
  storeName: string; currency: string; vatRate: number; shippingFlat: number; freeShippingOver: number;
  methods: PayMethod[]; bank: { holder: string; iban: string; bic: string; bank: string };
  phone: string; email: string; whatsapp: string; instagram: string; facebook: string; tiktok: string;
  address: string; announcement: ML; legal: { imprint: string; privacy: string; terms: string };
  invoicePrefix: string; nextInvoice: number;
}

export const DEFAULT_SETTINGS: Settings = {
  storeName: "VELMORA", currency: "EUR", vatRate: 19, shippingFlat: 4.9, freeShippingOver: 79,
  methods: ["bank", "paypal", "cod", "credit"],
  bank: { holder: "VELMORA", iban: "DE00 0000 0000 0000 0000 00", bic: "XXXXDEXX", bank: "—" },
  phone: "+49 000 000000", email: "info@velmora.de", whatsapp: "", instagram: "", facebook: "", tiktok: "",
  address: "Deutschland",
  announcement: { de: "Kostenloser Versand ab 79 € · Geschenkverpackung inklusive", en: "Free shipping from €79 · Gift packaging included", ar: "شحن مجاني فوق 79 € · تغليف هدية مجاني" },
  legal: { imprint: "", privacy: "", terms: "" },
  invoicePrefix: "VM-", nextInvoice: 1001,
};
