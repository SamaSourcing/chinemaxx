import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToCart } from "@/components/add-to-cart";
import { ProductCard } from "@/components/product-card";
import { ProductGallery } from "@/components/product-gallery";
import { getAllProducts, getProductById, getSimilarProducts } from "@/lib/catalogue";
import { formatUsd } from "@/lib/whatsapp/message";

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

  return (
    <>
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-2">
        <ProductGallery images={product.images} alt={product.name} fallbackLabel={product.id} />

        <div className="flex flex-col gap-5">
          <nav aria-label="Fil d'Ariane" className="text-sm text-cm-ink-muted">
            <Link href="/catalogue/" className="underline">Catalogue</Link> / {product.category}
          </nav>

          <h1 className="font-display text-3xl font-bold leading-tight">{product.name}</h1>

          <p className="text-2xl font-semibold text-cm-accent">
            {formatUsd(product.priceUsd)}
            {product.priceIsEstimate && (
              <span className="ml-2 align-middle text-sm font-normal text-cm-ink-muted">
                estimation, confirmée par notre équipe
              </span>
            )}
          </p>

          <AddToCart productId={product.id} />

          <details className="rounded-xl border border-cm-line bg-cm-surface p-4" open>
            <summary className="cursor-pointer font-semibold">Description</summary>
            <p className="mt-2 text-cm-ink-muted">{product.description}</p>
          </details>

          <details className="rounded-xl border border-cm-line bg-cm-surface p-4">
            <summary className="cursor-pointer font-semibold">Spécifications</summary>
            <p className="mt-2 text-sm text-cm-ink-muted">
              Fiche technique complète disponible sur demande via WhatsApp, avec le catalogue PDF.
            </p>
          </details>
        </div>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="similaires" className="mx-auto max-w-6xl px-4 py-10">
          <h2 id="similaires" className="font-display mb-6 text-2xl font-bold">
            Dans la même gamme
          </h2>
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {similar.map((p) => (
              <li key={p.id}>
                <ProductCard product={p} />
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
