# Stories — ChineMaxx (PRD validé)

Chaque story est testable. Les hypothèses du PRD restent marquées `[HYPOTHÈSE]`.

## Épic E1 — Fondation et design system
- **S101** En tant que visiteur, je vois une interface cohérente (tokens couleur, typo, espacement, rayons, ombres, mouvement) sur toutes les pages. *Critère* : tous les composants lisent les tokens de `produit/DESIGN-SYSTEM.md`.
- **S102** En tant que visiteur, je peux utiliser le site au clavier et au lecteur d'écran. *Critère* : focus visible, rôles ARIA, cibles ≥ 44 px, audit sans erreur bloquante.
- **S103** En tant que visiteur, je n'ai pas d'animation qui bloque l'interaction, et `prefers-reduced-motion` est respecté. *Critère* : toutes les animations ≤ 400 ms, désactivées si la préférence est active.

## Épic E2 — Accueil et catalogue
- **S201** En tant que visiteur, je vois un accueil avec hero, catégories, meilleures références et signaux de confiance (RF-01).
- **S202** En tant que visiteur, je parcours un catalogue par catégorie et sous-catégorie, avec filtres en bottom sheet et tri (RF-02). *Critère* : Load More, pas de scroll infini.
- **S203** En tant que visiteur, je vois des skeletons pendant le chargement et un état vide ou d'erreur clair (RF-08).

## Épic E3 — Fiche produit
- **S301** En tant que visiteur, je vois la galerie produit (swipe, zoom) et le prix, le CTA et la preuve sociale au-dessus de la ligne de flottaison (RF-03).
- **S302** En tant que visiteur, je lis les specs en divulgation progressive, unités métriques (RF-03).
- **S303** En tant que visiteur mobile, je vois une barre d'action sticky « Ajouter à la liste » en bas d'écran.

## Épic E4 — Panier, wishlist, WhatsApp
- **S401** En tant que visiteur, j'ajoute un produit à ma liste, je modifie la quantité, je vois le sous-total et le total (RF-04). *Critère* : état conservé après rechargement.
- **S402** En tant que visiteur, je sauvegarde un produit dans ma wishlist et je le passe au panier (RF-05).
- **S403** En tant que visiteur, je génère le message WhatsApp : image, nom, quantité, prix unitaire, sous-total par article, total général (RF-06). *Critère* : sortie testée unitairement.
- **S404** En tant que visiteur, je prévisualise le message puis j'ouvre WhatsApp avec le message pré-rempli (RF-07). *Critère* : lien `wa.me` encodé correctement, numéro lu depuis la configuration.

## Épic E5 — Mode sombre et multi-catalogues
- **S501** En tant que visiteur, le site suit ma préférence système clair/sombre (RF-09).
- **S502** En tant que visiteur, je choisis un catalogue (DESHANG en premier) (RF-10). `[HYPOTHÈSE]` un catalogue = un fichier de données.

## Épic E6 — Déploiement
- **S601** Le site est un export statique déployable sur GitHub Pages, sans secret côté client.

## Hors itération v1
- **S701** Page services (RF-11) : reportée après la validation du parcours d'achat.
