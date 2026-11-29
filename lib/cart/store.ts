"use client";
// Magasin client du panier et de la wishlist, persisté dans localStorage.
// useSyncExternalStore évite les incohérences d'hydratation : côté serveur, le panier est vide.

import { useSyncExternalStore } from "react";
import {
  type Cart,
  emptyCart,
  parseStoredCart,
  addToCart,
  setQuantity,
  removeFromCart,
  toggleWishlist,
  moveWishlistToCart,
} from "@/lib/cart/cart";

const STORAGE_KEY = "chinemaxx:cart:v1";
const listeners = new Set<() => void>();

let snapshot: Cart = emptyCart;
let loaded = false;

function readStorage(): Cart {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parseStoredCart(raw ? JSON.parse(raw) : null);
  } catch {
    // localStorage bloqué ou JSON corrompu : on repart d'un panier vide.
    return emptyCart;
  }
}

function writeStorage(cart: Cart) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cart));
  } catch {
    // Stockage plein ou désactivé : le panier reste en mémoire pour la session.
  }
}

function ensureLoaded() {
  if (!loaded && typeof window !== "undefined") {
    loaded = true;
    snapshot = readStorage();
  }
}

function update(next: Cart) {
  snapshot = next;
  writeStorage(next);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  ensureLoaded();
  // Synchronise les onglets ouverts sur le même site.
  const onStorage = (e: StorageEvent) => {
    if (e.key === STORAGE_KEY) {
      snapshot = readStorage();
      listeners.forEach((l) => l());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot(): Cart {
  ensureLoaded();
  return snapshot;
}

function getServerSnapshot(): Cart {
  return emptyCart;
}

export function useCart() {
  const cart = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return {
    cart,
    add: (productId: string, quantity = 1) => update(addToCart(snapshot, productId, quantity)),
    setQty: (productId: string, quantity: number) => update(setQuantity(snapshot, productId, quantity)),
    remove: (productId: string) => update(removeFromCart(snapshot, productId)),
    toggleWish: (productId: string) => update(toggleWishlist(snapshot, productId)),
    moveWishToCart: (productId: string) => update(moveWishlistToCart(snapshot, productId)),
    clear: () => update({ ...snapshot, lines: [] }),
  };
}
