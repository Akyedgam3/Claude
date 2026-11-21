// طبقة بيانات موحّدة: Firebase عند وجود الإعدادات، وإلا وضع العرض المحلي (localStorage)
// Unified data layer: Firebase when configured, otherwise a local demo backend.
import type { Profile } from "./types";

export type Where = [field: string, value: unknown];
export interface QueryOpts { where?: Where; order?: string; limit?: number }
export interface AuthUser { uid: string; email: string; name: string; provider: string }
export type Social = "google" | "facebook" | "apple";

export interface Backend {
  mode: "firebase" | "demo";
  watch<T>(col: string, opts: QueryOpts, cb: (rows: T[]) => void, err?: (e: unknown) => void): () => void;
  watchDoc<T>(col: string, id: string, cb: (row: T | null) => void): () => void;
  get<T>(col: string, id: string): Promise<T | null>;
  add(col: string, data: object): Promise<string>;
  set(col: string, id: string, data: object, merge?: boolean): Promise<void>;
  update(col: string, id: string, patch: object): Promise<void>;
  remove(col: string, id: string): Promise<void>;
  onUser(cb: (u: AuthUser | null) => void): () => void;
  social(p: Social): Promise<AuthUser>;
  login(email: string, pass: string): Promise<AuthUser>;
  register(name: string, email: string, pass: string): Promise<AuthUser>;
  reset(email: string): Promise<void>;
  logout(): Promise<void>;
  /** المدير ينشئ حساب وكيل/جملة دون أن يخرج من حسابه */
  createAccount(email: string, pass: string, profile: Omit<Profile, "id" | "email">): Promise<string>;
}

export const FB_CONFIGURED = !!import.meta.env.VITE_FB_API_KEY && !!import.meta.env.VITE_FB_PROJECT_ID;

let p: Promise<Backend> | null = null;
export const backend = () => (p ??= FB_CONFIGURED ? import("./be-firebase").then(m => m.default) : import("./be-local").then(m => m.default));

/** اشتراك متزامن الإرجاع فوق backend غير متزامن */
export function sub(start: (b: Backend) => () => void): () => void {
  let off: (() => void) | null = null, dead = false;
  backend().then(b => { if (!dead) off = start(b); });
  return () => { dead = true; off?.(); };
}
