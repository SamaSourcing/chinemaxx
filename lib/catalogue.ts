// Accès aux données du catalogue. Les données sont des fichiers JSON versionnés
// (data/catalogues/*.json) et les photos sont listées dans public/images/_map.json.
// Tout est chargé au build : aucune requête réseau à l'exécution.
import deshang from "@/data/catalogues/deshang.json";
import fr from "@/data/i18n/fr.json";
import imageMap from "@/public/images/_map.json";

export type Product = {
  id: string;
  name: string;
  category: string;
  subcategory: string | null;
  description: string;
  priority: boolean;
  priceUsd: number;
  // true tant que le prix n'est pas celui du fabricant (voir priceNote du catalogue)
  priceIsEstimate: boolean;
  // Chemins publics des photos (/images/...). Vide si aucune photo n'a été extraite.
  images: string[];
};

type RawProduct = Omit<Product, "images">;

export type Catalogue = {
  catalogue: string;
  label: string;
  priceNote: string;
  products: RawProduct[];
};

const photos = imageMap as Record<string, string[]>;
// Traductions françaises (le JSON de catalogue reste la source d'origine, en anglais).
type Translation = { name: string; description: string };
const translations = fr as Record<string, Translation>;
const t = (id: string, fallback: Translation): Translation => translations[id] ?? fallback;
// Préfixe du sous-chemin GitHub Pages (ex. /chinemaxx). Vide en local.
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

// Liste des catalogues disponibles. DESHANG en premier ; d'autres s'ajoutent ici.
export const catalogues: Catalogue[] = [deshang as Catalogue];

export function getAllProducts(): Product[] {
  return catalogues.flatMap((c) =>
    c.products.map((p) => {
      const text = t(p.id, { name: p.name, description: p.description });
      return {
        ...p,
        name: text.name,
        description: text.description,
        images: (photos[p.id] ?? []).map((file) => `${BASE_PATH}/images/${file}`),
      };
    }),
  );
}

export function getProductById(id: string): Product | undefined {
  return getAllProducts().find((p) => p.id === id);
}

export function getCategories(): string[] {
  return [...new Set(getAllProducts().map((p) => p.category))];
}

export function getPriorityProducts(limit = 6): Product[] {
  return getAllProducts()
    .filter((p) => p.priority)
    .slice(0, limit);
}

// Produits « dans la même gamme » : même sous-catégorie d'abord, puis même catégorie.
// Aucune donnée de ventes n'existe : on ne prétend pas que ces produits sont achetés ensemble.
export function getSimilarProducts(product: Product, limit = 4): Product[] {
  const all = getAllProducts().filter((p) => p.id !== product.id);
  const sameSub = all.filter((p) => p.category === product.category && p.subcategory === product.subcategory);
  const sameCat = all.filter(
    (p) => p.category === product.category && p.subcategory !== product.subcategory,
  );
  return [...sameSub, ...sameCat].slice(0, limit);
}
