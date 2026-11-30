import type { Metadata } from "next";
import Link from "next/link";
import { getAllProducts, getCategories } from "@/lib/catalogue";
import { CATEGORY_INTRO, categoryLabel, categorySlug, categoryTile } from "@/lib/category-labels";

export const metadata: Metadata = {
  title: "Nos gammes",
  description:
    "Les 8 familles du catalogue ChineMaxx : matériel agricole, engins de chantier, machines à briques, camions, levage, motos, groupes électrogènes et équipements divers.",
};

export default function NosGammesPage() {
  const products = getAllProducts();
  const categories = getCategories();

  return (
    <>
      <div className="border-b border-cm-line bg-[#f5f5f5]">
        <div className="container-cm py-9 md:py-14">
          <nav aria-label="Fil d'Ariane" className="text-[12px] text-cm-ink-muted">
            <Link href="/" className="hover:text-cm-accent">
              Accueil
            </Link>
            <span className="mx-2 text-cm-line">/</span>
            <span className="text-cm-ink">Nos gammes</span>
          </nav>
          <h1 className="mt-3 text-3xl md:text-[42px]">Nos gammes</h1>
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-cm-ink-muted">
            {categories.length} familles, {products.length} références. Choisissez une gamme pour ouvrir le catalogue
            déjà filtré, ou composez une liste avec plusieurs machines de familles différentes : le devis est global.
          </p>
        </div>
      </div>

      <div className="container-cm py-10 md:py-14">
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {categories.map((category) => {
            const items = products.filter((p) => p.category === category);
            const slug = categorySlug(category);
            const image = categoryTile(category) ?? items.find((p) => p.images.length)?.images[0];
            return (
              <li key={category}>
                <Link
                  href={`/catalogue/?f=${slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-cm-line bg-white transition duration-200 hover:-translate-y-0.5 hover:border-cm-ink/40 hover:shadow-[0_14px_30px_rgb(0_0_0/0.08)]"
                >
                  <div className="relative aspect-[16/10] overflow-hidden bg-cm-panel">
                    {image ? (
                      <img
                        src={image}
                        alt=""
                        loading="lazy"
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                      />
                    ) : null}
                    <span className="absolute left-0 top-0 bg-cm-ink/85 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-white">
                      {items.length} référence{items.length > 1 ? "s" : ""}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-5">
                    <h2 className="text-[20px] leading-tight">{categoryLabel(category)}</h2>
                    <p className="mt-2 flex-1 text-[13px] leading-relaxed text-cm-ink-muted">
                      {CATEGORY_INTRO[category] ?? "Sélection de matériel vérifié chez les fabricants."}
                    </p>
                    <span className="mt-4 text-[12px] font-bold uppercase tracking-wide text-cm-accent">
                      Ouvrir la gamme →
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10 flex flex-col items-start gap-3 border-t border-cm-line pt-8 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-[14px] text-cm-ink-muted">
            Une machine qui n&apos;est pas au catalogue ? Nous la cherchons chez nos fabricants.
          </p>
          <Link href="/catalogue/" className="btn btn-primary">
            Voir tout le catalogue
          </Link>
        </div>
      </div>
    </>
  );
}
