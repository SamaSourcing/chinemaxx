import Link from "next/link";
import type { Product } from "@/lib/catalogue";
import { subcategoryLabel } from "@/lib/category-labels";
import { formatUsd } from "@/lib/whatsapp/message";

export function ProductCard({ product }: { product: Product }) {
  const image = product.images[0];

  return (
    <Link
      data-product-id={product.id}
      href={`/produit/${product.id}/`}
      className="group flex h-full flex-col overflow-hidden rounded-[4px] border border-cm-line bg-white transition duration-200 hover:border-cm-ink/40 hover:shadow-[0_10px_24px_rgb(0_0_0/0.08)]"
    >
      <div className="relative aspect-square overflow-hidden bg-cm-panel">
        {image ? (
          <img
            src={image}
            alt={product.name}
            loading="lazy"
            className="size-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center px-4 text-center text-[13px] font-semibold text-cm-ink-muted">
            {product.id}
          </span>
        )}
        {product.priceIsEstimate && (
          <span className="absolute left-2 top-2 bg-white/90 px-2 py-1 text-[10px] font-bold uppercase tracking-wide text-cm-ink-muted">
            Prix indicatif
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-cm-line p-4">
        <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-cm-ink-muted">
          {subcategoryLabel(product.subcategory, product.category)}
        </p>
        <h3 className="line-clamp-2 text-[15px] font-bold leading-snug text-cm-ink group-hover:text-cm-accent">
          {product.name}
        </h3>
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <p className="whitespace-nowrap text-[15px] font-bold tabular-nums text-cm-ink sm:text-[17px]">
            {formatUsd(product.priceUsd)}
          </p>
          <span className="shrink-0 text-[10px] font-bold uppercase tracking-wide text-cm-ink-muted group-hover:text-cm-accent">
            Voir →
          </span>
        </div>
      </div>
    </Link>
  );
}
