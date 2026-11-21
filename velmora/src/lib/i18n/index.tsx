import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { LANGS, type Lang, type ML } from "../types";
import { PUBLIC, type PKey } from "./public";
import { ADMIN, type AKey } from "./admin";

export const LANG_NAMES: Record<Lang, string> = { de: "Deutsch", en: "English", ar: "العربية", fr: "Français", tr: "Türkçe", es: "Español", it: "Italiano", ru: "Русский" };
export const LOCALES: Record<Lang, string> = { de: "de-DE", en: "en-GB", ar: "ar", fr: "fr-FR", tr: "tr-TR", es: "es-ES", it: "it-IT", ru: "ru-RU" };
export type Key = PKey | AKey;

interface I { lang: Lang; dir: "rtl" | "ltr"; setLang(l: Lang): void; t(k: Key, v?: Record<string, string | number>): string; pick(m?: ML): string; money(n: number): string; date(ms: number, withTime?: boolean): string }
const Ctx = createContext<I>(null as never);

function initial(): Lang {
  try {
    const s = localStorage.getItem("vmc:lang") as Lang | null; if (s && LANGS.includes(s)) return s;
    const q = new URLSearchParams(location.search).get("lang") as Lang | null; if (q && LANGS.includes(q)) return q;
  } catch { /* ignore */ }
  return "de"; // اللغة الأساسية: الألمانية
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setL] = useState<Lang>(initial);
  const dir = lang === "ar" ? "rtl" : "ltr";
  useEffect(() => { document.documentElement.lang = lang; document.documentElement.dir = dir; }, [lang, dir]);
  const v = useMemo<I>(() => {
    const P = PUBLIC[lang] || {}, A = ADMIN[lang] || {};
    const nf = new Intl.NumberFormat(LOCALES[lang], { style: "currency", currency: "EUR" });
    return {
      lang, dir,
      setLang: l => { try { localStorage.setItem("vmc:lang", l); } catch { /* */ } setL(l); },
      t: (k, vars) => {
        let s = (P as Record<string, string>)[k] ?? (A as Record<string, string>)[k] ?? (PUBLIC.en as Record<string, string>)[k] ?? (ADMIN.en as Record<string, string>)[k] ?? k;
        if (vars) for (const [a, b] of Object.entries(vars)) s = s.replace(`{${a}}`, String(b));
        return s;
      },
      pick: m => (m && (m[lang] || m.en || m.de || Object.values(m).find(Boolean))) || "",
      money: n => nf.format(n || 0),
      date: (ms, time) => new Date(ms).toLocaleString(LOCALES[lang], time ? { dateStyle: "medium", timeStyle: "short" } : { dateStyle: "medium" }),
    };
  }, [lang, dir]);
  return <Ctx.Provider value={v}>{children}</Ctx.Provider>;
}
export const useI18n = () => useContext(Ctx);
