import { asset } from "@/lib/asset";
import Link from "next/link";
import { CategoryTiles, type CategoryTile } from "@/components/category-tiles";
import { HighlightsRow } from "@/components/highlights-row";
import { ProductCard } from "@/components/product-card";
import { SiteHero } from "@/components/site-hero";
import { getAllProducts, getCategories, getPriorityProducts } from "@/lib/catalogue";
import { categoryLabel, categorySlug, categoryTile } from "@/lib/category-labels";
import { buildWhatsAppLink } from "@/lib/whatsapp/message";

const WA = buildWhatsAppLink("Bonjour ChineMaxx, je souhaite un devis pour du matériel.");

export default function HomePage() {
  const all = getAllProducts();
  const featured = getPriorityProducts(8);

  const tiles: CategoryTile[] = getCategories().map((category) => {
    const products = all.filter((p) => p.category === category);
    const withImage = products.find((p) => p.images.length > 0);
    return {
      name: categoryLabel(category),
      slug: categorySlug(category),
      count: products.length,
      image: categoryTile(category) ?? withImage?.images[0],
    };
  });

  return (
    <>
      <SiteHero />
      <HighlightsRow />
      <CategoryTiles tiles={tiles} />

      <section id="approche" className="scroll-mt-32 border-t border-cm-line bg-[#f5f5f5] py-14 md:py-20">
        <div className="container-cm grid items-center gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="relative">
            <div className="overflow-hidden rounded-[4px] border border-cm-line bg-white">
              <img
                src={asset("/images/howo-dump-truck-1.jpg")}
                alt="Gamme de camions HOWO bennes, citernes et porteurs"
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
            </div>
            <div className="absolute -bottom-6 right-4 hidden bg-cm-dark px-6 py-5 text-white sm:block">
              <p className="text-[26px] font-bold leading-none">130+</p>
              <p className="mt-1 text-[11px] uppercase tracking-[0.14em] text-white/60">Références au catalogue</p>
            </div>
          </div>

          <div>
            <p className="eyebrow">Notre approche</p>
            <h2 className="section-title mt-2 max-w-lg">Un approvisionnement direct, sans intermédiaire</h2>
            <p className="mt-4 max-w-xl text-[15px] leading-relaxed">
              Nous travaillons avec un réseau de fabricants chinois sélectionnés. Chaque référence est vérifiée avant
              d&apos;entrer au catalogue, et chaque demande est chiffrée par une personne de l&apos;équipe — pas par un
              formulaire automatique.
            </p>

            <ul className="mt-6 space-y-3">
              {[
                "Prix à la source, sans marge cachée",
                "Fiches techniques et photos réelles sur demande",
                "Contrôle qualité et documentation export",
              ].map((item) => (
                <li key={item} className="flex items-start gap-3 text-[14px] text-cm-ink">
                  <svg
                    viewBox="0 0 24 24"
                    className="mt-0.5 size-5 shrink-0 text-cm-accent"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M20 6L9 17l-5-5" />
                  </svg>
                  {item}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/catalogue/" className="btn btn-primary">
                Composer ma liste
              </Link>
              <a href={WA} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                Nous écrire
              </a>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="phares" className="bg-white py-14 md:py-20">
        <div className="container-cm">
          <div className="flex flex-wrap items-end justify-between gap-4 border-b border-cm-line pb-5">
            <div>
              <p className="eyebrow">Références phares</p>
              <h2 id="phares" className="section-title mt-2">Sélection du moment</h2>
            </div>
            <Link
              href="/catalogue/"
              className="text-[13px] font-bold uppercase tracking-wide text-cm-ink underline decoration-cm-accent decoration-2 underline-offset-4 hover:text-cm-accent"
            >
              Tout voir
            </Link>
          </div>

          <ul className="mt-8 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {featured.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="contact" className="scroll-mt-32 bg-cm-dark py-14 text-white md:py-16">
        <div className="container-cm grid items-center gap-8 md:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-cm-accent">
              <span aria-hidden className="h-[3px] w-8 bg-cm-accent" />
              Prêt à démarrer
            </p>
            <h2 className="mt-3 max-w-xl text-2xl text-white md:text-[32px]">
              Vous avez déjà une liste ? Envoyez-la nous.
            </h2>
            <p className="mt-3 max-w-xl text-[15px] text-white/70">
              Un membre de l&apos;équipe chiffre vos références et revient vers vous sous 24 h ouvrées avec un devis
              détaillé. Aucun paiement en ligne.
            </p>
          </div>
          <div className="flex flex-col gap-3 md:items-end">
            <a href={WA} target="_blank" rel="noopener noreferrer" className="btn btn-primary w-full md:w-auto">
              Envoyer ma liste sur WhatsApp
            </a>
            <Link href="/catalogue/" className="btn btn-on-dark w-full md:w-auto">
              Parcourir le catalogue
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
