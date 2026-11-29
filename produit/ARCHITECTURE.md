# Architecture — ChineMaxx

## Spine

- **Framework** : Next.js 15 (App Router), React 19, TypeScript strict.
- **Rendu** : export statique (`output: 'export'`) pour GitHub Pages. Aucune route serveur.
- **État** : panier et wishlist en client (React + store léger), persistés en `localStorage`. Pas de base de données en v1.
- **Données** : catalogues en JSON versionné (`data/catalogues/<slug>.json`). Un fichier par catalogue, chargé au build.
- **WhatsApp** : lien `https://wa.me/<numéro>?text=<message encodé>`. Numéro lu depuis `NEXT_PUBLIC_WHATSAPP_NUMBER`, public par nature, donc pas un secret.
- **Images** : fichiers locaux optimisés (WebP/AVIF) dans `public/images/`, `next/image` avec `unoptimized` requis par l'export statique.
- **Styles** : Tailwind CSS v4, tokens en variables CSS (`@theme`).
- **Composants** : shadcn/ui personnalisé pour les primitives ; Aceternity UI pour les effets premium sélectionnés ; Framer Motion (`motion/react`) pour les transitions.

## Décisions

- **ADR-01** Export statique plutôt que serveur : GitHub Pages ne sert que des fichiers statiques.
- **ADR-02** Pas de paiement, pas de compte : le flux se termine sur WhatsApp, avec un humain.
- **ADR-03** Données en JSON versionné plutôt qu'un CMS : le catalogue change rarement, et la v1 n'a pas de back-office.
- **ADR-04** Prix d'exemple marqués `[HYPOTHÈSE]` dans les données et dans l'interface, jusqu'à réception des vrais prix.

## Structure du dépôt

```
app/            routes (accueil, catalogue, produit, panier, wishlist)
components/     composants UI et métier
lib/cart/       état panier et wishlist
lib/whatsapp/   génération du message et du lien wa.me
data/catalogues/  données JSON par catalogue
public/images/  visuels produits
produit/        PRD, stories, architecture, design system
```

## Risques

- Photos DESHANG : droits d'usage à confirmer avant publication.
- Export statique et images : `unoptimized` réduit l'optimisation automatique, à compenser par des formats modernes.
