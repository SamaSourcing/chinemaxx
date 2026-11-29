"use client";

import Link from "next/link";
import { useCart } from "@/lib/cart/store";
import { getProductById } from "@/lib/catalogue";
import { priceLines } from "@/lib/cart/cart";
import { buildMessage, buildWhatsAppLink, formatUsd } from "@/lib/whatsapp/message";
import { useEffect, useMemo, useState } from "react";

// Liste (panier), wishlist et prévisualisation du message WhatsApp.
export function CartView() {
  const { cart, setQty, remove, toggleWish, moveWishToCart } = useCart();
  const [showPreview, setShowPreview] = useState(false);

  // L'origine n'est connue que dans le navigateur : on la lit à l'intérieur du composant,
  // pas au chargement du module (où window n'existe pas pendant le prérendu statique).
  const [origin, setOrigin] = useState("");
  useEffect(() => setOrigin(window.location.origin), []);

  const priced = useMemo(
    () =>
      priceLines(cart, (id) => {
        const p = getProductById(id);
        return p ? { name: p.name, priceUsd: p.priceUsd } : undefined;
      }),
    [cart],
  );
  const estimatedPrices = priced.lines.some((l) => getProductById(l.productId)?.priceIsEstimate);
  const message = useMemo(
    () =>
      buildMessage(priced.lines, priced.totalUsd, (id) => `${origin}/images/${id}.webp`, {
        estimatedPrices,
      }),
    [priced, origin, estimatedPrices],
  );
  const waLink = buildWhatsAppLink(message);

  const wishProducts = cart.wishlist
    .map((id) => getProductById(id))
    .filter((p): p is NonNullable<typeof p> => !!p);

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_360px]">
      <section aria-labelledby="titre-liste" className="flex flex-col gap-4">
        <h1 id="titre-liste" className="font-display text-3xl font-bold">
          Ma liste
        </h1>

        {priced.lines.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-cm-line bg-cm-surface p-8 text-center">
            <p className="font-medium">Votre liste est vide.</p>
            <p className="mt-1 text-sm text-cm-ink-muted">Ajoutez des produits depuis le catalogue.</p>
            <Link
              href="/catalogue/"
              className="mt-4 inline-flex min-h-11 items-center rounded-xl bg-cm-accent px-5 font-semibold text-white"
            >
              Voir le catalogue
            </Link>
          </div>
        ) : (
          <ul className="flex flex-col divide-y divide-cm-line rounded-2xl border border-cm-line bg-cm-surface">
            {priced.lines.map((line) => (
              <li key={line.productId} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
                <div className="flex-1">
                  <p className="font-semibold">{line.name}</p>
                  <p className="text-sm text-cm-ink-muted">
                    {formatUsd(line.unitPriceUsd)} / unité · sous-total {formatUsd(line.subtotalUsd)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    aria-label={`Diminuer la quantité de ${line.name}`}
                    onClick={() => setQty(line.productId, line.quantity - 1)}
                    className="size-11 rounded-lg border border-cm-line"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-semibold tabular-nums" aria-live="polite">
                    {line.quantity}
                  </span>
                  <button
                    type="button"
                    aria-label={`Augmenter la quantité de ${line.name}`}
                    onClick={() => setQty(line.productId, line.quantity + 1)}
                    className="size-11 rounded-lg border border-cm-line"
                  >
                    +
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(line.productId)}
                    className="ml-2 min-h-11 px-2 text-sm text-cm-danger underline"
                  >
                    Retirer
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}

        {wishProducts.length > 0 && (
          <section aria-labelledby="titre-favoris" className="mt-6 flex flex-col gap-3">
            <h2 id="titre-favoris" className="text-lg font-semibold">
              Favoris
            </h2>
            <ul className="flex flex-col divide-y divide-cm-line rounded-2xl border border-cm-line bg-cm-surface">
              {wishProducts.map((p) => (
                <li key={p.id} className="flex items-center gap-3 p-4">
                  <span className="flex-1 font-medium">{p.name}</span>
                  <button
                    type="button"
                    onClick={() => moveWishToCart(p.id)}
                    className="min-h-11 rounded-lg px-3 text-sm font-medium text-cm-accent"
                  >
                    Ajouter à ma liste
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWish(p.id)}
                    className="min-h-11 px-2 text-sm text-cm-ink-muted underline"
                  >
                    Retirer
                  </button>
                </li>
              ))}
            </ul>
          </section>
        )}
      </section>

      <aside aria-labelledby="titre-envoi" className="flex h-fit flex-col gap-4 rounded-2xl border border-cm-line bg-cm-surface p-5 lg:sticky lg:top-24">
        <h2 id="titre-envoi" className="text-lg font-semibold">
          Envoyer à notre équipe
        </h2>
        <div className="flex items-baseline justify-between">
          <span className="text-cm-ink-muted">Total général</span>
          <span className="font-display text-2xl font-bold tabular-nums">{formatUsd(priced.totalUsd)}</span>
        </div>
        {estimatedPrices && (
          <p className="text-xs text-cm-ink-muted">Prix estimés : notre équipe confirme le tarif final.</p>
        )}

        <button
          type="button"
          onClick={() => setShowPreview((v) => !v)}
          aria-expanded={showPreview}
          disabled={priced.lines.length === 0}
          className="min-h-11 rounded-xl border border-cm-line px-4 font-medium disabled:opacity-50"
        >
          {showPreview ? "Masquer le message" : "Prévisualiser le message"}
        </button>

        {showPreview && (
          <pre className="max-h-64 overflow-auto whitespace-pre-wrap rounded-xl bg-cm-paper p-3 text-xs leading-relaxed">
            {message}
          </pre>
        )}

        <a
          href={priced.lines.length === 0 ? undefined : waLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={priced.lines.length === 0}
          className={`flex min-h-12 items-center justify-center rounded-xl bg-[#25D366] px-4 font-semibold text-white ${
            priced.lines.length === 0 ? "pointer-events-none opacity-50" : ""
          }`}
        >
          Envoyer sur WhatsApp
        </a>
        <p className="text-xs text-cm-ink-muted">
          Aucun paiement en ligne. Un membre de notre équipe prend le relais sur WhatsApp.
        </p>
      </aside>
    </div>
  );
}
