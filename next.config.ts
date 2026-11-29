import type { NextConfig } from "next";

// Export statique pour GitHub Pages : pas de serveur, pas d'optimisation d'image à l'exécution.
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: { unoptimized: true },
};

export default nextConfig;
