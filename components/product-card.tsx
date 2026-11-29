import Link from "next/link";
import type { Product } from "@/lib/catalogue";
import { formatUsd } from "@/lib/whatsapp/message";

// Carte produit. Image : placeholder tant que les photos ne sont pas fournies (voir PRD, questions ouvertes).
export function ProductCard({ product }: { product: Product }) {
  return (
    <Link
      href={`/produit/${product.id}/`}
      className="group flex flex-col overflow-hidden rounded-[16px] border border-cm-line bg-cm-surface shadow-[0_1px_2px_rgb(0_0_0/0.06)] transition-shadow duration-200 hover:shadow-[0_8px_24px_rgb(0_0_0/0.08)] focus-visible:outline-2 focus-visible:outline-cm-accent"
    >
      <div className="relative aspect-square bg-cm-paper" aria-hidden>
        <div className="absolute inset-0 flex items-center justify-center p-6 text-center">
          <span className="font-display text-2xl font-bold text-cm-ink/20">{product.id}</span>
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="text-xs uppercase tracking-wide text-cm-ink-muted">{product.category}</p>
        <h3 className="line-clamp-2 text-base font-semibold leading-snug">{product.name}</h3>
        <p className="mt-auto text-lg font-semibold text-cm-accent">
          {formatUsd(product.priceUsd)}
          {product.priceIsEstimate && (
            <span className="ml-2 align-middle text-xs font-normal text-cm-ink-muted">estimation</span>
          )}
        </p>
      </div>
    </Link>
  );
}
