import type { Metadata } from "next";
import { ProductCard } from "@/components/product-card";
import { getAllProducts, getCategories } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Catalogue" };

export default function CataloguePage() {
  const products = getAllProducts();
  const categories = getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <header className="mb-8">
        <h1 className="font-display text-3xl font-bold">Catalogue</h1>
        <p className="mt-2 text-cm-ink-muted">
          {products.length} références. Les prix marqués « estimation » sont à confirmer.
        </p>
      </header>

      <nav aria-label="Catégories" className="mb-8 flex gap-2 overflow-x-auto pb-2">
        {categories.map((c) => (
          <a
            key={c}
            href={`#${c.toLowerCase().replace(/\s+/g, "-")}`}
            className="min-h-11 shrink-0 rounded-full border border-cm-line bg-cm-surface px-4 py-2.5 text-sm font-medium hover:border-cm-accent"
          >
            {c}
          </a>
        ))}
      </nav>

      {categories.map((c) => (
        <section key={c} id={c.toLowerCase().replace(/\s+/g, "-")} aria-labelledby={`h-${c}`} className="mb-12 scroll-mt-24">
          <h2 id={`h-${c}`} className="font-display mb-4 text-2xl font-bold">
            {c}
          </h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {products
              .filter((p) => p.category === c)
              .map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
