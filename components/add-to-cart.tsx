"use client";

import { useCart } from "@/lib/cart/store";

// Boutons « Ajouter à la liste » et « Sauvegarder » de la fiche produit.
export function AddToCart({ productId }: { productId: string }) {
  const { cart, add, toggleWish } = useCart();
  const line = cart.lines.find((l) => l.productId === productId);
  const saved = cart.wishlist.includes(productId);

  return (
    <div className="flex flex-col gap-3 sm:flex-row">
      <button
        type="button"
        onClick={() => add(productId, 1)}
        className="btn btn-primary h-12 flex-1 px-6 text-[15px]"
      >
        {line ? `Dans votre liste (${line.quantity}) — ajouter encore` : "Ajouter à ma liste"}
      </button>
      <button
        type="button"
        onClick={() => toggleWish(productId)}
        aria-pressed={saved}
        className="btn btn-outline h-12 px-5"
      >
        {saved ? "Retirer des favoris" : "Sauvegarder"}
      </button>
    </div>
  );
}
