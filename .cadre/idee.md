# Idée initiale

- Texte brut de l'utilisateur : « Refonte complète de l'interface d'un site e-commerce qui promeut exclusivement des produits en provenance de Chine. Next.js 15 + React 19 + TypeScript, Tailwind v4, Framer Motion, shadcn/ui, Aceternity UI. Flux : panier et wishlist, puis « Envoyer le panier sur WhatsApp » (image, nom, quantité, prix unitaire, sous-total, total). Pas de paiement intégré. »
- Marque : ChineMaxx (« Votre partenaire de confiance »). Le site est celui de ChineMaxx, et DESHANG n'est qu'un des catalogues, parmi d'autres.
- Problème : des acheteurs veulent des produits chinois (dont les machines DESHANG) et doivent pouvoir composer une sélection et la transmettre à un humain sans paiement en ligne.
- Utilisateurs : acheteurs professionnels (agriculture, machines) qui préfèrent WhatsApp au paiement en ligne.
- Périmètre v1 : accueil, catalogue avec filtres en bottom sheet, fiche produit, panier, wishlist, génération du message WhatsApp avec prévisualisation, états vides, chargement et erreur, mode sombre.
- Hors périmètre v1 : paiement intégré, compte client, back-office, CMS, multilingue (sauf si décidé).
- Contraintes : Next.js 15 (App Router), React 19, TypeScript, Tailwind v4, Framer Motion (motion/react), shadcn/ui, Aceternity UI. Pas d'autre bibliothèque d'animation ou d'UI. WCAG 2.2 AA, `prefers-reduced-motion`, cibles tactiles ≥ 44 px.
- Succès mesuré par : [OUVERT] nombre de messages WhatsApp envoyés depuis le panier par semaine.
- Charte : accent rouge chinois moderne (choix du brief, à valider). La charte jaune `#F8C808` de `docs/design-system-proposal.md` concerne le thème Shopify, pas ce projet.
- Données : catalogue `catalog/catalog-data.json` du dépôt `deshang-machinery-store` (121 produits, 30 prioritaires, sans prix).

## Questions restées [OUVERT]

- Prix : le catalogue n'en contient aucun. Les prix d'exemple seront marqués `[HYPOTHÈSE]` jusqu'à réception des vrais prix unitaires.
- Numéro WhatsApp Business de réception : [OUVERT].
- Source des photos produits (1:1, 1024×1024 recommandé) : [OUVERT].
- Langue : français seul, ou français + anglais : [OUVERT].
- Rouge chinois : valeur exacte à valider (proposition : `#C8102E`) : [OUVERT].
- Statut et chemin de la marque DESHANG par rapport à `sama-site` : [OUVERT], la décision « projet séparé » est prise.
- Autres catalogues à intégrer, en plus de DESHANG : [OUVERT], à fournir.
- Offres de conseil (diagnostic, sprint fournisseurs, voyage d'achat, abonnement) : une page de services à côté du catalogue, ou hors périmètre v1 : [OUVERT].
- Couleur exacte du logo ChineMaxx (rouge vif, noir, blanc) : à mesurer avant de figer la charte : [OUVERT].

## Chemin proposé : PRODUIT
Raison : plusieurs écrans (accueil, catalogue, fiche, panier, wishlist, génération WhatsApp), un état partagé (panier, wishlist) et une charte à créer. Séquence : `/prd` → `/stories` → `/stories-revue` → `/archi` → `/ui` → PORTE 1 (`VALIDÉ` humain).
