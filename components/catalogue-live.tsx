"use client";

import { useEffect } from "react";
import { API_ENABLED, fetchActiveProductIds } from "@/lib/api";

// Masque les produits désactivés dans l'administration, même si le site est statique.
export function CatalogueLive({ scope = "catalogue" }: { scope?: "catalogue" | "produit" }) {
  useEffect(() => {
    if (!API_ENABLED) return;
    let cancelled = false;
    fetchActiveProductIds().then((active) => {
      if (!active || cancelled) return;
      for (const el of Array.from(document.querySelectorAll<HTMLElement>("[data-product-id]"))) {
        const id = el.dataset.productId;
        if (id && !active.has(id)) el.style.display = "none";
      }
    });
    return () => {
      cancelled = true;
    };
  }, [scope]);
  return null;
}
