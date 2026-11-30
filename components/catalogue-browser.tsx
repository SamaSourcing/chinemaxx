"use client";

import { useEffect, useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalogue";
import { categoryLabel, categorySlug } from "@/lib/category-labels";

type Props = {
  products: Product[];
  categories: string[];
  initialCategory?: string;
};

const PAGE = 24;

export function CatalogueBrowser({ products, categories, initialCategory }: Props) {
  const [active, setActive] = useState<string>(initialCategory ?? "all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);

  // Le filtre peut arriver par l'URL (?f=tracteurs) depuis « Nos gammes ».
  useEffect(() => {
    const param = new URLSearchParams(window.location.search).get("f");
    if (param) setActive(param);
  }, []);

  const counts = useMemo(() => {
    const map = new Map<string, number>();
    for (const p of products) map.set(categorySlug(p.category), (map.get(categorySlug(p.category)) ?? 0) + 1);
    return map;
  }, [products]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchFamily = active === "all" || categorySlug(p.category) === active;
      if (!matchFamily) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.id.toLowerCase().includes(q) ||
        (p.subcategory ?? "").toLowerCase().includes(q)
      );
    });
  }, [products, active, query]);

  useEffect(() => setLimit(PAGE), [active, query]);

  const shown = filtered.slice(0, limit);
  const remaining = filtered.length - shown.length;

  const select = (value: string) => {
    setActive(value);
    const url = new URL(window.location.href);
    if (value === "all") url.searchParams.delete("f");
    else url.searchParams.set("f", value);
    window.history.replaceState({}, "", url.toString());
  };

  return (
    <>
      <div className="sticky top-[116px] z-20 border-b border-cm-line bg-white/95 backdrop-blur">
        <div className="container-cm py-3">
          <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 md:mx-0 md:flex-wrap md:overflow-visible md:px-0">
            <button
              type="button"
              onClick={() => select("all")}
              aria-pressed={active === "all"}
              className={`shrink-0 rounded-[3px] border px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                active === "all"
                  ? "border-cm-ink bg-cm-ink text-white"
                  : "border-cm-line text-cm-ink-muted hover:border-cm-ink hover:text-cm-ink"
              }`}
            >
              Toutes <span className="ml-1 tabular-nums opacity-70">{products.length}</span>
            </button>
            {categories.map((c) => {
              const slug = categorySlug(c);
              const isActive = active === slug;
              return (
                <button
                  key={c}
                  type="button"
                  onClick={() => select(slug)}
                  aria-pressed={isActive}
                  className={`shrink-0 rounded-[3px] border px-3 py-2 text-[11px] font-bold uppercase tracking-wide transition-colors ${
                    isActive
                      ? "border-cm-ink bg-cm-ink text-white"
                      : "border-cm-line text-cm-ink-muted hover:border-cm-ink hover:text-cm-ink"
                  }`}
                >
                  {categoryLabel(c)} <span className="ml-1 tabular-nums opacity-70">{counts.get(slug) ?? 0}</span>
                </button>
              );
            })}
          </div>

          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="flex min-h-10 flex-1 items-center gap-2 border border-cm-line px-3">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true" className="text-cm-ink-muted">
                <circle cx="11" cy="11" r="6.5" />
                <path d="M16 16l4.5 4.5" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Rechercher une référence, un nom, une sous-famille"
                className="min-h-9 w-full bg-transparent text-[13px] outline-none placeholder:text-cm-ink-muted/70"
              />
            </label>
            <p className="hidden text-[11px] font-semibold uppercase tracking-[0.14em] text-cm-ink-muted sm:block">
              {filtered.length} référence{filtered.length > 1 ? "s" : ""}
            </p>
          </div>
        </div>
      </div>

      <div className="container-cm py-8 md:py-12">
        {shown.length === 0 ? (
          <p className="border border-dashed border-cm-line bg-white p-10 text-center text-[14px] text-cm-ink-muted">
            Aucune référence ne correspond à cette recherche.
          </p>
        ) : (
          <ul key={`${active}-${query}`} className="grid grid-cols-2 gap-3 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {shown.map((product, i) => (
              <li key={product.id} className="lib-item" style={{ animationDelay: `${Math.min(i, 14) * 40}ms` }}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        )}

        {remaining > 0 && (
          <div className="mt-8 flex justify-center">
            <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="btn btn-outline px-8">
              Afficher {Math.min(remaining, PAGE)} références de plus
            </button>
          </div>
        )}
      </div>
    </>
  );
}
