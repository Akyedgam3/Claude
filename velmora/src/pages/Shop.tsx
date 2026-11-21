import { useMemo, useState } from "react";
import { Page } from "../components/Layout";
import ProductCard from "../components/ProductCard";
import { SectionTitle } from "../components/ui";
import { useI18n, type Key } from "../lib/i18n";
import { useData } from "../lib/data";
import { useAuth } from "../lib/auth";
import { unitPrice } from "../lib/pricing";

export default function Shop() {
  const { t, pick } = useI18n(); const { products } = useData(); const { role, profile } = useAuth();
  const [g, setG] = useState<string>("all"); const [sort, setSort] = useState("featured"); const [q, setQ] = useState("");
  const list = useMemo(() => {
    let l = products.filter(p => (g === "all" || p.gender === g) && (!q || (pick(p.name) + " " + pick(p.tagline) + " " + p.family).toLowerCase().includes(q.toLowerCase())));
    if (sort === "low") l = [...l].sort((a, b) => unitPrice(a, role, profile) - unitPrice(b, role, profile));
    if (sort === "high") l = [...l].sort((a, b) => unitPrice(b, role, profile) - unitPrice(a, role, profile));
    return l;
  }, [products, g, sort, q, role, profile, pick]);
  return (
    <Page>
      <SectionTitle eyebrow="VELMORA" title={t("collectionTitle")} sub={t("collectionSub")} />
      <div className="flex flex-wrap items-center gap-3 mt-12 border-y border-[var(--color-line)] py-4">
        {["all", "women", "men", "unisex"].map(x => <button key={x} onClick={() => setG(x)} className={`btn btn-sm ${g === x ? "btn-gold" : "btn-line"}`}>{t(x as Key)}</button>)}
        <input value={q} onChange={e => setQ(e.target.value)} placeholder={t("search")} className="field !py-2 max-w-56 ms-auto" />
        <select value={sort} onChange={e => setSort(e.target.value)} className="field !py-2 !w-auto">
          <option value="featured">{t("sort_featured")}</option><option value="low">{t("sort_low")}</option><option value="high">{t("sort_high")}</option>
        </select>
      </div>
      <div className="text-xs text-cream/50 mt-4">{t("results", { n: list.length })}</div>
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8 mt-6">{list.map((p, i) => <ProductCard key={p.id} p={p} i={i} />)}</div>
    </Page>
  );
}
