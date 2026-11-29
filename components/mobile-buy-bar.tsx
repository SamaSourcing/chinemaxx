"use client";

import { useCart } from "@/lib/cart/store";
import { formatUsd } from "@/lib/whatsapp/message";

// Barre d'achat collante, mobile uniquement : prix + ajout + devis WhatsApp.
export function MobileBuyBar({
  productId,
  priceUsd,
  priceIsEstimate,
  waLink,
}: {
  productId: string;
  priceUsd: number;
  priceIsEstimate: boolean;
  waLink: string;
}) {
  const { cart, add } = useCart();
  const line = cart.lines.find((l) => l.productId === productId);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-cm-line bg-white/95 px-4 pb-[max(10px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-8px_24px_rgb(0_0_0/0.08)] backdrop-blur md:hidden">
      <div className="flex items-center gap-2.5">
        <div className="min-w-0 flex-1">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-cm-ink-muted">
            {priceIsEstimate ? "Prix indicatif" : "Prix"}
          </p>
          <p className="truncate text-[17px] font-bold leading-tight text-cm-ink">{formatUsd(priceUsd)}</p>
        </div>
        <a
          href={waLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Demander un devis sur WhatsApp"
          className="btn btn-outline size-11 shrink-0 px-0"
        >
          <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
            <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.46 1.32 4.96L2 22l5.25-1.38a9.9 9.9 0 0 0 4.79 1.22h.01c5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2Zm5.8 14.06c-.24.68-1.4 1.3-1.93 1.35-.53.05-1.02.24-3.45-.72-2.93-1.16-4.77-4.2-4.91-4.4-.15-.2-1.17-1.56-1.17-2.97 0-1.41.74-2.11 1-2.4.26-.29.56-.36.75-.36.19 0 .38 0 .55.01.18.01.41-.07.64.49.24.58.81 1.99.88 2.13.07.15.12.32.02.51-.1.19-.15.31-.29.48-.15.17-.31.38-.44.51-.15.15-.3.31-.13.6.17.29.75 1.24 1.61 2.01 1.11.99 2.04 1.3 2.33 1.45.29.15.46.12.63-.07.17-.19.73-.85.93-1.15.19-.29.39-.24.65-.14.27.1 1.68.79 1.97.94.29.15.48.22.55.34.07.13.07.73-.17 1.41Z" />
          </svg>
        </a>
        <button
          type="button"
          onClick={() => add(productId, 1)}
          className="btn btn-primary h-11 min-w-[128px] px-5 text-[14px]"
        >
          {line ? `Dans la liste (${line.quantity})` : "Ajouter"}
        </button>
      </div>
    </div>
  );
}
