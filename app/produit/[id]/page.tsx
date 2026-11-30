import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { MobileBuyBar } from "@/components/mobile-buy-bar";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { getAllProducts, getProductById, getSimilarProducts } from "@/lib/catalogue";
import { categoryLabel, categorySlug, subcategoryLabel } from "@/lib/category-labels";
import { buildMessage, buildWhatsAppLink, formatUsd, SITE_ORIGIN } from "@/lib/whatsapp/message";

// Export statique : une page par produit, générée au build.
export function generateStaticParams() {
  return getAllProducts().map((p) => ({ id: p.id }));
}

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const product = getProductById(decodeURIComponent(id));
  return { title: product ? product.name : "Produit introuvable" };
}

export default async function ProductPage({ params }: Props) {
  const { id } = await params;
  const product = getProductById(decodeURIComponent(id));
  if (!product) notFound();

  const similar = getSimilarProducts(product, 4);
  const waLink = buildWhatsAppLink(
    buildMessage(
      [
        {
          productId: product.id,
          name: product.name,
          quantity: 1,
          unitPriceUsd: product.priceUsd,
          subtotalUsd: product.priceUsd,
        },
      ],
      product.priceUsd,
      { origin: SITE_ORIGIN, estimatedPrices: product.priceIsEstimate },
    ),
  );

  return (
    <>
      <div className="border-b border-cm-line bg-[#f5f5f5]">
        <div className="container-cm py-4">
          <nav aria-label="Fil d'Ariane" className="flex flex-wrap items-center gap-2 text-[12px] text-cm-ink-muted">
            <Link href="/" className="hover:text-cm-accent">Accueil</Link>
            <span className="text-cm-line">/</span>
            <Link href="/catalogue/" className="hover:text-cm-accent">Catalogue</Link>
            <span className="text-cm-line">/</span>
            <Link href={`/catalogue/#${categorySlug(product.category)}`} className="hover:text-cm-accent">
              {categoryLabel(product.category)}
            </Link>
            <span className="text-cm-line">/</span>
            <span className="text-cm-ink">{product.name}</span>
          </nav>
        </div>
      </div>

      <div className="container-cm grid gap-10 py-10 lg:grid-cols-2 lg:gap-14 lg:py-14">
        <ProductGallery images={product.images} alt={product.name} fallbackLabel={product.id} />

        <div className="flex flex-col">
          <p className="eyebrow">{subcategoryLabel(product.subcategory, product.category)}</p>
          <h1 className="mt-3 text-3xl leading-tight md:text-[38px]">{product.name}</h1>

          {/* Sur téléphone, la description vient juste sous le titre ; sur ordinateur, elle reste en accordéon. */}
          <p className="mt-3 text-[14px] leading-relaxed text-cm-ink-muted md:hidden">{product.description}</p>

          <div className="mt-6 border border-cm-line bg-[#f5f5f5] p-5">
            <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-cm-ink-muted">
              {product.priceIsEstimate ? "Prix indicatif" : "Prix"}
            </p>
            <p className="mt-1 flex items-baseline gap-2">
              <span className="text-[32px] font-bold leading-none text-cm-ink">{formatUsd(product.priceUsd)}</span>
              <span className="text-[12px] text-cm-ink-muted">/ unité</span>
            </p>
            {product.priceIsEstimate && (
              <p className="mt-2 text-[12px] leading-relaxed text-cm-ink-muted">
                Estimation de marché — le tarif final est confirmé par notre équipe après demande de devis.
              </p>
            )}
          </div>

          <div className="mt-5">
            <AddToCart productId={product.id} />
          </div>

          <a href={waLink} target="_blank" rel="noopener noreferrer" className="btn btn-outline mt-3 w-full">
            Demander un devis sur WhatsApp
          </a>

          <ul className="mt-6 grid gap-2.5 border-t border-cm-line pt-6 text-[13px]">
            {[
              "Réponse sous 24 h ouvrées",
              "Expédition maritime ou aérienne, suivi inclus",
              "Documentation export et pièces détachées",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-cm-ink">
                <svg
                  viewBox="0 0 24 24"
                  className="mt-0.5 size-4 shrink-0 text-cm-accent"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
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

          <div className="mt-7 border-t border-cm-line">
            <details open className="group hidden border-b border-cm-line py-4 md:block">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-cm-ink">
                Description
                <span aria-hidden className="text-cm-ink-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[14px] leading-relaxed text-cm-ink-muted">{product.description}</p>
            </details>

            <details className="group border-b border-cm-line py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-cm-ink">
                Spécifications
                <span aria-hidden className="text-cm-ink-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[14px] leading-relaxed text-cm-ink-muted">
                Fiche technique complète disponible sur demande via WhatsApp, avec le catalogue PDF du fabricant.
              </p>
            </details>

            <details className="group border-b border-cm-line py-4">
              <summary className="flex cursor-pointer list-none items-center justify-between text-[14px] font-bold text-cm-ink">
                Livraison &amp; délais
                <span aria-hidden className="text-cm-ink-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 text-[14px] leading-relaxed text-cm-ink-muted">
                Délai indicatif de 7 à 15 jours après confirmation, selon l&apos;origine et le mode d&apos;expédition.
                Les frais de transport sont chiffrés dans le devis.
              </p>
            </details>
          </div>
        </div>
      </div>

      <div aria-hidden className="h-24 md:hidden" />

      <MobileBuyBar
        productId={product.id}
        priceUsd={product.priceUsd}
        priceIsEstimate={product.priceIsEstimate}
        waLink={waLink}
      />

      {similar.length > 0 && (
        <section aria-labelledby="similaires" className="border-t border-cm-line bg-[#f5f5f5] py-12 md:py-16">
          <div className="container-cm">
            <div className="border-b border-cm-line pb-4">
              <p className="eyebrow">Même gamme</p>
              <h2 id="similaires" className="mt-2 text-2xl">Références proches</h2>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-4">
              {similar.map((p) => (
                <li key={p.id}>
                  <ProductCard product={p} />
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}
    </>
  );
}
