import type { Metadata } from "next";
import Link from "next/link";
import { CatalogueLive } from "@/components/catalogue-live";
import { CatalogueBrowser } from "@/components/catalogue-browser";
import { getAllProducts, getCategories } from "@/lib/catalogue";

export const metadata: Metadata = {
  title: "Catalogue",
  description:
    "Catalogue ChineMaxx : tracteurs, engins de chantier, machines à briques, camions, levage, motos, groupes électrogènes. 121 références, prix indicatifs en USD, devis sous 24 h.",
};

export default function CataloguePage() {
  const products = getAllProducts();
  const categories = getCategories();

  return (
    <>
      <CatalogueLive />
      <div className="border-b border-cm-line bg-[#f5f5f5]">
        <div className="container-cm py-9 md:py-12">
          <nav aria-label="Fil d'Ariane" className="text-[12px] text-cm-ink-muted">
            <Link href="/" className="hover:text-cm-accent">
              Accueil
            </Link>
            <span className="mx-2 text-cm-line">/</span>
            <span className="text-cm-ink">Catalogue</span>
          </nav>

          <h1 className="mt-3 text-3xl md:text-[40px]">Catalogue</h1>
          <p className="mt-3 max-w-2xl text-[14px] leading-relaxed text-cm-ink-muted">
            {products.length} références réparties en {categories.length} familles. Chaque fiche donne la photo, la
            description et le prix indicatif ; la liste se construit au fil de la visite.
          </p>
          <Link
            href="/nos-gammes/"
            className="mt-4 inline-block text-[12px] font-bold uppercase tracking-wide text-cm-ink underline decoration-cm-accent decoration-2 underline-offset-4 hover:text-cm-accent"
          >
            Voir les familles
          </Link>
        </div>
      </div>

      <CatalogueBrowser products={products} categories={categories} />
    </>
  );
}
