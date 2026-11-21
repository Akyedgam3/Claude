import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { sub, type QueryOpts } from "./backend";
import { DEFAULT_SETTINGS, type Product, type Settings } from "./types";
import { SEED_PRODUCTS } from "./seed";

interface D { settings: Settings; products: Product[]; all: Product[]; loaded: boolean }
const Ctx = createContext<D>({ settings: DEFAULT_SETTINGS, products: SEED_PRODUCTS, all: SEED_PRODUCTS, loaded: false });

export function DataProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [all, setAll] = useState<Product[]>(SEED_PRODUCTS);
  const [loaded, setLoaded] = useState(false);
  useEffect(() => sub(b => {
    const a = b.watchDoc<Settings>("settings", "main", s => s && setSettings({ ...DEFAULT_SETTINGS, ...s, bank: { ...DEFAULT_SETTINGS.bank, ...s.bank }, legal: { ...DEFAULT_SETTINGS.legal, ...s.legal } }));
    const c = b.watch<Product>("products", {}, rows => { if (rows.length) setAll(rows.sort((x, y) => (x.order ?? 99) - (y.order ?? 99))); setLoaded(true); });
    return () => { a(); c(); };
  }), []);
  return <Ctx.Provider value={{ settings, all, products: all.filter(p => p.active !== false), loaded }}>{children}</Ctx.Provider>;
}
export const useData = () => useContext(Ctx);

export function useCol<T>(col: string, opts: QueryOpts, enabled = true): { rows: T[]; loading: boolean } {
  const [rows, setRows] = useState<T[]>([]); const [loading, setLoading] = useState(true);
  const key = JSON.stringify(opts);
  useEffect(() => {
    if (!enabled) { setRows([]); setLoading(false); return; }
    setLoading(true);
    return sub(b => b.watch<T>(col, opts, r => { setRows(r); setLoading(false); }, () => setLoading(false)));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [col, key, enabled]);
  return { rows, loading };
}
export function useDoc<T>(col: string, id?: string) {
  const [row, setRow] = useState<T | null>(null); const [loading, setLoading] = useState(true);
  useEffect(() => { if (!id) return; setLoading(true); return sub(b => b.watchDoc<T>(col, id, r => { setRow(r); setLoading(false); })); }, [col, id]);
  return { row, loading };
}
