import { describe, expect, it } from "vitest";
import { getAllProducts, getSimilarProducts } from "@/lib/catalogue";

describe("catalogue", () => {
  it("expose 121 produits avec une liste de photos", () => {
    const all = getAllProducts();
    expect(all).toHaveLength(121);
    expect(all.every((p) => Array.isArray(p.images))).toBe(true);
  });

  it("propose des produits similaires sans inclure le produit lui-même", () => {
    const product = getAllProducts()[0];
    const similar = getSimilarProducts(product, 4);
    expect(similar.length).toBeLessThanOrEqual(4);
    expect(similar.find((p) => p.id === product.id)).toBeUndefined();
  });
});
