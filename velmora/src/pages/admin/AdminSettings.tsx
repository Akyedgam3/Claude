import { useEffect, useState } from "react";
import { AdminPage } from "./AdminLayout";
import { Field, useToast } from "../../components/ui";
import { LANG_NAMES, useI18n } from "../../lib/i18n";
import { useData } from "../../lib/data";
import { backend, FB_CONFIGURED } from "../../lib/backend";
import { LANGS, type PayMethod, type Settings } from "../../lib/types";

export default function AdminSettings() {
  const { t } = useI18n(); const { settings } = useData(); const toast = useToast();
  const [f, setF] = useState<Settings>(settings);
  useEffect(() => setF(settings), [settings]);
  const save = async () => { await (await backend()).set("settings", "main", f, true); toast(t("saved")); };
  const txt = (k: keyof Settings, l: string, type = "text") => <Field label={l}><input type={type} className="field" value={f[k] as string | number} onChange={e => setF({ ...f, [k]: type === "number" ? +e.target.value : e.target.value })} /></Field>;
  const card = (title: string, body: React.ReactNode) => <section className="card p-6"><div className="eyebrow mb-5">{title}</div><div className="grid md:grid-cols-3 gap-4">{body}</div></section>;
  const methods: PayMethod[] = ["bank", "paypal", "card", "cod", "credit"];
  return (
    <AdminPage title={t("a_settings")} actions={<button onClick={save} className="btn btn-gold btn-sm">{t("a_save")}</button>}>
      <div className="space-y-6 max-w-5xl">
        {!FB_CONFIGURED && <div className="panel p-4 text-sm text-amber-200/80 flex flex-wrap justify-between gap-3 items-center">{t("a_demoInfo")}<button onClick={() => confirm(t("a_resetDemo") + "?") && import("../../lib/be-local").then(m => m.resetDemo())} className="btn btn-line btn-sm">{t("a_resetDemo")}</button></div>}
        {card(t("a_store"), <>{txt("storeName", "Name")}{txt("vatRate", t("a_vatRate"), "number")}{txt("invoicePrefix", t("a_invoicePrefix"))}{txt("shippingFlat", t("a_shipFlat"), "number")}{txt("freeShippingOver", t("a_freeOver"), "number")}</>)}
        {card(t("a_methods"), methods.map(m => <label key={m} className="flex items-center gap-2"><input type="checkbox" checked={f.methods.includes(m)} onChange={e => setF({ ...f, methods: e.target.checked ? [...f.methods, m] : f.methods.filter(x => x !== m) })} />{t(`pay_${m}`)}</label>))}
        {card(t("a_bank"), (["holder", "bank", "iban", "bic"] as const).map(k => <Field key={k} label={k === "holder" ? t("a_holder") : k === "bank" ? t("a_bankName") : k.toUpperCase()}><input className="field" value={f.bank[k]} onChange={e => setF({ ...f, bank: { ...f.bank, [k]: e.target.value } })} /></Field>))}
        {card(t("a_contactInfo"), <>{txt("phone", t("phone"))}{txt("email", t("email"))}{txt("whatsapp", "WhatsApp")}{txt("address", t("address"))}{txt("instagram", "Instagram URL")}{txt("facebook", "Facebook URL")}{txt("tiktok", "TikTok URL")}</>)}
        {card(t("a_announcement"), LANGS.map(l => <Field key={l} label={LANG_NAMES[l]}><input className="field" value={f.announcement?.[l] || ""} onChange={e => setF({ ...f, announcement: { ...f.announcement, [l]: e.target.value } })} /></Field>))}
        <section className="card p-6"><div className="eyebrow mb-5">{t("a_legal")}</div><div className="grid gap-4">
          {(["imprint", "privacy", "terms"] as const).map(k => <Field key={k} label={t(k)}><textarea className="field min-h-32" value={f.legal[k]} onChange={e => setF({ ...f, legal: { ...f.legal, [k]: e.target.value } })} /></Field>)}
        </div></section>
        <button onClick={save} className="btn btn-gold">{t("a_save")}</button>
      </div>
    </AdminPage>
  );
}
