"use client";

import { useCart } from "@/lib/cart/store";

// Boutons « Ajouter à la liste » et « Sauvegarder » de la fiche produit.
// Hauteur 48 px et largeur pleine sur mobile : zone du pouce, cible ≥ 44 px.
export function AddToCart({ productId }: { productId: string }) {
  const { cart, add, toggleWish } = useCart();
  const line = cart.lines.find((l) => l.productId === productId);
  const saved = cart.wishlist.includes(productId);

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => add(productId, 1)}
        className="min-h-12 flex-1 rounded-xl bg-cm-accent px-5 font-semibold text-white transition-colors hover:bg-cm-accent-hover"
      >
        {line ? `Dans votre liste (${line.quantity}) — ajouter encore` : "Ajouter à ma liste"}
      </button>
      <button
        type="button"
        onClick={() => toggleWish(productId)}
        aria-pressed={saved}
        className="min-h-12 rounded-xl border border-cm-line bg-cm-surface px-5 font-medium transition-colors hover:border-cm-ink"
      >
        {saved ? "Retirer des favoris" : "Sauvegarder"}
      </button>
    </div>
  );
}
