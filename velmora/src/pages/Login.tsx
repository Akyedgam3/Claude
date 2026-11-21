import { useEffect, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import { Field } from "../components/ui";
import { Monogram } from "../components/Logo";
import { useI18n } from "../lib/i18n";
import { authError, useAuth } from "../lib/auth";
import { FB_CONFIGURED, type Social } from "../lib/backend";
import { DEMO_PASS } from "../lib/seed";
import { asset } from "../lib/util";

const G = <svg width="18" height="18" viewBox="0 0 48 48"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.3 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" /><path fill="#FF3D00" d="m6.3 14.7 6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" /><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.7-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" /><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" /></svg>;
const F = <svg width="18" height="18" viewBox="0 0 24 24"><path fill="#1877F2" d="M24 12a12 12 0 1 0-13.9 11.9v-8.4H7.1V12h3V9.4c0-3 1.8-4.7 4.5-4.7 1.3 0 2.7.2 2.7.2v3h-1.5c-1.5 0-2 .9-2 1.9V12h3.4l-.5 3.5h-2.9v8.4A12 12 0 0 0 24 12z" /></svg>;
const A = <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.8 1.2 1.8 2.6 3.1 2.5 1.3-.1 1.7-.8 3.2-.8s1.9.8 3.2.8c1.3 0 2.2-1.2 3-2.4.9-1.4 1.3-2.7 1.3-2.8 0 0-2.5-1-2.5-3.9zM13.9 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" /></svg>;

export default function Login() {
  const { t } = useI18n(); const auth = useAuth(); const nav = useNavigate(); const [sp] = useSearchParams();
  const [mode, setMode] = useState<"login" | "register" | "reset">("login");
  const [name, setName] = useState(""); const [email, setEmail] = useState(""); const [pass, setPass] = useState("");
  const [err, setErr] = useState(""); const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false);
  const next = sp.get("next");
  useEffect(() => { if (auth.user && auth.ready) nav(next || (auth.staff ? "/admin" : "/account"), { replace: true }); }, [auth.user, auth.ready, auth.staff, next, nav]);
  const run = async (f: () => Promise<void>) => { setErr(""); setMsg(""); setBusy(true); try { await f(); } catch (e) { console.warn(e); setErr(t(authError(e))); } finally { setBusy(false); } };
  const social = (p: Social) => run(() => auth.social(p));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "reset") return run(async () => { await auth.reset(email); setMsg(t("resetSent")); });
    run(() => mode === "login" ? auth.login(email, pass) : auth.register(name, email, pass));
  };
  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100vh-5rem)]">
      <div className="relative hidden lg:block overflow-hidden">
        <img src={asset("img/campaign-palace.jpg")} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#06191a] via-[#06191a]/30 to-transparent" />
        <div className="absolute bottom-12 inset-x-12"><div className="font-script text-6xl gold-text" dir="ltr">For a more elegant You</div><p className="font-serif italic text-xl text-cream/80 mt-3">{t("signature")}</p></div>
      </div>
      <div className="flex items-center justify-center px-4 py-16 marble">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <div className="text-center"><Monogram s={64} className="mx-auto" /><h1 className="font-display text-3xl tracking-[.12em] mt-5">{mode === "register" ? t("registerTitle") : t("loginTitle")}</h1></div>
          {mode !== "reset" && (
            <div className="space-y-3 mt-10">
              <button onClick={() => social("google")} disabled={busy} className="btn w-full bg-white text-[#1f1f1f] !normal-case !tracking-normal !text-sm">{G}{t("google")}</button>
              <button onClick={() => social("facebook")} disabled={busy} className="btn w-full bg-[#1877F2]/10 border-[#1877F2]/50 !normal-case !tracking-normal !text-sm">{F}{t("facebook")}</button>
              <button onClick={() => social("apple")} disabled={busy} className="btn w-full bg-black border-white/20 !normal-case !tracking-normal !text-sm">{A}{t("apple")}</button>
              <div className="flex items-center gap-4 text-xs text-cream/40 py-2"><span className="flex-1 h-px bg-[var(--color-line)]" />{t("or")}<span className="flex-1 h-px bg-[var(--color-line)]" /></div>
            </div>
          )}
          <form onSubmit={submit} className="space-y-4">
            {mode === "register" && <Field label={t("name")}><input className="field" required value={name} onChange={e => setName(e.target.value)} autoComplete="name" /></Field>}
            <Field label={t("email")}><input className="field" type="email" required value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" /></Field>
            {mode !== "reset" && <Field label={t("password")}><input className="field" type="password" required minLength={6} value={pass} onChange={e => setPass(e.target.value)} autoComplete={mode === "login" ? "current-password" : "new-password"} /></Field>}
            {err && <div className="text-red-300 text-sm">{err}</div>}{msg && <div className="text-emerald-300 text-sm">{msg}</div>}
            <button disabled={busy} className="btn btn-gold w-full">{busy ? t("loading") : mode === "login" ? t("login") : mode === "register" ? t("register") : t("send")}</button>
          </form>
          <div className="flex justify-between text-sm text-cream/60 mt-5">
            {mode === "login" ? <><button onClick={() => setMode("reset")}>{t("forgot")}</button><button onClick={() => setMode("register")} className="text-[var(--color-gold-2)]">{t("noAccount")} {t("register")}</button></>
              : <button onClick={() => setMode("login")} className="text-[var(--color-gold-2)]">{t("haveAccount")} {t("login")}</button>}
          </div>
          <div className="panel p-4 mt-8 text-xs text-cream/60">{t("partnerNote")} <Link to="/wholesale" className="text-[var(--color-gold-2)] underline">{t("becomePartner")}</Link></div>
          {!FB_CONFIGURED && (
            <div className="panel p-4 mt-3 text-xs text-cream/60 space-y-1" dir="ltr">
              <div className="text-[var(--color-gold-2)]">Demo · password: <b>{DEMO_PASS}</b></div>
              {["admin@velmora.de", "buchhaltung@velmora.de", "agent@velmora.de", "wholesale@velmora.de", "distributor@velmora.de", "kunde@velmora.de"].map(e => <button key={e} onClick={() => { setMode("login"); setEmail(e); setPass(DEMO_PASS); }} className="block hover:text-cream">→ {e}</button>)}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
