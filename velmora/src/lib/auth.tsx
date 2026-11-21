import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { backend, sub, type AuthUser, type Social } from "./backend";
import { isPartner, isStaff, type Profile, type Role } from "./types";

interface A {
  user: AuthUser | null; profile: Profile | null; role: Role; ready: boolean; staff: boolean; partner: boolean;
  social(p: Social): Promise<void>; login(e: string, p: string): Promise<void>; register(n: string, e: string, p: string): Promise<void>;
  reset(e: string): Promise<void>; logout(): Promise<void>;
}
const Ctx = createContext<A>(null as never);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [ready, setReady] = useState(false);
  useEffect(() => sub(b => b.onUser(u => { setUser(u); if (!u) { setProfile(null); setReady(true); } })), []);
  useEffect(() => {
    if (!user) return;
    return sub(b => b.watchDoc<Profile>("users", user.uid, p => { setProfile(p); setReady(true); }));
  }, [user]);
  const role: Role = profile?.active === false ? "customer" : profile?.role || "customer";
  const v: A = {
    user, profile, role, ready, staff: isStaff(role), partner: isPartner(role),
    social: async p => { await (await backend()).social(p); },
    login: async (e, p) => {
      const b = await backend(); const u = await b.login(e, p);
      const pr = await b.get<Profile>("users", u.uid);
      if (pr?.active === false) { await b.logout(); throw Object.assign(new Error("disabled"), { code: "auth/user-disabled" }); }
    },
    register: async (n, e, p) => { await (await backend()).register(n, e, p); },
    reset: async e => { await (await backend()).reset(e); },
    logout: async () => { await (await backend()).logout(); },
  };
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useAuth = () => useContext(Ctx);

export function authError(e: unknown): "e_cred" | "e_inuse" | "e_weak" | "e_disabled" | "errorGeneric" {
  const c = (e as { code?: string })?.code || "";
  if (/invalid-credential|wrong-password|user-not-found|invalid-email/.test(c)) return "e_cred";
  if (c.includes("email-already-in-use")) return "e_inuse";
  if (c.includes("weak-password")) return "e_weak";
  if (c.includes("disabled")) return "e_disabled";
  return "errorGeneric";
}
