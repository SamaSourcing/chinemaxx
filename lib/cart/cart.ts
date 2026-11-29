// Logique pure du panier et de la wishlist. Aucune dépendance React ici : facile à tester.

export type CartLine = {
  productId: string;
  quantity: number;
};

export type Cart = {
  lines: CartLine[];
  wishlist: string[];
};

export const emptyCart: Cart = { lines: [], wishlist: [] };

// Ajoute un produit ou augmente sa quantité. Quantité bornée entre 1 et 99.
export function addToCart(cart: Cart, productId: string, quantity = 1): Cart {
  const q = clampQuantity(quantity);
  const existing = cart.lines.find((l) => l.productId === productId);
  if (!existing) {
    return { ...cart, lines: [...cart.lines, { productId, quantity: q }] };
  }
  return {
    ...cart,
    lines: cart.lines.map((l) =>
      l.productId === productId
        ? { ...l, quantity: clampQuantity(l.quantity + q) }
        : l,
    ),
  };
}

// Fixe la quantité exacte. Une quantité de 0 retire la ligne.
export function setQuantity(cart: Cart, productId: string, quantity: number): Cart {
  if (quantity <= 0) return removeFromCart(cart, productId);
  return {
    ...cart,
    lines: cart.lines.map((l) =>
      l.productId === productId ? { ...l, quantity: clampQuantity(quantity) } : l,
    ),
  };
}

export function removeFromCart(cart: Cart, productId: string): Cart {
  return { ...cart, lines: cart.lines.filter((l) => l.productId !== productId) };
}

export function toggleWishlist(cart: Cart, productId: string): Cart {
  const inList = cart.wishlist.includes(productId);
  return {
    ...cart,
    wishlist: inList
      ? cart.wishlist.filter((id) => id !== productId)
      : [...cart.wishlist, productId],
  };
}

// Déplace un article de la wishlist vers le panier.
export function moveWishlistToCart(cart: Cart, productId: string): Cart {
  const withItem = addToCart(cart, productId, 1);
  return { ...withItem, wishlist: withItem.wishlist.filter((id) => id !== productId) };
}

export function clampQuantity(quantity: number): number {
  if (!Number.isFinite(quantity)) return 1;
  return Math.min(99, Math.max(1, Math.floor(quantity)));
}

// Vérifie qu'un objet lu depuis localStorage a la bonne forme ; sinon panier vide.
export function parseStoredCart(raw: unknown): Cart {
  if (!raw || typeof raw !== "object") return emptyCart;
  const candidate = raw as Partial<Cart>;
  const lines = Array.isArray(candidate.lines)
    ? candidate.lines.filter(
        (l): l is CartLine =>
          !!l &&
          typeof l.productId === "string" &&
          typeof l.quantity === "number",
      )
    : [];
  const wishlist = Array.isArray(candidate.wishlist)
    ? candidate.wishlist.filter((id): id is string => typeof id === "string")
    : [];
  return {
    lines: lines.map((l) => ({ productId: l.productId, quantity: clampQuantity(l.quantity) })),
    wishlist,
  };
}

// Totaux à partir d'un tableau de produits résolus par identifiant.
export type PricedLine = {
  productId: string;
  name: string;
  quantity: number;
  unitPriceUsd: number;
  subtotalUsd: number;
};

export function priceLines(
  cart: Cart,
  lookup: (id: string) => { name: string; priceUsd: number } | undefined,
): { lines: PricedLine[]; totalUsd: number } {
  const lines: PricedLine[] = [];
  for (const line of cart.lines) {
    const product = lookup(line.productId);
    if (!product) continue; // produit retiré du catalogue : ignoré
    const subtotal = product.priceUsd * line.quantity;
    lines.push({
      productId: line.productId,
      name: product.name,
      quantity: line.quantity,
      unitPriceUsd: product.priceUsd,
      subtotalUsd: subtotal,
    });
  }
  const totalUsd = lines.reduce((sum, l) => sum + l.subtotalUsd, 0);
  return { lines, totalUsd };
}
