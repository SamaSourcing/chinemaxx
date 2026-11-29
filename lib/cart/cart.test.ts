import { describe, expect, it } from "vitest";
import { addToCart, emptyCart, moveWishlistToCart, parseStoredCart, priceLines, setQuantity, toggleWishlist } from "@/lib/cart/cart";

describe("panier", () => {
  it("ajoute un produit puis augmente la quantité sans doublon", () => {
    const c1 = addToCart(emptyCart, "DZDS-504", 1);
    const c2 = addToCart(c1, "DZDS-504", 2);
    expect(c2.lines).toEqual([{ productId: "DZDS-504", quantity: 3 }]);
  });

  it("borne la quantité entre 1 et 99", () => {
    expect(addToCart(emptyCart, "A", 500).lines[0].quantity).toBe(99);
    expect(addToCart(emptyCart, "A", 0).lines[0].quantity).toBe(1);
  });

  it("une quantité de 0 retire la ligne", () => {
    const c = setQuantity(addToCart(emptyCart, "A", 2), "A", 0);
    expect(c.lines).toHaveLength(0);
  });

  it("déplace un favori vers le panier", () => {
    const wished = toggleWishlist(emptyCart, "B");
    const moved = moveWishlistToCart(wished, "B");
    expect(moved.wishlist).toEqual([]);
    expect(moved.lines).toEqual([{ productId: "B", quantity: 1 }]);
  });

  it("calcule sous-totaux et total et ignore les produits inconnus", () => {
    const cart = addToCart(addToCart(addToCart(emptyCart, "A", 2), "B", 1), "GHOST", 3);
    const lookup = (id: string) =>
      id === "A" ? { name: "Alpha", priceUsd: 100 } : id === "B" ? { name: "Beta", priceUsd: 50 } : undefined;
    const priced = priceLines(cart, lookup);
    expect(priced.lines.map((l) => l.subtotalUsd)).toEqual([200, 50]);
    expect(priced.totalUsd).toBe(250);
  });

  it("rejette un stockage corrompu et repart d'un panier vide", () => {
    expect(parseStoredCart("pas un objet")).toEqual(emptyCart);
    expect(parseStoredCart({ lines: [{ productId: 1 }], wishlist: [42] })).toEqual(emptyCart);
  });
});
