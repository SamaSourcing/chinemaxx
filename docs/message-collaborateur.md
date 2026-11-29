# Message de passation — ChineMaxx (à envoyer à Sama)

Bonjour Sama,

Le site ChineMaxx est en ligne : https://samasourcing.github.io/chinemaxx/

## Ce qui a changé côté client

- Le message WhatsApp est maintenant un vrai récapitulatif professionnel : un tableau avec la référence, la quantité, le prix unitaire et le total, puis le détail de chaque produit avec **le lien direct qui ouvre la fiche du produit**. Le total général et la mention « prix indicatifs » ferment le message.
- Quand la liste contient plusieurs produits, l'image envoyée avec le message est celle du **premier produit de la liste** ; un visuel récapitulatif de la liste complète peut aussi être partagé (bouton « Envoyer sur WhatsApp » sur téléphone) ou téléchargé.
- Après l'envoi, la liste du client se vide automatiquement et la demande est enregistrée côté serveur pour que tu la retrouves dans ton tableau de bord.

Exemple de message reçu :

```
Bonjour ChineMaxx 👋
Je souhaite un devis pour la sélection suivante.

*2 références · 3 unités*

 # Produit                     Qté    Prix unit.         Total
 1 Tracteur DZDS-504 (4x4)       2       6 900 $      13 800 $
 2 Tracteur DZDS-904 (cabine)    1      15 900 $      15 900 $
   TOTAL                         3                    29 700 $

DÉTAIL ET LIENS DES FICHES
1. Tracteur DZDS-504 (4x4, plateau ouvert)
   Quantité : 2 · 6 900 $ / unité · total 13 800 $
   Fiche produit : https://samasourcing.github.io/chinemaxx/produit/DZDS-504/
...
```

## Ton espace d'administration

Adresse (une fois l'API hébergée) : `https://samasourcing.github.io/chinemaxx/admin/`

Tu peux y :

- voir tous les paniers envoyés par les clients (référence, client, téléphone, lignes détaillées, total) ;
- faire avancer leur statut : reçu → en cours → devis envoyé → clos ;
- masquer un produit (il disparaît du site) ou le réafficher ;
- modifier un prix, ajouter un nouveau produit ;
- ajouter une catégorie, en retirer une (uniquement si elle est vide) ;
- suivre les compteurs : paniers du jour, valeur cumulée, produits actifs, comptes créés.

Connexion possible par email + mot de passe, par numéro de téléphone (code à 6 chiffres), ou via Google / Facebook / TikTok.

## Ce qu'il reste à faire de ton côté

1. **Héberger l'API** (dossier `server/`, Docker + SQLite, un VPS à 5–10 € par mois suffit). La procédure est dans `server/README.md`.
2. **Créer les applications OAuth** Google / Facebook / TikTok et me transmettre les identifiants, pour activer les trois boutons de connexion.
3. **Brancher une passerelle SMS** pour les codes de connexion par téléphone.
4. **Confirmer le numéro WhatsApp** de réception (actuellement celui du site).
5. **Fournir la grille de prix officielle** : les prix affichés restent indicatifs.

## Mettre à jour le catalogue

Deux possibilités :

- par l'administration (produits, prix, catégories), une fois l'API en ligne ;
- par le dépôt : modifier `data/catalogues/deshang.json` ou `data/i18n/fr.json`, puis pousser sur `main` ; la mise en ligne est automatique en 2 à 3 minutes.

## Accès techniques

- Dépôt : https://github.com/SamaSourcing/chinemaxx
- Site publié via GitHub Pages (Settings → Pages → Source : GitHub Actions)
- API : dossier `server/` (Express + SQLite, `docker compose up -d --build`)
- Documentation : `docs/` (PRD, TRD, flux, schéma de données, design, plan de mise en œuvre)

À ta disposition pour la mise en route de l'API.
