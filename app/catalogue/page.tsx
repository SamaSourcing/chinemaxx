import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueLive } from "@/components/catalogue-live";
import { ProductCard } from "@/components/product-card";
import { categoryLabel, categorySlug } from "@/lib/category-labels";
import { getAllProducts, getCategories } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Catalogue" };

const slug = categorySlug;

export default function CataloguePage() {
  const products = getAllProducts();
  const categories = getCategories();

  return (
    <>
      <CatalogueLive />
      <div className="border-b border-cm-line bg-[#f5f5f5]">
        <div className="container-cm py-10 md:py-12">
          <nav aria-label="Fil d'Ariane" className="text-[12px] text-cm-ink-muted">
            <Link href="/" className="hover:text-cm-accent">Accueil</Link>
            <span className="mx-2 text-cm-line">/</span>
            <span className="text-cm-ink">Catalogue</span>
          </nav>
          <h1 className="mt-3 text-3xl md:text-[40px]">Catalogue</h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-cm-ink-muted">
            {products.length} références réparties en {categories.length} familles. Les prix marqués « indicatif » sont
            des estimations, confirmées par notre équipe après demande de devis.
          </p>
        </div>
      </div>

      <div className="sticky top-[116px] z-20 border-b border-cm-line bg-white/95 backdrop-blur">
        <div className="container-cm flex gap-2 overflow-x-auto py-3">
          {categories.map((c) => (
            <a
              key={c}
              href={`#${slug(c)}`}
              className="shrink-0 rounded-[3px] border border-cm-line px-3 py-2 text-[11px] font-bold uppercase tracking-wide text-cm-ink-muted transition-colors hover:border-cm-ink hover:text-cm-ink"
            >
              {categoryLabel(c)}
            </a>
          ))}
        </div>
      </div>
      <div className="container-cm py-10 md:py-14">
        {categories.map((c) => {
          const items = products.filter((p) => p.category === c);
          return (
            <section key={c} id={slug(c)} aria-labelledby={`h-${slug(c)}`} className="mb-14 scroll-mt-44 last:mb-0">
              <div className="flex flex-wrap items-baseline justify-between gap-2 border-b border-cm-line pb-3">
                <h2 id={`h-${slug(c)}`} className="text-xl md:text-2xl">
                  {categoryLabel(c)}
                </h2>
                <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-cm-ink-muted">
                  {items.length} référence{items.length > 1 ? "s" : ""}
                </p>
              </div>
              <ul className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                {items.map((p) => (
                  <li key={p.id}>
                    <ProductCard product={p} />
                  </li>
                ))}
              </ul>
            </section>
          );
        })}
      </div>
    </>
  );
}
