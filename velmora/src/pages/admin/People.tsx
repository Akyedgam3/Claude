import { useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AdminPage, Stat } from "./AdminLayout";
import { Field, Modal, useToast } from "../../components/ui";
import Icon from "../../components/Icon";
import { Statement } from "../Account";
import { useI18n, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { useCol, useData } from "../../lib/data";
import { backend } from "../../lib/backend";
import { authError } from "../../lib/auth";
import { due, partnerPayment } from "../../lib/orders";
import { downloadCsv } from "../../lib/util";
import { PARTNER_ROLES, STAFF_ROLES, isPartner, type Inquiry, type Order, type PartnerRole, type Profile, type Role } from "../../lib/types";

const loginUrl = () => { const root = location.href.split("#")[0].replace(/\/admin.*$/, "/"); return import.meta.env.VITE_HASH ? root + "#/login" : root.replace(/\/$/, "") + "/login"; };
const genPass = () => "Vm-" + Math.random().toString(36).slice(2, 7) + Math.floor(Math.random() * 90 + 10);

function useOrderStats() {
  const { rows: orders } = useCol<Order>("orders", {});
  return useMemo(() => {
    const m = new Map<string, { n: number; spent: number; due: number }>();
    orders.forEach(o => { if (o.status === "cancelled") return; const x = m.get(o.uid) || { n: 0, spent: 0, due: 0 }; x.n++; x.spent += o.total; x.due += due(o); m.set(o.uid, x); });
    return { orders, m };
  }, [orders]);
}

export function Customers() {
  const { t, money, date } = useI18n(); const { role } = useAuth(); const toast = useToast();
  const { rows } = useCol<Profile>("users", {}); const { m } = useOrderStats(); const [q, setQ] = useState("");
  const list = rows.filter(u => u.role === "customer" && (!q || `${u.name} ${u.email} ${u.city}`.toLowerCase().includes(q.toLowerCase()))).sort((a, b) => b.createdAt - a.createdAt);
  const setRole = async (u: Profile, r: Role) => { await (await backend()).update("users", u.id, { role: r }); toast(t("saved")); };
  return (
    <AdminPage title={t("a_customers")} actions={<button className="btn btn-line btn-sm" onClick={() => downloadCsv("velmora-customers.csv", [["Name", "Email", "City", "Provider", "Joined", "Orders", "Spent"], ...list.map(u => [u.name, u.email, u.city || "", u.provider || "", new Date(u.createdAt).toISOString().slice(0, 10), m.get(u.id)?.n || 0, (m.get(u.id)?.spent || 0).toFixed(2)])])}><Icon n="download" s={16} />{t("a_exportCsv")}</button>}>
      <input className="field !py-2 max-w-72 mb-4" placeholder={t("a_search")} value={q} onChange={e => setQ(e.target.value)} />
      <div className="card overflow-auto scroll-thin"><table className="tbl">
        <thead><tr><th>{t("a_name")}</th><th>{t("email")}</th><th>{t("city")}</th><th>{t("a_provider")}</th><th>{t("a_joined")}</th><th className="text-end">{t("a_ordersCount")}</th><th className="text-end">{t("a_ordersTotal")}</th>{role === "admin" && <th>{t("a_role")}</th>}</tr></thead>
        <tbody>{list.map(u => <tr key={u.id}><td>{u.name || "—"}</td><td className="text-cream/70">{u.email}</td><td>{u.city}</td><td className="text-xs capitalize">{u.provider}</td><td className="text-xs text-cream/50">{date(u.createdAt)}</td><td className="text-end">{m.get(u.id)?.n || 0}</td><td className="text-end">{money(m.get(u.id)?.spent || 0)}</td>
          {role === "admin" && <td><select className="field !py-1 !text-xs" value={u.role} onChange={e => setRole(u, e.target.value as Role)}>{(["customer", ...PARTNER_ROLES] as Role[]).map(r => <option key={r} value={r}>{t(`role_${r}` as Key)}</option>)}</select></td>}</tr>)}</tbody>
      </table>{!list.length && <div className="p-10 text-center text-cream/50">{t("a_noData")}</div>}</div>
    </AdminPage>
  );
}

function PartnerForm({ p, onClose, prefill }: { p?: Profile; onClose(): void; prefill?: Partial<Profile> }) {
  const { t } = useI18n(); const { user } = useAuth(); const toast = useToast();
  const [f, setF] = useState<Partial<Profile>>(p || { role: "agent", active: true, creditLimit: 2000, extraDiscount: 0, country: "DE", ...prefill });
  const [pass, setPass] = useState(genPass()); const [busy, setBusy] = useState(false); const [err, setErr] = useState(""); const [done, setDone] = useState<string | null>(null);
  const inp = (k: keyof Profile, l: Key, type = "text") => <Field label={t(l)}><input type={type} className="field" value={(f[k] as string | number) ?? ""} onChange={e => setF({ ...f, [k]: type === "number" ? +e.target.value : e.target.value })} disabled={!!p && k === "email"} /></Field>;
  const save = async () => {
    setErr(""); if (!f.name || !f.email) return setErr(t("required")); setBusy(true);
    try {
      const b = await backend();
      const data = { name: f.name, role: f.role, company: f.company || "", phone: f.phone || "", vatId: f.vatId || "", address: f.address || "", zip: f.zip || "", city: f.city || "", country: f.country || "", creditLimit: +(f.creditLimit || 0), extraDiscount: +(f.extraDiscount || 0), active: f.active !== false, notes: f.notes || "" };
      if (p) { await b.update("users", p.id, data); toast(t("saved")); onClose(); }
      else { await b.createAccount(f.email!.trim().toLowerCase(), pass, { ...data, role: f.role as Role, provider: "password", createdAt: Date.now(), createdBy: user?.uid }); setDone(`${f.email}\n${pass}`); }
    } catch (e) { setErr(t(authError(e)) + " " + ((e as Error).message || "")); } finally { setBusy(false); }
  };
  if (done) return (
    <Modal open onClose={onClose} title={t("a_newPartner")}>
      <p className="text-sm text-cream/70">{t("a_partnerCreated")}</p>
      <pre className="panel p-4 mt-4 text-[var(--color-gold-2)] select-all whitespace-pre-wrap" dir="ltr">{`${loginUrl()}\n${done}`}</pre>
      <button className="btn btn-gold btn-sm mt-4" onClick={() => { navigator.clipboard?.writeText(done); }}>Copy</button>
    </Modal>
  );
  return (
    <Modal open onClose={onClose} title={p ? p.name : t("a_newPartner")} wide>
      <div className="grid md:grid-cols-3 gap-4">
        <Field label={t("a_tier")}><select className="field" value={f.role} onChange={e => setF({ ...f, role: e.target.value as Role })}>{PARTNER_ROLES.map(r => <option key={r} value={r}>{t(`role_${r}`)}</option>)}</select></Field>
        {inp("name", "name")}{inp("email", "email", "email")}
        {!p && <Field label={t("a_tempPass")}><div className="flex gap-2"><input className="field" value={pass} onChange={e => setPass(e.target.value)} dir="ltr" /><button className="btn btn-line btn-sm" onClick={() => setPass(genPass())}>↻</button></div></Field>}
        {inp("company", "a_company")}{inp("phone", "phone")}{inp("vatId", "vatId")}{inp("address", "address")}{inp("zip", "zip")}{inp("city", "city")}{inp("country", "country")}
        {inp("creditLimit", "a_credit", "number")}{inp("extraDiscount", "a_extraDisc", "number")}
        <label className="flex items-center gap-2 mt-6"><input type="checkbox" checked={f.active !== false} onChange={e => setF({ ...f, active: e.target.checked })} />{t("a_enabled")}</label>
        <Field label={t("a_note")} className="md:col-span-3"><textarea className="field" value={f.notes || ""} onChange={e => setF({ ...f, notes: e.target.value })} /></Field>
      </div>
      {err && <div className="text-red-300 text-sm mt-3">{err}</div>}
      <div className="flex justify-end gap-2 mt-6"><button onClick={onClose} className="btn btn-line btn-sm">{t("a_cancel")}</button><button disabled={busy} onClick={save} className="btn btn-gold btn-sm">{p ? t("a_save") : t("a_createPartner")}</button></div>
    </Modal>
  );
}

function PartnerStatement({ p, orders, onClose }: { p: Profile; orders: Order[]; onClose(): void }) {
  const { t, money } = useI18n(); const { user, role } = useAuth(); const { settings } = useData(); const toast = useToast();
  const [amt, setAmt] = useState(""); const [method, setMethod] = useState("bank"); const [busy, setBusy] = useState(false);
  const bal = orders.filter(o => o.uid === p.id).reduce((s, o) => s + due(o), 0);
  const pay = async () => { setBusy(true); try { await partnerPayment(p.id, orders, +amt, method, user?.email || "", settings.vatRate); setAmt(""); toast(t("saved")); } finally { setBusy(false); } };
  return (
    <Modal open onClose={onClose} title={`${t("a_statement")} · ${p.company || p.name}`} wide>
      <div className="grid sm:grid-cols-3 gap-3 mb-5"><Stat label={t("a_balance")} value={money(bal)} accent /><Stat label={t("a_credit")} value={money(p.creditLimit || 0)} /><Stat label={t("available")} value={money(Math.max(0, (p.creditLimit || 0) - bal))} /></div>
      {role !== "staff" && (
        <div className="panel p-4 flex flex-wrap gap-2 items-end mb-5">
          <Field label={t("a_recordPayment")} className="flex-1 min-w-40"><input type="number" step=".01" className="field" value={amt} onChange={e => setAmt(e.target.value)} placeholder={bal.toFixed(2)} /></Field>
          <select className="field !w-36 h-[46px]" value={method} onChange={e => setMethod(e.target.value)}>{["bank", "cash", "paypal", "card"].map(m => <option key={m}>{m}</option>)}</select>
          <button disabled={busy || !(+amt > 0)} onClick={pay} className="btn btn-gold btn-sm h-[46px]">{t("a_recordPayment")}</button>
        </div>
      )}
      <Statement uid={p.id} />
    </Modal>
  );
}

export function Partners() {
  const { t, money } = useI18n(); const { role } = useAuth(); const [sp, setSp] = useSearchParams();
  const { rows } = useCol<Profile>("users", {}); const { m, orders } = useOrderStats();
  const [form, setForm] = useState<Profile | "new" | null>(sp.get("new") ? "new" : null); const [stmt, setStmt] = useState<Profile | null>(null); const [tier, setTier] = useState("all");
  const { rows: inq } = useCol<Inquiry>("inquiries", {});
  const pre = inq.find(i => i.id === sp.get("from"));
  const list = rows.filter(u => isPartner(u.role) && (tier === "all" || u.role === tier));
  const canEdit = role === "admin" || role === "manager";
  const tot = (r: PartnerRole) => rows.filter(u => u.role === r).length;
  return (
    <AdminPage title={t("a_partners")} actions={canEdit && <button onClick={() => setForm("new")} className="btn btn-gold btn-sm"><Icon n="plus" s={16} />{t("a_newPartner")}</button>}>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
        {PARTNER_ROLES.map(r => <Stat key={r} label={t(`role_${r}`)} value={tot(r)} />)}
        <Stat label={t("a_receivables")} value={money(list.reduce((s, u) => s + (m.get(u.id)?.due || 0), 0))} accent />
      </div>
      <div className="flex gap-2 mb-4">{["all", ...PARTNER_ROLES].map(r => <button key={r} onClick={() => setTier(r)} className={`btn btn-sm ${tier === r ? "btn-gold" : "btn-line"}`}>{r === "all" ? t("a_all") : t(`role_${r}` as Key)}</button>)}</div>
      <div className="card overflow-auto scroll-thin"><table className="tbl">
        <thead><tr><th>{t("a_company")}</th><th>{t("a_tier")}</th><th>{t("email")}</th><th>{t("city")}</th><th className="text-end">{t("a_ordersTotal")}</th><th className="text-end">{t("a_balance")}</th><th className="text-end">{t("a_credit")}</th><th>{t("a_status")}</th><th /></tr></thead>
        <tbody>{list.map(u => { const s = m.get(u.id); const over = (s?.due || 0) > (u.creditLimit || Infinity); return (
          <tr key={u.id}>
            <td><div>{u.company || u.name}</div><div className="text-xs text-cream/40">{u.name}</div></td>
            <td><span className="chip text-[var(--color-gold-2)]">{t(`role_${u.role}` as Key)}</span></td>
            <td className="text-cream/70 text-xs">{u.email}</td><td>{u.city}{u.country ? `, ${u.country}` : ""}</td>
            <td className="text-end">{money(s?.spent || 0)}</td><td className={`text-end ${over ? "text-red-300" : s?.due ? "text-amber-200" : ""}`}>{money(s?.due || 0)}</td><td className="text-end text-cream/60">{money(u.creditLimit || 0)}</td>
            <td>{u.active === false ? <span className="chip text-red-300">{t("a_disabled")}</span> : <span className="chip text-emerald-300">{t("a_enabled")}</span>}</td>
            <td className="text-end whitespace-nowrap"><button title={t("a_statement")} onClick={() => setStmt(u)} className="p-1.5 hover:text-[var(--color-gold-2)]"><Icon n="book" s={16} /></button>{canEdit && <button onClick={() => setForm(u)} className="p-1.5 hover:text-[var(--color-gold-2)]"><Icon n="edit" s={16} /></button>}</td>
          </tr>); })}</tbody>
      </table>{!list.length && <div className="p-10 text-center text-cream/50">{t("a_noData")}</div>}</div>
      {form && <PartnerForm p={form === "new" ? undefined : form} prefill={pre ? { name: pre.name, email: pre.email, phone: pre.phone, company: pre.company, city: pre.city, country: pre.country, role: pre.tier || "agent" } : undefined} onClose={() => { setForm(null); setSp({}); }} />}
      {stmt && <PartnerStatement p={stmt} orders={orders} onClose={() => setStmt(null)} />}
    </AdminPage>
  );
}

export function Team() {
  const { t, date } = useI18n(); const { user } = useAuth(); const toast = useToast();
  const { rows } = useCol<Profile>("users", {}); const [q, setQ] = useState("");
  const staff = rows.filter(u => (STAFF_ROLES as readonly string[]).includes(u.role));
  const found = q.length > 2 ? rows.filter(u => !staff.includes(u) && `${u.name} ${u.email}`.toLowerCase().includes(q.toLowerCase())).slice(0, 8) : [];
  const setRole = async (u: Profile, r: Role) => { if (u.id === user?.uid && r !== "admin" && !confirm("!")) return; await (await backend()).update("users", u.id, { role: r }); toast(t("saved")); };
  const sel = (u: Profile) => <select className="field !py-1 !text-xs !w-auto" value={u.role} onChange={e => setRole(u, e.target.value as Role)}>{(["customer", ...PARTNER_ROLES, ...STAFF_ROLES] as Role[]).map(r => <option key={r} value={r}>{t(`role_${r}` as Key)}</option>)}</select>;
  return (
    <AdminPage title={t("a_team")}>
      <p className="text-sm text-cream/60 mb-5 max-w-3xl">{t("a_teamInfo")}</p>
      <div className="card overflow-auto scroll-thin mb-6"><table className="tbl"><thead><tr><th>{t("a_name")}</th><th>{t("email")}</th><th>{t("a_joined")}</th><th>{t("a_role")}</th></tr></thead>
        <tbody>{staff.map(u => <tr key={u.id}><td>{u.name}</td><td className="text-cream/70">{u.email}</td><td className="text-xs text-cream/50">{date(u.createdAt)}</td><td>{sel(u)}</td></tr>)}</tbody></table></div>
      <input className="field max-w-md" placeholder={`${t("a_search")} (${t("email")})`} value={q} onChange={e => setQ(e.target.value)} />
      {!!found.length && <div className="card mt-3 max-w-2xl"><table className="tbl"><tbody>{found.map(u => <tr key={u.id}><td>{u.name}</td><td className="text-cream/70">{u.email}</td><td>{sel(u)}</td></tr>)}</tbody></table></div>}
    </AdminPage>
  );
}

export function Inquiries() {
  const { t, date } = useI18n(); const { rows } = useCol<Inquiry & { kind?: string }>("inquiries", { order: "createdAt" }); const { role } = useAuth();
  const nav = useNavigate();
  const done = async (i: Inquiry) => (await backend()).update("inquiries", i.id, { status: i.status === "done" ? "open" : "done" });
  return (
    <AdminPage title={t("a_inquiries")}>
      <div className="space-y-3">
        {rows.map(i => (
          <div key={i.id} className={`card p-5 ${i.status === "done" ? "opacity-50" : ""}`}>
            <div className="flex flex-wrap justify-between gap-3">
              <div><div className="font-medium">{i.name} {i.company && <span className="text-cream/50">· {i.company}</span>}</div><div className="text-xs text-cream/50 mt-1">{i.email} · <span dir="ltr">{i.phone}</span> · {i.city} {i.country} · {date(i.createdAt, true)}</div></div>
              <div className="flex gap-2 items-start">
                {i.tier && <span className="chip text-[var(--color-gold-2)]">{t(`role_${i.tier}` as Key)}</span>}
                {i.tier && (role === "admin" || role === "manager") && <button onClick={() => nav(`/admin/partners?new=1&from=${i.id}`)} className="btn btn-gold btn-sm">{t("a_createPartner")}</button>}
                <button onClick={() => done(i)} className="btn btn-line btn-sm">{i.status === "done" ? t("a_open") : t("a_markDone")}</button>
              </div>
            </div>
            <p className="text-sm text-cream/75 mt-3 whitespace-pre-wrap">{i.message}</p>
          </div>
        ))}
        {!rows.length && <div className="card p-10 text-center text-cream/50">{t("a_noData")}</div>}
      </div>
    </AdminPage>
  );
}
