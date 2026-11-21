import { createContext, useContext, useEffect, useState, type ReactNode } from "react";

export interface Line { pid: string; qty: number }
interface C { lines: Line[]; add(pid: string, qty?: number): void; setQty(pid: string, qty: number): void; remove(pid: string): void; clear(): void; count: number; open: boolean; setOpen(v: boolean): void }
const Ctx = createContext<C>(null as never);
const KEY = "vmc:cart";

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<Line[]>(() => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch { return []; } });
  const [open, setOpen] = useState(false);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(lines)); } catch { /* */ } }, [lines]);
  const v: C = {
    lines, open, setOpen, count: lines.reduce((a, l) => a + l.qty, 0),
    add: (pid, qty = 1) => setLines(ls => ls.find(l => l.pid === pid) ? ls.map(l => l.pid === pid ? { ...l, qty: l.qty + qty } : l) : [...ls, { pid, qty }]),
    setQty: (pid, qty) => setLines(ls => ls.map(l => l.pid === pid ? { ...l, qty: Math.max(1, qty) } : l)),
    remove: pid => setLines(ls => ls.filter(l => l.pid !== pid)),
    clear: () => setLines([]),
  };
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useCart = () => useContext(Ctx);
