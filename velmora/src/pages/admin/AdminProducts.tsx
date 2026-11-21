import { useState } from "react";
import { AdminPage, Stat } from "./AdminLayout";
import { Field, Modal, useToast } from "../../components/ui";
import Icon from "../../components/Icon";
import { ProductImage } from "../../components/ProductCard";
import { LANG_NAMES, useI18n, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { useData } from "../../lib/data";
import { backend } from "../../lib/backend";
import { inventory } from "../../lib/stats";
import { net } from "../../lib/pricing";
import { LANGS, PARTNER_ROLES, type Lang, type ML, type Product } from "../../lib/types";

const blank = (): Product => ({ id: "", sku: "VM-", name: {}, tagline: {}, desc: {}, notes: { top: {}, heart: {}, base: {} }, sizeMl: 100, price: 99, cost: 20, stock: 0, lowStock: 10, liquid: "#1fb7c1", box: "green", gender: "unisex", family: "", active: true, featured: false, order: 99,
  tiers: { agent: { price: 69, minQty: 6 }, wholesale: { price: 57, minQty: 24 }, distributor: { price: 47, minQty: 96 } } });

function Editor({ p, onClose }: { p: Product; onClose(): void }) {
  const { t } = useI18n(); const toast = useToast(); const { settings } = useData();
  const [f, setF] = useState<Product>(JSON.parse(JSON.stringify(p))); const [lang, setLang] = useState<Lang>("de"); const [busy, setBusy] = useState(false);
  const ml = (k: "name" | "tagline" | "desc", area = false) => (
    <Field label={`${t(k === "name" ? "a_name" : k === "tagline" ? "a_tagline" : "a_desc")} (${lang.toUpperCase()})`}>
      {area ? <textarea className="field min-h-24" value={f[k]?.[lang] || ""} onChange={e => setF({ ...f, [k]: { ...f[k], [lang]: e.target.value } })} />
        : <input className="field" value={f[k]?.[lang] || ""} onChange={e => setF({ ...f, [k]: { ...f[k], [lang]: e.target.value } })} />}
    </Field>
  );
  const note = (k: "top" | "heart" | "base") => <Field label={`${t(k)} (${lang.toUpperCase()})`}><input className="field" value={f.notes?.[k]?.[lang] || ""} onChange={e => setF({ ...f, notes: { ...f.notes, [k]: { ...(f.notes?.[k] as ML), [lang]: e.target.value } } })} /></Field>;
  const num = (k: keyof Product, l: Key, step = "1") => <Field label={t(l)}><input type="number" step={step} className="field" value={f[k] as number} onChange={e => setF({ ...f, [k]: +e.target.value })} /></Field>;
  const save = async () => {
    setBusy(true);
    try {
      const b = await backend(); const id = f.id || (f.name.en || f.name.de || f.sku).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "p" + Date.now();
      await b.set("products", id, { ...f, id, createdAt: f.createdAt || Date.now() });
      toast(t("saved")); onClose();
    } catch (e) { alert(String(e)); } finally { setBusy(false); }
  };
  const margin = (price: number) => { const n = net(price, settings.vatRate); return n ? Math.round(((n - f.cost) / n) * 100) : 0; };
  return (
    <Modal open onClose={onClose} title={f.id ? t("a_edit") : t("a_newProduct")} wide>
      <div className="flex gap-1 flex-wrap mb-4">{LANGS.map(l => <button key={l} onClick={() => setLang(l)} className={`px-3 py-1 text-xs border ${l === lang ? "border-[var(--color-gold-2)] text-[var(--color-gold-2)]" : "border-[var(--color-line)] text-cream/60"}`}>{LANG_NAMES[l]}{f.name[l] ? " ✓" : ""}</button>)}</div>
      <div className="grid md:grid-cols-2 gap-4">
        {ml("name")}{ml("tagline")}
        <div className="md:col-span-2">{ml("desc", true)}</div>
        <div className="md:col-span-2 grid grid-cols-3 gap-3">{note("top")}{note("heart")}{note("base")}</div>
        <Field label={t("a_sku")}><input className="field" value={f.sku} onChange={e => setF({ ...f, sku: e.target.value })} /></Field>
        {num("sizeMl", "a_size")}
        {num("price", "a_price", ".01")}{num("cost", "a_cost", ".01")}
        {num("stock", "a_stock")}{num("lowStock", "a_lowStock")}
        <Field label={t("a_gender")}><select className="field" value={f.gender} onChange={e => setF({ ...f, gender: e.target.value as Product["gender"] })}>{["women", "men", "unisex"].map(g => <option key={g} value={g}>{t(g as Key)}</option>)}</select></Field>
        <Field label={t("a_family")}><input className="field" value={f.family || ""} onChange={e => setF({ ...f, family: e.target.value })} /></Field>
        <Field label={t("a_liquid")}><div className="flex gap-2"><input type="color" className="h-[46px] w-16 bg-transparent border border-[var(--color-line)]" value={f.liquid} onChange={e => setF({ ...f, liquid: e.target.value })} /><input className="field" value={f.liquid} onChange={e => setF({ ...f, liquid: e.target.value })} /></div></Field>
        <Field label={t("a_box")}><select className="field" value={f.box} onChange={e => setF({ ...f, box: e.target.value as "green" | "cream" })}><option value="green">Emerald</option><option value="cream">Ivory</option></select></Field>
        <Field label={t("a_image")} className="md:col-span-2"><input className="field" placeholder="img/bottle.jpg · https://…" value={f.image || ""} onChange={e => setF({ ...f, image: e.target.value })} /></Field>
        <Field label="Gallery (comma separated)" className="md:col-span-2"><input className="field" value={(f.gallery || []).join(", ")} onChange={e => setF({ ...f, gallery: e.target.value.split(",").map(s => s.trim()).filter(Boolean) })} /></Field>
        <div className="md:col-span-2 panel p-4">
          <div className="label">{t("a_tierPrices")}</div>
          <div className="grid sm:grid-cols-3 gap-3">
            {PARTNER_ROLES.map(r => (
              <div key={r} className="space-y-2">
                <div className="text-sm text-[var(--color-gold-2)]">{t(`role_${r}`)} <span className="text-xs text-cream/40">· {t("a_margin")} {margin(f.tiers[r].price)}%</span></div>
                <div className="flex gap-2">
                  <input type="number" step=".01" className="field" value={f.tiers[r].price} onChange={e => setF({ ...f, tiers: { ...f.tiers, [r]: { ...f.tiers[r], price: +e.target.value } } })} title="€" />
                  <input type="number" className="field !w-24" value={f.tiers[r].minQty} onChange={e => setF({ ...f, tiers: { ...f.tiers, [r]: { ...f.tiers[r], minQty: +e.target.value } } })} title={t("a_minQty")} />
                </div>
              </div>
            ))}
          </div>
          <div className="text-xs text-cream/40 mt-2">{t("retail")}: {t("a_margin")} {margin(f.price)}%</div>
        </div>
        <label className="flex items-center gap-2"><input type="checkbox" checked={f.active !== false} onChange={e => setF({ ...f, active: e.target.checked })} />{t("a_active")}</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={!!f.featured} onChange={e => setF({ ...f, featured: e.target.checked })} />{t("a_featured")}</label>
        {num("order", "sortBy")}
      </div>
      <div className="flex justify-end gap-2 mt-6"><button onClick={onClose} className="btn btn-line btn-sm">{t("a_cancel")}</button><button disabled={busy} onClick={save} className="btn btn-gold btn-sm">{t("a_save")}</button></div>
    </Modal>
  );
}

export default function AdminProducts() {
  const { t, pick, money } = useI18n(); const { all } = useData(); const { role } = useAuth();
  const [edit, setEdit] = useState<Product | null>(null);
  const inv = inventory(all); const fin = role !== "staff";
  const del = async (p: Product) => { if (confirm(t("a_confirmDelete"))) await (await backend()).remove("products", p.id); };
  return (
    <AdminPage title={t("a_products")} actions={<button onClick={() => setEdit(blank())} className="btn btn-gold btn-sm"><Icon n="plus" s={16} />{t("a_newProduct")}</button>}>
      {fin && <div className="grid grid-cols-3 gap-4 mb-4"><Stat label={t("a_units")} value={inv.units} /><Stat label={t("a_invValue")} value={money(inv.cost)} accent /><Stat label={t("a_retailValue")} value={money(inv.retail)} /></div>}
      <div className="card overflow-auto scroll-thin">
        <table className="tbl">
          <thead><tr><th /><th>{t("a_name")}</th><th>{t("a_sku")}</th><th className="text-end">{t("a_price")}</th>{fin && <th className="text-end">{t("a_cost")}</th>}<th className="text-end">{t("role_agent")}</th><th className="text-end">{t("role_wholesale")}</th><th className="text-end">{t("role_distributor")}</th><th className="text-end">{t("a_stock")}</th><th /></tr></thead>
          <tbody>{all.map(p => (
            <tr key={p.id} className={p.active === false ? "opacity-50" : ""}>
              <td><div className="w-12 h-14 overflow-hidden"><ProductImage p={p} /></div></td>
              <td><div className="font-display tracking-wider">{pick(p.name)}</div><div className="text-xs text-cream/40">{p.sizeMl} ml {p.featured && "· ★"}</div></td>
              <td className="text-cream/60 text-xs">{p.sku}</td><td className="text-end">{money(p.price)}</td>{fin && <td className="text-end text-cream/60">{money(p.cost)}</td>}
              {PARTNER_ROLES.map(r => <td key={r} className="text-end text-xs">{money(p.tiers?.[r]?.price)}<div className="text-cream/40">≥{p.tiers?.[r]?.minQty}</div></td>)}
              <td className={`text-end ${p.stock <= (p.lowStock ?? 10) ? "text-amber-300" : ""}`}>{p.stock}</td>
              <td className="text-end whitespace-nowrap"><button onClick={() => setEdit(p)} className="p-1.5 hover:text-[var(--color-gold-2)]"><Icon n="edit" s={16} /></button>{role === "admin" && <button onClick={() => del(p)} className="p-1.5 hover:text-red-300"><Icon n="trash" s={16} /></button>}</td>
            </tr>))}
          </tbody>
        </table>
      </div>
      {edit && <Editor p={edit} onClose={() => setEdit(null)} />}
    </AdminPage>
  );
}
