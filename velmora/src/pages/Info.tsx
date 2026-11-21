import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Page } from "../components/Layout";
import { Field, SectionTitle } from "../components/ui";
import Icon from "../components/Icon";
import { Pillars } from "./Home";
import { useI18n, type Key } from "../lib/i18n";
import { useData } from "../lib/data";
import { useAuth } from "../lib/auth";
import { backend } from "../lib/backend";
import { asset } from "../lib/util";
import { PARTNER_ROLES, type PartnerRole } from "../lib/types";

function InquiryForm({ partner }: { partner?: boolean }) {
  const { t } = useI18n(); const { user } = useAuth();
  const [f, setF] = useState({ name: "", email: "", phone: "", company: "", city: "", country: "", tier: "agent" as PartnerRole, message: "" });
  const [done, setDone] = useState(false); const [busy, setBusy] = useState(false); const [err, setErr] = useState("");
  const send = async (e: React.FormEvent) => {
    e.preventDefault(); if (!f.name || !f.email || !f.message) return setErr(t("required"));
    setBusy(true); setErr("");
    try { await (await backend()).add("inquiries", { ...f, tier: partner ? f.tier : null, kind: partner ? "partner" : "contact", status: "open", createdAt: Date.now(), uid: user?.uid || null }); setDone(true); }
    catch { setErr(t("errorGeneric")); } finally { setBusy(false); }
  };
  if (done) return <div className="card frame p-10 text-center"><Icon n="check" s={36} className="mx-auto text-[var(--color-gold-2)]" /><p className="font-serif text-2xl mt-4">{t("sent")}</p></div>;
  const inp = (k: keyof typeof f, l: Key, type = "text") => <Field label={t(l)}><input type={type} className="field" value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })} /></Field>;
  return (
    <form onSubmit={send} className="card p-6 md:p-8 grid sm:grid-cols-2 gap-4">
      {inp("name", "name")}{inp("email", "email", "email")}{inp("phone", "phone")}
      {partner ? <>{inp("company", "company")}{inp("city", "city")}{inp("country", "country")}
        <Field label={t("a_tier")}><select className="field" value={f.tier} onChange={e => setF({ ...f, tier: e.target.value as PartnerRole })}>{PARTNER_ROLES.map(r => <option key={r} value={r}>{t(`tier_${r}`)}</option>)}</select></Field></> : inp("city", "city")}
      <Field label={t("message")} className="sm:col-span-2"><textarea className="field min-h-32" value={f.message} onChange={e => setF({ ...f, message: e.target.value })} /></Field>
      {err && <div className="text-red-300 text-sm sm:col-span-2">{err}</div>}
      <div className="sm:col-span-2"><button disabled={busy} className="btn btn-gold">{busy ? t("loading") : t("send")}</button></div>
    </form>
  );
}

export function Wholesale() {
  const { t } = useI18n();
  return (
    <>
      <section className="relative h-[60vh] min-h-[420px] grid place-items-center text-center overflow-hidden">
        <img src={asset("img/collection.jpg")} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#06191a]/75" />
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="relative px-4"><div className="eyebrow">{t("wholesale")}</div><h1 className="font-display text-4xl md:text-6xl tracking-[.08em] mt-5">{t("wholesaleTitle")}</h1><p className="font-serif italic text-xl text-cream/75 mt-5 max-w-2xl mx-auto">{t("wholesaleText")}</p></motion.div>
      </section>
      <Page>
        <div className="grid md:grid-cols-3 gap-6">
          {PARTNER_ROLES.map((r, i) => (
            <div key={r} className="card frame p-8"><div className="font-display text-5xl gold-text">0{i + 1}</div><div className="font-display text-xl tracking-[.2em] mt-4">{t(`tier_${r}`)}</div><p className="text-cream/60 mt-3 text-sm">{t(`tierD_${r}`)}</p></div>
          ))}
        </div>
        <div className="grid lg:grid-cols-[1fr_1.3fr] gap-10 mt-20 items-start">
          <div><SectionTitle center={false} eyebrow={t("becomePartner")} title={t("wholesaleTitle")} sub={t("partnerNote")} /><Link to="/login" className="btn btn-line mt-4">{t("partnerLogin")}</Link></div>
          <InquiryForm partner />
        </div>
      </Page>
    </>
  );
}

export function Contact() {
  const { t } = useI18n(); const { settings: s } = useData();
  return (
    <Page>
      <SectionTitle eyebrow="VELMORA" title={t("contact")} sub={t("signature")} />
      <div className="grid lg:grid-cols-[1fr_1.4fr] gap-10 mt-14">
        <div className="space-y-4">
          {[["mail", s.email], ["wa", s.whatsapp || s.phone], ["home", s.address]].map(([i, v]) => v && <div key={i} className="panel p-5 flex items-center gap-4"><Icon n={i} className="text-[var(--color-gold-2)]" /><span dir={i === "wa" ? "ltr" : undefined}>{v}</span></div>)}
          <img src={asset("img/campaign-sunset.jpg")} alt="" className="w-full aspect-video object-cover frame" />
        </div>
        <InquiryForm />
      </div>
    </Page>
  );
}

export function Story() {
  const { t } = useI18n();
  const blocks: [string, Key, Key][] = [["img/campaign-sunset.jpg", "c1k", "storyText"], ["img/bottle.jpg", "c2t", "c2d"], ["img/collection-2.jpg", "c5t", "unboxText"], ["img/campaign-palace.jpg", "c4t", "c4d"]];
  return (
    <>
      <section className="relative h-[70vh] min-h-[480px] grid place-items-center text-center overflow-hidden">
        <img src={asset("img/campaign-marble.jpg")} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-[#06191a]/70" />
        <div className="relative px-4"><div className="eyebrow">{t("story")}</div><h1 className="font-display text-4xl md:text-6xl tracking-[.08em] mt-5">{t("storyTitle")}</h1><p className="font-serif italic text-2xl text-[var(--color-gold-2)] mt-6">“{t("storyQuote")}”</p></div>
      </section>
      {blocks.map(([img, h, p], i) => (
        <section key={img} className="grid lg:grid-cols-2">
          <img src={asset(img)} alt="" className={`w-full h-[50vh] lg:h-[80vh] object-cover ${i % 2 ? "lg:order-2" : ""}`} loading="lazy" />
          <div className="flex items-center px-6 md:px-16 py-16 bg-[#082019]">
            <motion.div initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-lg">
              <div className="font-display text-6xl gold-text">0{i + 1}</div>
              <h2 className="font-display text-3xl md:text-4xl tracking-[.06em] mt-4">{t(h)}</h2>
              <div className="gold-rule w-24 my-6" />
              <p className="text-cream/70 leading-relaxed text-lg">{t(p)}</p>
            </motion.div>
          </div>
        </section>
      ))}
      <Pillars />
      <div className="text-center py-20"><Link to="/shop" className="btn btn-gold">{t("discover")}</Link></div>
    </>
  );
}

export function Legal() {
  const { page = "imprint" } = useParams(); const { t } = useI18n(); const { settings: s } = useData();
  const txt = s.legal[page as keyof typeof s.legal];
  const title = page === "privacy" ? t("privacy") : page === "terms" ? t("terms") : t("imprint");
  return (
    <Page className="max-w-3xl">
      <h1 className="font-display text-3xl tracking-[.1em]">{title}</h1>
      <div className="gold-rule w-24 my-6" style={{ marginInlineStart: 0 }} />
      <div className="whitespace-pre-wrap text-cream/75 leading-relaxed">{txt || (page === "imprint" ? `${s.storeName}\n${s.address}\n${s.email}\n${s.phone}` : "—")}</div>
    </Page>
  );
}

export function NotFound() {
  const { t } = useI18n();
  return <Page><div className="text-center py-28"><div className="font-display text-7xl gold-text">404</div><p className="mt-4 text-cream/60">{t("notFound")}</p><Link to="/" className="btn btn-line mt-8">{t("home")}</Link></div></Page>;
}
