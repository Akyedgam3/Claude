// وضع العرض: كل البيانات بالمتصفح — لتجربة الموقع كاملاً قبل ربط Firebase
import type { AuthUser, Backend, QueryOpts, Social } from "./backend";
import { demoSeed } from "./seed";

type Row = Record<string, unknown> & { id: string };
const K = (c: string) => `vm:${c}`;
const listeners = new Set<() => void>();
const emit = () => listeners.forEach(f => f());
const read = (c: string): Record<string, Row> => { try { return JSON.parse(localStorage.getItem(K(c)) || "{}"); } catch { return {}; } };
const write = (c: string, v: Record<string, Row>) => { localStorage.setItem(K(c), JSON.stringify(v)); emit(); };
const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
async function hash(s: string) {
  try { const b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode("vm:" + s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join(""); }
  catch { return "plain:" + s; }
}
window.addEventListener("storage", e => { if (e.key?.startsWith("vm:")) emit(); });

const SEED_V = "5";
async function ensureSeed() {
  if (localStorage.getItem("vm:seed") === SEED_V) return;
  const s = demoSeed();
  for (const [col, rows] of Object.entries(s.collections)) write(col, Object.fromEntries(rows.map(r => [r.id, r])));
  const accts: Record<string, { uid: string; hash: string; provider: string }> = {};
  for (const a of s.accounts) accts[a.email] = { uid: a.uid, hash: await hash(a.pass), provider: "password" };
  localStorage.setItem("vm:auth", JSON.stringify(accts));
  localStorage.setItem("vm:seed", SEED_V);
}
const ready = ensureSeed();

function select(c: string, o: QueryOpts): Row[] {
  let rows = Object.values(read(c));
  if (o.where) rows = rows.filter(r => r[o.where![0]] === o.where![1]);
  if (o.order) { const f = o.order; rows.sort((a, b) => (Number(b[f]) || 0) - (Number(a[f]) || 0)); }
  if (o.limit) rows = rows.slice(0, o.limit);
  return rows;
}
const auths = () => JSON.parse(localStorage.getItem("vm:auth") || "{}") as Record<string, { uid: string; hash: string; provider: string }>;
const userCbs = new Set<(u: AuthUser | null) => void>();
function current(): AuthUser | null {
  const id = localStorage.getItem("vm:session"); if (!id) return null;
  const p = read("users")[id]; if (!p) return null;
  return { uid: id, email: String(p.email || ""), name: String(p.name || ""), provider: String(p.provider || "password") };
}
const announce = () => { const u = current(); userCbs.forEach(f => f(u)); };
const err = (code: string) => Object.assign(new Error(code), { code });

const be: Backend = {
  mode: "demo",
  watch(c, o, cb) {
    let alive = true;
    const run = () => alive && cb(select(c, o) as never);
    ready.then(run); listeners.add(run);
    return () => { alive = false; listeners.delete(run); };
  },
  watchDoc(c, id, cb) {
    const run = () => cb((read(c)[id] as never) ?? null);
    ready.then(run); listeners.add(run);
    return () => listeners.delete(run);
  },
  async get(c, id) { await ready; return (read(c)[id] as never) ?? null; },
  async add(c, data) { await ready; const id = uid(); const all = read(c); all[id] = { ...data, id } as Row; write(c, all); return id; },
  async set(c, id, data, merge) { await ready; const all = read(c); all[id] = { ...(merge ? all[id] : {}), ...data, id } as Row; write(c, all); },
  async update(c, id, patch) { await ready; const all = read(c); if (!all[id]) throw err("not-found"); all[id] = { ...all[id], ...patch, id }; write(c, all); },
  async remove(c, id) { await ready; const all = read(c); delete all[id]; write(c, all); },

  onUser(cb) { userCbs.add(cb); ready.then(() => cb(current())); return () => userCbs.delete(cb); },
  async social(p: Social) {
    await ready;
    // محاكاة: حساب تجريبي لكل مزوّد — في وضع Firebase تفتح نافذة الدخول الحقيقية
    const email = `demo.${p}@velmora.test`; const a = auths();
    let id = a[email]?.uid;
    if (!id) {
      id = uid(); a[email] = { uid: id, hash: "", provider: p }; localStorage.setItem("vm:auth", JSON.stringify(a));
      await be.set("users", id, { name: `${p[0].toUpperCase() + p.slice(1)} Demo`, email, role: "customer", provider: p, active: true, createdAt: Date.now() });
    }
    localStorage.setItem("vm:session", id); announce(); return current()!;
  },
  async login(email, pass) {
    await ready; const a = auths()[email.trim().toLowerCase()];
    if (!a || a.hash !== (await hash(pass))) throw err("auth/invalid-credential");
    if (read("users")[a.uid]?.active === false) throw err("auth/user-disabled");
    localStorage.setItem("vm:session", a.uid); announce(); return current()!;
  },
  async register(name, email, pass) {
    await ready; email = email.trim().toLowerCase(); const a = auths();
    if (a[email]) throw err("auth/email-already-in-use");
    if (pass.length < 6) throw err("auth/weak-password");
    const id = uid(); a[email] = { uid: id, hash: await hash(pass), provider: "password" }; localStorage.setItem("vm:auth", JSON.stringify(a));
    await be.set("users", id, { name, email, role: "customer", provider: "password", active: true, createdAt: Date.now() });
    localStorage.setItem("vm:session", id); announce(); return current()!;
  },
  async reset() { await ready; },
  async logout() { localStorage.removeItem("vm:session"); announce(); },
  async createAccount(email, pass, profile) {
    await ready; email = email.trim().toLowerCase(); const a = auths();
    if (a[email]) throw err("auth/email-already-in-use");
    if (pass.length < 6) throw err("auth/weak-password");
    const id = uid(); a[email] = { uid: id, hash: await hash(pass), provider: "password" }; localStorage.setItem("vm:auth", JSON.stringify(a));
    await be.set("users", id, { ...profile, email }); return id;
  },
};
export default be;

/** إعادة ضبط بيانات العرض */
export function resetDemo() { Object.keys(localStorage).filter(k => k.startsWith("vm:")).forEach(k => localStorage.removeItem(k)); location.reload(); }
