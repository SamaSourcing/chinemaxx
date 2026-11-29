# PRD — ChineMaxx, boutique de sélection chinoise

Statut : **brouillon** · Source : `.cadre/idee.md` · Marques ouvertes marquées `[HYPOTHÈSE]` (à valider)

## 1. Vision

ChineMaxx (« Votre partenaire de confiance ») présente des produits fabriqués en Chine, parmi plusieurs catalogues (DESHANG en premier, puis d'autres). Le visiteur compose une liste, puis l'envoie à un humain par WhatsApp. Il n'y a pas de paiement en ligne.

## 2. Utilisateurs

- **Acheteur professionnel** (agriculture, machines, distribution) qui compare des références et veut un devis humain.
- **Visiteur qui découvre** la marque et veut comprendre la démarche avant d'acheter.

## 3. Parcours principal

1. Accueil → catalogue (filtres en bottom sheet) → fiche produit.
2. « Ajouter à la liste » (panier) ou « Sauvegarder » (wishlist).
3. Panier → « Envoyer sur WhatsApp » → prévisualisation du message → ouverture de WhatsApp.

## 4. Exigences fonctionnelles

| ID | Exigence | Priorité |
|---|---|---|
| RF-01 | Accueil avec hero, catégories, meilleures références, signaux de confiance | Must |
| RF-02 | Catalogue par catégorie et sous-catégorie, filtres avancés en bottom sheet, tri | Must |
| RF-03 | Fiche produit : galerie (swipe, zoom), prix + CTA + preuve sociale au-dessus de la ligne de flottaison, specs en divulgation progressive | Must |
| RF-04 | Panier : quantité, prix unitaire, sous-total, total ; état persistant (localStorage) | Must |
| RF-05 | Wishlist : ajouter, retirer, passer au panier | Must |
| RF-06 | Génération du message WhatsApp : image, nom, quantité, prix unitaire, sous-total par article, total général | Must |
| RF-07 | Prévisualisation avant envoi, puis lien `wa.me` pré-rempli | Must |
| RF-08 | États vides, chargement (skeletons), erreur | Must |
| RF-09 | Mode sombre selon la préférence système | Should |
| RF-10 | Multi-catalogues : un catalogue par marque ou fournisseur, DESHANG en premier | Should |
| RF-11 | Page services (offres de conseil issues des notes) hors parcours d'achat | Could |

## 5. Exigences non fonctionnelles

- **Accessibilité** : WCAG 2.2 AA, focus visible, navigation clavier, cibles tactiles ≥ 44 px, alt descriptifs.
- **Mouvement** : animations ≤ 300–400 ms, `prefers-reduced-motion` respecté, aucune animation bloquante.
- **Performance** : images responsives, pas de JavaScript inutile sur les pages statiques.
- **Déploiement** : export statique (`output: 'export'`) pour GitHub Pages, sans serveur.
- **Données** : aucun secret côté client. Aucun prix ou chiffre inventé sans marque `[HYPOTHÈSE]`.

## 6. Hors périmètre v1

Paiement intégré, compte client, back-office, CMS, multilingue (sauf décision), intégration WhatsApp Business API.

## 7. Décisions prises par hypothèse (à valider)

- `[HYPOTHÈSE]` Prix d'exemple sur chaque produit, marqués comme tels dans l'interface jusqu'à réception des vrais prix.
- `[HYPOTHÈSE]` Numéro WhatsApp de réception : à fournir. Lien `wa.me/<numéro>` lu depuis une variable de configuration.
- `[HYPOTHÈSE]` Français seul en v1.
- `[HYPOTHÈSE]` Accent rouge chinois `#C8102E`, noir `#181818`, blanc. À mesurer sur le logo avant de figer la charte.
- `[HYPOTHÈSE]` Photos produits 1:1 (1024×1024), tirées du catalogue DESHANG pour la v1.

## 8. Critères de succès

- Un visiteur peut composer une liste de 3 articles et envoyer le message WhatsApp en moins de 2 minutes, sur mobile.
- Le message contient, pour chaque article, nom, quantité, prix unitaire, sous-total, et un total général.
- Lighthouse accessibilité ≥ 95 sur la page d'accueil et la fiche produit.

## 9. Questions restées ouvertes

- Vrais prix par produit, et source (fichier, Shopify, fournisseur) : [OUVERT].
- Numéro WhatsApp Business de réception : [OUVERT].
- Autres catalogues à intégrer (en plus de DESHANG et de la brochure des tricycles électriques) : [OUVERT].
- Hébergement final : GitHub Pages sous le compte SamaSourcing, domaine ou URL de test : [OUVERT].
