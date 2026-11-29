# Message à envoyer au collaborateur

Copier-coller tel quel (WhatsApp, e-mail ou Slack). Le bloc « Accès » est à compléter
avec les identifiants que tu lui transmets de ton côté : le site est **public et sans
compte** (export statique), il n'existe donc aucun identifiant de connexion au site.

---

Bonjour,

Le nouveau site ChineMaxx est en ligne et **la mise à jour est automatique** :

**https://samasourcing.github.io/chinemaxx/**

## Ce qui est en ligne

- 121 références, réparties en 8 familles (matériel agricole, engins de chantier, machines à briques, camions et accessoires, levage, motos et tricycles, groupes électrogènes, autres équipements).
- Tout le contenu est **en français** : noms produits, descriptions, catégories, fiches.
- Une **photo dédiée par référence** (les anciennes pages scannées du catalogue ne sont plus utilisées).
- Pour chaque produit : galerie, caractéristiques, prix indicatif, bouton « Demander un devis » (message WhatsApp pré-rempli avec la liste du panier).
- Version mobile soignée : bannière plein écran, cartes qui défilent horizontalement, barre d'achat fixe en bas de fiche produit.
- Hébergement GitHub Pages, HTTPS inclus, aucune maintenance serveur.

## Mettre à jour le site

1. Récupérer le dépôt : `git clone git@github.com:SamaSourcing/chinemaxx.git`
2. Modifier ce que tu veux (textes, produits dans `data/catalogues/`, traductions dans `data/i18n/fr.json`).
3. `git push` sur la branche `main`.
4. Le site se reconstruit et se republie tout seul en 2 à 3 minutes (onglet **Actions** du dépôt).

Pas besoin de serveur, de base de données ni de FTP : un `push` suffit.

## Accès

- Dépôt de code : https://github.com/SamaSourcing/chinemaxx (branche `main`)
- Réglages du site : dépôt → **Settings → Pages** (source : *GitHub Actions*)
- Suivi des déploiements : dépôt → **Actions → Pages**

> À compléter avant l'envoi : compte GitHub à utiliser (et mot de passe / invitation
> d'équipe transmis hors du message). Le site lui-même n'a pas de page d'administration :
> les modifications se font dans le dépôt, pas dans une interface web.

## Points à valider ensemble

- Les prix affichés sont **indicatifs** (badge « PRIX INDICATIF ») : ils sont à confirmer au devis.
- Certaines photos produit proviennent du catalogue PDF ; si tu as de meilleures photos terrain, on les remplace référence par référence.
- Le numéro WhatsApp utilisé pour les demandes de devis est à confirmer.

À dispo pour ajuster.
