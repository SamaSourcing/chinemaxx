# ChineMaxx — site vitrine catalogue

Site de présentation du catalogue ChineMaxx (matériel agricole, engins de chantier, camions,
machines à briques, levage, motos/tricycles, groupes électrogènes, autres équipements).
Next.js 15 (App Router) + Tailwind v4, **export statique** : aucun serveur ni base de données.

## Commandes

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # génère out/ (export statique)
npm test         # tests unitaires (vitest)
npm run preview  # sert out/ en local
```

## Structure

| Chemin | Rôle |
| --- | --- |
| `app/` | pages : accueil, `/catalogue`, `/produit/[id]`, `/panier` |
| `components/` | bannière, en-tête, pied de page, cartes, galerie, panier |
| `data/catalogues/*.json` | données produits **d'origine** (anglais, extraites du catalogue PDF) |
| `data/i18n/fr.json` | traduction française par identifiant produit (surcharge appliquée au build) |
| `lib/catalogue.ts` | accès aux données + fusion FR + chemins d'images |
| `public/images/` | photos produit extraites du catalogue (`_map.json` = produit → fichiers) |
| `public/brand/` | logo détouré, bannière, visuels d'ambiance (`brand/amb/`) |
| `produit/DESIGN-SYSTEM.md` | charte : couleurs, typo, composants, règles de contenu |

## Modifier le contenu

- **Traduction** : les textes français vivent dans `data/i18n/fr.json`. Une fiche absente de ce
  fichier s'affiche en anglais (aucune casse de build).
- **Photos** : déposer le fichier dans `public/images/` puis l'ajouter à la liste du produit dans
  `public/images/_map.json`.
- **Nouveau catalogue** : ajouter le JSON dans `data/catalogues/` et l'enregistrer dans
  `lib/catalogue.ts` (tableau `catalogues`).

## Déploiement

`npm run build` produit un dossier `out/` entièrement statique, déployable tel quel
(GitHub Pages, Nginx, Caddy, conteneur). Si le site n'est pas servi à la racine du domaine,
définir `NEXT_PUBLIC_BASE_PATH` avant le build (ex. `/chinemaxx`).
