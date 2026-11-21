import { initializeApp, deleteApp } from "firebase/app";
import {
  getAuth, onAuthStateChanged, signInWithPopup, signInWithEmailAndPassword, createUserWithEmailAndPassword,
  sendPasswordResetEmail, signOut, updateProfile, GoogleAuthProvider, FacebookAuthProvider, OAuthProvider, type User,
} from "firebase/auth";
import {
  initializeFirestore, persistentLocalCache, collection, doc, onSnapshot, getDoc, addDoc, setDoc, updateDoc, deleteDoc,
  query, where, orderBy, limit as lim, type QueryConstraint,
} from "firebase/firestore";
import type { AuthUser, Backend, Social } from "./backend";

const cfg = {
  apiKey: import.meta.env.VITE_FB_API_KEY,
  authDomain: import.meta.env.VITE_FB_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FB_PROJECT_ID,
  appId: import.meta.env.VITE_FB_APP_ID,
};
const app = initializeApp(cfg);
const auth = getAuth(app);
const db = initializeFirestore(app, { localCache: persistentLocalCache(), ignoreUndefinedProperties: true });

const toUser = (u: User): AuthUser => ({ uid: u.uid, email: u.email || "", name: u.displayName || "", provider: u.providerData[0]?.providerId?.replace(".com", "") || "password" });
const providers: Record<Social, () => GoogleAuthProvider | FacebookAuthProvider | OAuthProvider> = {
  google: () => new GoogleAuthProvider(),
  facebook: () => new FacebookAuthProvider(),
  apple: () => { const p = new OAuthProvider("apple.com"); p.addScope("email"); p.addScope("name"); return p; },
};
/** ينشئ ملف المستخدم كزبون عند أول دخول */
async function ensure(u: User, name?: string) {
  const ref = doc(db, "users", u.uid);
  const s = await getDoc(ref);
  if (!s.exists()) await setDoc(ref, { name: name || u.displayName || "", email: u.email || "", role: "customer", provider: toUser(u).provider, active: true, createdAt: Date.now() });
}

const be: Backend = {
  mode: "firebase",
  watch(c, o, cb, onErr) {
    const qc: QueryConstraint[] = [];
    if (o.where) qc.push(where(o.where[0], "==", o.where[1]));
    if (o.order) qc.push(orderBy(o.order, "desc"));
    if (o.limit) qc.push(lim(o.limit));
    return onSnapshot(query(collection(db, c), ...qc), s => cb(s.docs.map(d => ({ ...d.data(), id: d.id }) as never)), e => { console.warn(c, e); onErr?.(e); cb([]); });
  },
  watchDoc(c, id, cb) { return onSnapshot(doc(db, c, id), s => cb(s.exists() ? ({ ...s.data(), id: s.id } as never) : null), () => cb(null)); },
  async get(c, id) { const s = await getDoc(doc(db, c, id)); return s.exists() ? ({ ...s.data(), id: s.id } as never) : null; },
  async add(c, data) { return (await addDoc(collection(db, c), data)).id; },
  async set(c, id, data, merge) { await setDoc(doc(db, c, id), data, { merge: !!merge }); },
  async update(c, id, patch) { await updateDoc(doc(db, c, id), patch as never); },
  async remove(c, id) { await deleteDoc(doc(db, c, id)); },

  onUser(cb) { return onAuthStateChanged(auth, async u => { if (u) await ensure(u).catch(() => {}); cb(u ? toUser(u) : null); }); },
  async social(p) { const r = await signInWithPopup(auth, providers[p]()); await ensure(r.user); return toUser(r.user); },
  async login(e, p) { return toUser((await signInWithEmailAndPassword(auth, e, p)).user); },
  async register(n, e, p) { const c = await createUserWithEmailAndPassword(auth, e, p); await updateProfile(c.user, { displayName: n }); await ensure(c.user, n); return toUser(c.user); },
  async reset(e) { await sendPasswordResetEmail(auth, e); },
  async logout() { await signOut(auth); },
  async createAccount(email, pass, profile) {
    // تطبيق ثانوي حتى لا يُسجَّل خروج المدير
    const sec = initializeApp(cfg, "sec-" + Date.now());
    try {
      const a2 = getAuth(sec);
      const c = await createUserWithEmailAndPassword(a2, email, pass);
      await updateProfile(c.user, { displayName: profile.name });
      await setDoc(doc(db, "users", c.user.uid), { ...profile, email });
      await signOut(a2);
      return c.user.uid;
    } finally { await deleteApp(sec); }
  },
};
export default be;
