import { useState, type ReactNode } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation } from "react-router-dom";
import Logo from "../../components/Logo";
import Icon from "../../components/Icon";
import { Spinner } from "../../components/ui";
import { LangMenu } from "../../components/Layout";
import { useI18n, type Key } from "../../lib/i18n";
import { useAuth } from "../../lib/auth";
import { FB_CONFIGURED } from "../../lib/backend";
import type { StaffRole } from "../../lib/types";

export const ACCESS: Record<string, StaffRole[]> = {
  "": ["admin", "manager", "accountant", "staff"], orders: ["admin", "manager", "accountant", "staff"], products: ["admin", "manager", "staff"],
  customers: ["admin", "manager", "accountant"], partners: ["admin", "manager", "accountant"], accounting: ["admin", "manager", "accountant"],
  inquiries: ["admin", "manager", "staff"], settings: ["admin"], team: ["admin"],
};
const NAV: [string, Key, string][] = [["", "a_dashboard", "chart"], ["orders", "a_orders", "bag"], ["products", "a_products", "box"], ["customers", "a_customers", "users"], ["partners", "a_partners", "handshake"], ["accounting", "a_accounting", "book"], ["inquiries", "a_inquiries", "mail"], ["team", "a_team", "team"], ["settings", "a_settings", "cog"]];

export function can(role: string, section: string) { return (ACCESS[section] || []).includes(role as StaffRole); }

export function AdminPage({ title, actions, children }: { title: ReactNode; actions?: ReactNode; children: ReactNode }) {
  return (
    <div className="p-4 md:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6"><h1 className="font-display text-2xl md:text-3xl tracking-[.1em]">{title}</h1><div className="flex flex-wrap gap-2">{actions}</div></div>
      {children}
    </div>
  );
}
export function Stat({ label, value, sub, accent }: { label: string; value: ReactNode; sub?: ReactNode; accent?: boolean }) {
  return <div className="card p-5"><div className="label !mb-2">{label}</div><div className={`text-2xl ${accent ? "text-[var(--color-gold-2)]" : ""}`}>{value}</div>{sub && <div className="text-xs text-cream/45 mt-1">{sub}</div>}</div>;
}

export default function AdminLayout() {
  const { t } = useI18n(); const { user, role, staff, ready, profile, logout } = useAuth(); const loc = useLocation();
  const [open, setOpen] = useState(false);
  if (!ready) return <Spinner />;
  if (!user) return <Navigate to="/login?next=/admin" replace />;
  if (!staff) return <div className="p-20 text-center">{t("a_noAccess")} <Link to="/" className="underline">{t("home")}</Link></div>;
  const section = loc.pathname.split("/")[2] || "";
  const nav = NAV.filter(([s]) => can(role, s));
  const side = (
    <aside className="w-64 shrink-0 bg-[#041412] border-e border-[var(--color-line)] flex flex-col h-full">
      <div className="p-5 border-b border-[var(--color-line)]"><Link to="/"><Logo small /></Link></div>
      <nav className="flex-1 p-3 space-y-1 overflow-auto">
        {nav.map(([to, k, i]) => (
          <NavLink key={to} to={`/admin${to ? "/" + to : ""}`} end={!to} onClick={() => setOpen(false)}
            className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 text-sm transition ${isActive ? "bg-[var(--color-gold)]/12 text-[var(--color-gold-2)] border-s-2 border-[var(--color-gold)]" : "text-cream/70 hover:bg-white/5"}`}>
            <Icon n={i} s={18} />{t(k)}
          </NavLink>
        ))}
      </nav>
      <div className="p-4 border-t border-[var(--color-line)] text-xs text-cream/60 space-y-3">
        <div><div className="text-cream truncate">{profile?.name || user.email}</div><div>{t(`role_${role}` as Key)}</div></div>
        <div className="flex items-center justify-between"><Link to="/" className="flex items-center gap-1 hover:text-cream"><Icon n="eye" s={14} />{t("a_viewSite")}</Link><button onClick={logout} className="flex items-center gap-1 hover:text-cream"><Icon n="logout" s={14} />{t("logout")}</button></div>
        {!FB_CONFIGURED && <div className="text-[10px] text-amber-200/70">DEMO</div>}
      </div>
    </aside>
  );
  return (
    <div className="flex h-screen overflow-hidden bg-[#06191a]">
      <div className="hidden lg:block">{side}</div>
      {open && <div className="fixed inset-0 z-50 lg:hidden flex"><div className="h-full">{side}</div><div className="flex-1 bg-black/60" onClick={() => setOpen(false)} /></div>}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="h-14 shrink-0 border-b border-[var(--color-line)] flex items-center justify-between px-4 bg-[#041412]">
          <button className="lg:hidden p-1" onClick={() => setOpen(true)}><Icon n="menu" /></button>
          <div className="text-xs text-cream/50 hidden sm:block">{t(NAV.find(n => n[0] === section)?.[1] || "a_dashboard")}</div>
          <LangMenu />
        </div>
        <div className="flex-1 overflow-auto scroll-thin">{can(role, section) ? <Outlet /> : <div className="p-20 text-center text-cream/60">{t("a_noAccess")}</div>}</div>
      </div>
    </div>
  );
}
