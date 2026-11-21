// أول مستخدم يفتح /setup يصبح المدير (وضع Firebase)
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Page } from "../components/Layout";
import { useI18n } from "../lib/i18n";
import { useAuth } from "../lib/auth";
import { backend } from "../lib/backend";
import { SEED_PRODUCTS } from "../lib/seed";
import { DEFAULT_SETTINGS } from "../lib/types";

export default function Setup() {
  const { t } = useI18n(); const { user, role } = useAuth();
  const [owner, setOwner] = useState<string | null | undefined>(undefined); const [msg, setMsg] = useState("");
  useEffect(() => { backend().then(b => b.get<{ uid: string }>("config", "owner")).then(o => setOwner(o?.uid ?? null)).catch(() => setOwner(null)); }, []);
  const claim = async () => {
    try {
      const b = await backend();
      await b.set("config", "owner", { uid: user!.uid, at: Date.now() });
      await b.update("users", user!.uid, { role: "admin" });
      await b.set("settings", "main", DEFAULT_SETTINGS, true);
      for (const p of SEED_PRODUCTS) await b.set("products", p.id, { ...p, createdAt: Date.now() });
      setMsg("✓"); setOwner(user!.uid);
    } catch (e) { setMsg(String(e)); }
  };
  return (
    <Page className="max-w-xl text-center">
      <h1 className="font-display text-3xl tracking-[.1em]">{t("a_setupTitle")}</h1>
      <p className="text-cream/60 mt-4">{t("a_setupText")}</p>
      {!user ? <Link to="/login?next=/setup" className="btn btn-gold mt-8">{t("login")}</Link>
        : owner === undefined ? <p className="mt-8">{t("loading")}</p>
        : owner ? <div className="mt-8"><p className="text-cream/70">{owner === user.uid || role === "admin" ? "✓ Admin" : "🔒"}</p><Link to="/admin" className="btn btn-line mt-4">{t("admin")}</Link></div>
        : <button onClick={claim} className="btn btn-gold mt-8">{t("a_makeMeAdmin")} + {t("a_seedProducts")}</button>}
      {msg && <p className="mt-4 text-sm text-cream/60">{msg}</p>}
    </Page>
  );
}
