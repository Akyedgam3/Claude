import type { Entry, Order, OrderItem, Product, Profile, Role } from "./types";
import { DEFAULT_SETTINGS } from "./types";

const t = (price: number) => ({
  agent: { price: Math.round(price * 0.7), minQty: 6 },
  wholesale: { price: Math.round(price * 0.58), minQty: 24 },
  distributor: { price: Math.round(price * 0.48), minQty: 96 },
});

export const SEED_PRODUCTS: Product[] = [
  {
    id: "azure-oasis", sku: "VM-AZ-100", sizeMl: 100, price: 89, cost: 17, tiers: t(89), stock: 240, lowStock: 30, liquid: "#1fb7c1", box: "green",
    image: "img/azure-card.jpg", gallery: ["img/bottle.jpg", "img/campaign-sunset.jpg", "img/duo.jpg", "img/campaign-palace.jpg"], featured: true, order: 1, family: "aquatic", gender: "unisex",
    name: { de: "Azure Oasis", en: "Azure Oasis", ar: "أزور أواسيس" },
    tagline: { de: "Meeresbrise trifft goldenes Licht", en: "Sea breeze meets golden light", ar: "نسيم البحر يلتقي بالضوء الذهبي", fr: "La brise marine rencontre la lumière dorée", tr: "Deniz meltemi altın ışıkla buluşuyor", es: "La brisa marina se encuentra con la luz dorada", it: "La brezza marina incontra la luce dorata", ru: "Морской бриз встречает золотой свет" },
    desc: {
      de: "Unser Signaturduft. Frisch wie der Sonnenuntergang an einer tropischen Küste, getragen von Jasmin, Frangipani und einem warmen Bett aus Ambra und weißem Moschus.",
      en: "Our signature scent. Fresh as a sunset on a tropical coast, carried by jasmine, frangipani and a warm bed of amber and white musk.",
      ar: "عطرنا المميّز. منعش كغروب الشمس على شاطئ استوائي، يحمله الياسمين والفرانجيباني على قاعدة دافئة من العنبر والمسك الأبيض.",
    },
    notes: { top: { de: "Bergamotte, Meersalz, Minze", en: "Bergamot, sea salt, mint", ar: "برغموت، ملح البحر، نعناع" }, heart: { de: "Jasmin, Frangipani, Neroli", en: "Jasmine, frangipani, neroli", ar: "ياسمين، فرانجيباني، نيرولي" }, base: { de: "Weißer Moschus, Ambra, Zeder", en: "White musk, ambergris, cedar", ar: "مسك أبيض، عنبر، أرز" } },
  },
  {
    id: "golden-dune", sku: "VM-GD-100", sizeMl: 100, price: 119, cost: 24, tiers: t(119), stock: 120, lowStock: 20, liquid: "#d49a3a", box: "green", featured: true, order: 2, family: "oriental", gender: "unisex",
    name: { de: "Golden Dune", en: "Golden Dune", ar: "غولدن دون" },
    tagline: { de: "Safran, Oud und warmer Wüstenwind", en: "Saffron, oud and a warm desert wind", ar: "زعفران وعود ورياح صحراء دافئة" },
    desc: { de: "Ein orientalisches Meisterwerk: leuchtender Safran öffnet den Weg zu Rose und Oud, verschmolzen mit Vanille und Sandelholz.", en: "An oriental masterpiece: radiant saffron opens the way to rose and oud, melting into vanilla and sandalwood.", ar: "تحفة شرقية: زعفران مشرق يفتح الطريق للورد والعود، ويذوب في الفانيلا وخشب الصندل." },
    notes: { top: { de: "Safran, rosa Pfeffer", en: "Saffron, pink pepper", ar: "زعفران، فلفل وردي" }, heart: { de: "Damaszener Rose, Oud", en: "Damask rose, oud", ar: "ورد دمشقي، عود" }, base: { de: "Ambra, Vanille, Sandelholz", en: "Amber, vanilla, sandalwood", ar: "عنبر، فانيلا، صندل" } },
  },
  {
    id: "jasmine-palace", sku: "VM-JP-50", sizeMl: 50, price: 79, cost: 15, tiers: t(79), stock: 180, lowStock: 25, liquid: "#efb9bf", box: "cream", featured: true, order: 3, family: "floral", gender: "women",
    name: { de: "Jasmine Palace", en: "Jasmine Palace", ar: "جاسمين بالاس" },
    tagline: { de: "Ein Garten aus Licht und Jasmin", en: "A garden of light and jasmine", ar: "حديقة من الضوء والياسمين" },
    desc: { de: "Zart und strahlend. Saftige Birne und Mandarine, ein Herz aus Jasmin Sambac und Tuberose, umhüllt von sanftem Moschus.", en: "Tender and radiant. Juicy pear and mandarin, a heart of jasmine sambac and tuberose, wrapped in soft musk.", ar: "رقيق ومشرق. إجاص وماندرين، قلب من ياسمين السمبك والمسك الرومي، ملفوف بمسك ناعم." },
    notes: { top: { de: "Birne, Mandarine", en: "Pear, mandarin", ar: "إجاص، ماندرين" }, heart: { de: "Jasmin Sambac, Tuberose", en: "Jasmine sambac, tuberose", ar: "ياسمين سمبك، مسك الروم" }, base: { de: "Moschus, Vanille", en: "Musk, vanilla", ar: "مسك، فانيلا" } },
  },
  {
    id: "emerald-night", sku: "VM-EN-100", sizeMl: 100, price: 99, cost: 19, tiers: t(99), stock: 150, lowStock: 25, liquid: "#2b8a63", box: "green", order: 4, family: "woody", gender: "men",
    name: { de: "Emerald Night", en: "Emerald Night", ar: "إميرالد نايت" },
    tagline: { de: "Die Eleganz einer smaragdgrünen Nacht", en: "The elegance of an emerald night", ar: "أناقة ليلة زمردية" },
    desc: { de: "Kardamom und Limette treffen auf Vetiver und Lavendel – getragen von Patschuli und weichem Leder.", en: "Cardamom and lime meet vetiver and lavender, carried by patchouli and soft leather.", ar: "الهيل والليمون يلتقيان بنجيل الهند والخزامى، على قاعدة من الباتشولي والجلد الناعم." },
    notes: { top: { de: "Kardamom, Limette", en: "Cardamom, lime", ar: "هيل، ليمون" }, heart: { de: "Vetiver, Lavendel", en: "Vetiver, lavender", ar: "نجيل الهند، خزامى" }, base: { de: "Patschuli, Leder", en: "Patchouli, leather", ar: "باتشولي، جلد" } },
  },
  {
    id: "ivory-silk", sku: "VM-IS-50", sizeMl: 50, price: 85, cost: 16, tiers: t(85), stock: 90, lowStock: 20, liquid: "#efe2c4", box: "cream", order: 5, family: "powdery", gender: "women",
    name: { de: "Ivory Silk", en: "Ivory Silk", ar: "آيفوري سيلك" },
    tagline: { de: "Pudrig, weich, unvergesslich", en: "Powdery, soft, unforgettable", ar: "بودري، ناعم، لا يُنسى" },
    desc: { de: "Iris und Magnolie auf einer Wolke aus Kaschmirholz – wie Seide auf der Haut.", en: "Iris and magnolia on a cloud of cashmere wood — like silk on skin.", ar: "سوسن وماغنوليا على غيمة من خشب الكشمير — كالحرير على البشرة." },
    notes: { top: { de: "Bergamotte, Iris", en: "Bergamot, iris", ar: "برغموت، سوسن" }, heart: { de: "Magnolie, Orris", en: "Magnolia, orris", ar: "ماغنوليا، جذر السوسن" }, base: { de: "Kaschmirholz, Moschus", en: "Cashmere wood, musk", ar: "خشب الكشمير، مسك" } },
  },
  {
    id: "oud-royal", sku: "VM-OR-100", sizeMl: 100, price: 149, cost: 32, tiers: t(149), stock: 60, lowStock: 15, liquid: "#7a3f1c", box: "green", order: 6, family: "oud", gender: "unisex",
    name: { de: "Oud Royal", en: "Oud Royal", ar: "عود رويال" },
    tagline: { de: "Das Herz des Orients, intensiv", en: "The heart of the Orient, intense", ar: "قلب الشرق، بتركيز عالٍ" },
    desc: { de: "Reines Oud, geräucherter Weihrauch und dunkle Ambra. Ein Extrait für besondere Momente.", en: "Pure oud, smoked frankincense and dark amber. An extrait for special moments.", ar: "عود خالص، بخور مدخّن وعنبر داكن. إكسترية للحظات الاستثنائية." },
    notes: { top: { de: "Weihrauch, Zimt", en: "Frankincense, cinnamon", ar: "بخور، قرفة" }, heart: { de: "Oud, Rose", en: "Oud, rose", ar: "عود، ورد" }, base: { de: "Dunkle Ambra, Leder", en: "Dark amber, leather", ar: "عنبر داكن، جلد" } },
  },
];

export const DEMO_PASS = "velmora2026";
const ACCOUNTS: { uid: string; email: string; name: string; role: Role; company?: string; city?: string; creditLimit?: number }[] = [
  { uid: "u-admin", email: "admin@velmora.de", name: "Velmora Admin", role: "admin" },
  { uid: "u-acc", email: "buchhaltung@velmora.de", name: "Buchhaltung", role: "accountant" },
  { uid: "u-agent", email: "agent@velmora.de", name: "Karim Haddad", role: "agent", company: "Haddad Parfum", city: "Berlin", creditLimit: 2000 },
  { uid: "u-whole", email: "wholesale@velmora.de", name: "Lena Becker", role: "wholesale", company: "Becker Beauty GmbH", city: "Hamburg", creditLimit: 8000 },
  { uid: "u-dist", email: "distributor@velmora.de", name: "Omar Al-Sayed", role: "distributor", company: "Gulf Scents Trading", city: "Dubai", creditLimit: 25000 },
  { uid: "u-cust", email: "kunde@velmora.de", name: "Sophie Wagner", role: "customer", city: "München" },
];

// مولّد أرقام شبه عشوائي ثابت لبيانات عرض متناسقة
function rng(seed: number) { return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646; }

export function demoSeed() {
  const r = rng(42); const now = Date.now(); const DAY = 864e5;
  const users: Profile[] = ACCOUNTS.map(a => ({ id: a.uid, email: a.email, name: a.name, role: a.role, company: a.company, city: a.city, address: a.city ? "Königsallee 12" : undefined, zip: a.city ? (a.city === "Dubai" ? "00000" : "10115") : undefined, phone: "+49 170 1234567", country: a.city === "Dubai" ? "AE" : "DE", creditLimit: a.creditLimit, active: true, provider: "password", createdAt: now - 200 * DAY }));
  const extra = ["Anna Schulz", "Jonas Klein", "Mia Hoffmann", "Leon Fischer", "Yasmin Saleh", "Elif Yılmaz", "Lucas Martin", "Nour Khalil"];
  extra.forEach((n, i) => users.push({ id: "c" + i, name: n, email: n.toLowerCase().replace(/[^a-z]+/g, ".") + "@mail.test", role: "customer", city: ["Köln", "Frankfurt", "Stuttgart", "Düsseldorf", "Berlin", "Essen", "Bremen", "Leipzig"][i], country: "DE", active: true, provider: i % 3 === 0 ? "google" : i % 3 === 1 ? "facebook" : "password", createdAt: now - (180 - i * 15) * DAY }));

  const orders: Order[] = []; const ledger: Entry[] = [];
  const P = SEED_PRODUCTS; let no = 1001;
  for (let i = 0; i < 150; i++) {
    const age = Math.floor(r() * 175); const at = now - age * DAY - Math.floor(r() * DAY);
    const roll = r(); const u = roll < .62 ? users[6 + Math.floor(r() * 9)] ?? users[5] : roll < .8 ? users[2] : roll < .93 ? users[3] : users[4];
    const tier = u.role; const items: OrderItem[] = [];
    const n = 1 + Math.floor(r() * (tier === "customer" ? 2 : 3));
    for (let k = 0; k < n; k++) {
      const p = P[Math.floor(r() * P.length)]; if (items.find(x => x.pid === p.id)) continue;
      const tierInfo = tier === "agent" || tier === "wholesale" || tier === "distributor" ? p.tiers[tier] : null;
      const qty = tierInfo ? tierInfo.minQty * (1 + Math.floor(r() * 2)) : 1 + Math.floor(r() * 2);
      items.push({ pid: p.id, sku: p.sku, name: p.name.en!, qty, price: tierInfo ? tierInfo.price : p.price, cost: p.cost });
    }
    const subtotal = items.reduce((s, x) => s + x.qty * x.price, 0);
    const shipping = tier === "customer" && subtotal < 79 ? 4.9 : 0; const total = +(subtotal + shipping).toFixed(2);
    const vat = +(total - total / 1.19).toFixed(2);
    const status = age < 3 ? "new" : age < 7 ? "processing" : age < 12 ? "shipped" : r() < .06 ? "cancelled" : "delivered";
    const method = tier === "customer" ? (["bank", "paypal", "cod"] as const)[Math.floor(r() * 3)] : "credit";
    let paid = status === "cancelled" ? 0 : tier === "customer" ? (status === "new" && method !== "paypal" ? 0 : total) : age > 40 ? total : age > 15 ? Math.round(total * .5) : 0;
    if (method === "cod" && status !== "delivered") paid = 0;
    const id = "o" + no;
    orders.push({ id, no: "VM-" + no, uid: u.id, tier, items, ship: { name: u.name, email: u.email, phone: "+49 170 0000000", company: u.company, address: "Musterstraße " + (i + 1), zip: "10115", city: u.city || "Berlin", country: u.country || "DE" },
      subtotal, discount: 0, shipping, vat, total, vatRate: 19, payment: { method, status: paid >= total ? "paid" : paid > 0 ? "partial" : "unpaid", paid },
      status, stockApplied: status !== "new" && status !== "cancelled", history: [{ at, status: "new" }], createdAt: at });
    if (paid > 0) ledger.push({ id: "l" + no, type: "income", category: tier === "customer" ? "sales" : "partner_payment", amount: paid, vat: +(paid - paid / 1.19).toFixed(2), date: at + DAY * 2, orderId: id, partnerUid: tier === "customer" ? undefined : u.id, method, note: "VM-" + no, createdAt: at });
    no++;
  }
  const exp: [string, number, number][] = [["rent", 950, 0], ["marketing", 700, 19], ["packaging", 420, 19], ["shipping", 380, 19], ["salaries", 2400, 0], ["production", 1900, 19]];
  for (let m = 0; m < 6; m++) exp.forEach(([c, a, v], j) => {
    const amt = Math.round(a * (.85 + r() * .3)); const date = now - (m * 30 + j * 3 + 2) * DAY;
    ledger.push({ id: `e${m}${j}`, type: "expense", category: c, amount: amt, vat: v ? +(amt - amt / 1.19).toFixed(2) : 0, date, note: "", method: "bank", createdAt: date });
  });
  const inquiries = [
    { id: "q1", name: "Ahmad Nasser", email: "ahmad@shop.test", phone: "+49 151 000", company: "Nasser Kosmetik", city: "Hannover", country: "DE", tier: "agent", message: "Wir möchten Velmora in unserem Geschäft anbieten.", status: "open", createdAt: now - 2 * DAY },
    { id: "q2", name: "Claire Dubois", email: "claire@parfums.test", company: "Maison Dubois", city: "Lyon", country: "FR", tier: "wholesale", message: "Intéressée par une distribution en France.", status: "open", createdAt: now - 6 * DAY },
  ];
  return {
    collections: { products: P, users, orders, ledger, inquiries, settings: [{ ...DEFAULT_SETTINGS, id: "main", nextInvoice: no }] } as unknown as Record<string, { id: string }[]>,
    accounts: ACCOUNTS.map(a => ({ uid: a.uid, email: a.email, pass: DEMO_PASS })),
  };
}
