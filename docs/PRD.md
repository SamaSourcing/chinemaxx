# PRD — ChineMaxx (site vitrine + devis WhatsApp + back-office)

## 1. Contexte

ChineMaxx est un fournisseur de matériel industriel et agricole fabriqué en Chine (tracteurs, engins de chantier, machines à briques, camions, levage, motos/tricycles, groupes électrogènes, divers). Le site présente un catalogue de 121 références réparties en 8 familles et 34 sous-familles, en français, avec des prix indicatifs en USD.

Le parcours commercial est volontairement sans paiement en ligne : le visiteur constitue une liste, l'envoie par WhatsApp à l'équipe, qui répond par un devis.

## 2. Objectifs

1. Présenter le catalogue de façon crédible et rapide, sur mobile comme sur ordinateur.
2. Transformer une visite en demande de devis qualifiée : produit, quantité, prix, lien direct.
3. Donner à l'équipe Sama un back-office simple pour piloter le catalogue et suivre les demandes reçues.
4. Permettre aux clients de retrouver leur liste et leur historique via un compte (email, téléphone, Google, Facebook, TikTok).

## 3. Personas

- **Acheteur professionnel** (Afrique australe, Afrique de l'Ouest, Moyen-Orient) : cherche une machine précise, compare les prix, veut un devis et un délai de livraison.
- **Revendeur / importateur** : constitue des listes de plusieurs machines, a besoin d'un récapitulatif propre à transférer en interne.
- **Sama (administrateur)** : gère le catalogue, répond aux demandes, suit les paniers reçus et leur statut.

## 4. Périmètre fonctionnel

### 4.1 Site public

- Page d'accueil : bandeau d'annonce, en-tête collant, carrousel (4 visuels), bandeau de réassurance, familles de produits, blocs éditoriaux, sélection de produits, appel à l'action WhatsApp.
- Catalogue : filtres par famille, recherche par nom/référence, grille de cartes avec photo, référence, prix indicatif, accès à la fiche.
- Fiche produit : galerie, description, prix, sélecteur de quantité, ajout à la liste, bouton WhatsApp pré-rempli (produit + quantité + lien), produits similaires.
- Liste (panier) : quantités modifiables, favoris, total, prévisualisation du message, envoi WhatsApp avec visuel récapitulatif, téléchargement de l'image, copie du message.
- Contenus : pages « Notre approche », « Nos gammes », « Livraison & délais », contact.

### 4.2 Message WhatsApp (cœur du parcours)

Le message doit être lisible tel quel, sans mise en forme à refaire par le client :

1. Salutation et demande de devis.
2. Résumé : nombre de références et d'unités.
3. Tableau aligné (bloc monospace) : n°, produit, quantité, prix unitaire, total ligne, ligne TOTAL.
4. Détail par produit : nom, quantité, prix unitaire, total, **lien direct vers la fiche**.
5. Total général, mention « prix indicatifs », lien vers la liste.

Un visuel récapitulatif (image générée côté navigateur, avec la photo du premier produit de la liste) accompagne le message quand le téléphone le permet.

### 4.3 Comptes clients

- Création/connexion par email + mot de passe.
- Connexion par téléphone : code à 6 chiffres.
- Connexion Google, Facebook, TikTok (OAuth 2.0), activées seulement si les identifiants sont configurés.

### 4.4 Back-office Sama

- Tableau de bord : paniers reçus, paniers du jour, valeur cumulée, produits actifs/masqués, catégories, comptes.
- Paniers : recherche (référence, client, téléphone), détail des lignes, changement de statut (reçu, en cours, devis envoyé, clos).
- Produits : recherche, activation/masquage, modification du prix, ajout d'un produit.
- Catégories : ajout, retrait (refusé si des produits actifs y sont rattachés).

### 4.5 Règles métier

- Prix affichés indicatifs par défaut ; la mention d'estimation n'apparaît que si au moins un produit de la liste est estimé.
- Une liste envoyée est vidée après l'envoi, l'envoi étant journalisé côté serveur.
- Un produit masqué disparaît du catalogue public et de la recherche.
- Aucune donnée de paiement n'est collectée.

## 5. Hors périmètre (v1)

- Paiement en ligne, gestion de stock, devis PDF signés, multi-devises, facturation électronique.
- Application mobile native.

## 6. Indicateurs

- Nombre de listes envoyées par semaine, valeur cumulée des listes, taux de listes traitées sous 24 h, part du trafic mobile.
