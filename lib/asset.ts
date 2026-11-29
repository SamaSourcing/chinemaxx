// Préfixe les fichiers de public/ par le chemin de base du déploiement
// (GitHub Pages sert le site sous /chinemaxx).
export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const asset = (path: string) =>
  `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
