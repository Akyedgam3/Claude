import { createContext, useCallback, useContext, useState, type ReactNode } from "react";
import { AnimatePresence, motion } from "framer-motion";
import Icon from "./Icon";

const Ctx = createContext<(msg: string) => void>(() => {});
export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<{ id: number; msg: string }[]>([]);
  const push = useCallback((msg: string) => { const id = Date.now() + Math.random(); setItems(x => [...x, { id, msg }]); setTimeout(() => setItems(x => x.filter(i => i.id !== id)), 2800); }, []);
  return (
    <Ctx.Provider value={push}>
      {children}
      <div className="fixed bottom-5 inset-x-0 z-[90] flex flex-col items-center gap-2 pointer-events-none no-print">
        <AnimatePresence>{items.map(i => (
          <motion.div key={i.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }}
            className="pointer-events-auto flex items-center gap-2 bg-[#0b2a24] border border-[var(--color-gold)]/50 text-cream px-4 py-3 text-sm shadow-2xl">
            <Icon n="check" s={16} className="text-[var(--color-gold-2)]" />{i.msg}
          </motion.div>))}
        </AnimatePresence>
      </div>
    </Ctx.Provider>
  );
}
export const useToast = () => useContext(Ctx);

export function Modal({ open, onClose, title, children, wide }: { open: boolean; onClose(): void; title?: ReactNode; children: ReactNode; wide?: boolean }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[80] grid place-items-center p-3 sm:p-6 bg-black/70 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={e => e.target === e.currentTarget && onClose()}>
          <motion.div initial={{ y: 24, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 12, opacity: 0 }}
            className={`card w-full ${wide ? "max-w-4xl" : "max-w-lg"} max-h-[92vh] overflow-auto scroll-thin bg-[#082019]`}>
            <div className="flex items-center justify-between px-5 py-4 border-b border-[var(--color-line)] sticky top-0 bg-[#082019] z-10">
              <div className="font-display tracking-[.12em] text-[var(--color-gold-2)]">{title}</div>
              <button onClick={onClose} className="p-1 opacity-70 hover:opacity-100" aria-label="close"><Icon n="close" /></button>
            </div>
            <div className="p-5">{children}</div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function Field({ label, children, className = "" }: { label: ReactNode; children: ReactNode; className?: string }) {
  return <label className={`block ${className}`}><span className="label">{label}</span>{children}</label>;
}

export function Spinner() { return <div className="grid place-items-center py-24"><div className="w-8 h-8 border border-[var(--color-gold)] border-t-transparent rounded-full animate-spin" /></div>; }

export function SectionTitle({ eyebrow, title, sub, center = true }: { eyebrow?: string; title: ReactNode; sub?: ReactNode; center?: boolean }) {
  return (
    <div className={center ? "text-center max-w-2xl mx-auto" : ""}>
      {eyebrow && <div className="eyebrow mb-4">{eyebrow}</div>}
      <h2 className="font-display text-3xl md:text-5xl tracking-[.08em] text-cream">{title}</h2>
      <div className={`gold-rule w-40 my-6 ${center ? "mx-auto" : ""}`} />
      {sub && <p className="font-serif text-xl text-cream/70 italic">{sub}</p>}
    </div>
  );
}
