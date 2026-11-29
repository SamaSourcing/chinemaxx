# IMPLEMENTATION-PLAN — ChineMaxx

## État livré (à date)

| Lot | Contenu | État |
|---|---|---|
| 1. Socle visuel | En-tête, carrousel, familles, blocs éditoriaux, pied de page, mobile | Livré |
| 2. Catalogue | 121 références, 8 familles, 34 sous-familles, une photo par référence, fiches françaises | Livré |
| 3. Liste et message WhatsApp | Message structuré (tableau, liens produits, total), visuel récapitulatif, vidage après envoi | Livré |
| 4. API | SQLite, catalogue, paniers, comptes, OAuth, administration | Livré (à héberger) |
| 5. Back-office | Tableau de bord Sama : paniers, produits, catégories | Livré |
| 6. Déploiement | GitHub Pages (site), Docker (API) | Site en ligne, API à héberger |

## Prochaines étapes

### Étape A — Héberger l'API (priorité 1)

1. Choisir un serveur accessible en HTTPS (VPS 1 vCPU / 1 Go suffit).
2. `git clone` du dépôt, `cd server`, copier `.env.example` vers `.env`.
3. Renseigner `JWT_SECRET` (64 caractères aléatoires), `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SITE_ORIGIN`, `API_ORIGIN`, `CORS_ORIGINS`.
4. `docker compose up -d --build` puis `docker compose exec api node src/seed.js`.
5. Vérifier `GET /api/health`, puis reconstruire le site avec `NEXT_PUBLIC_API_URL`.
6. Mettre en place une sauvegarde quotidienne du volume `chinemaxx-db`.

### Étape B — Activer les connexions sociales

1. Google Cloud Console : créer un identifiant OAuth « application web », URI de retour `…/api/auth/oauth/google/callback`.
2. Meta for Developers : produit « Facebook Login », même schéma d'URI.
3. TikTok for Developers : « Login Kit », mêmes URI.
4. Renseigner les identifiants dans `.env`, redémarrer l'API. Les boutons n'apparaissent qu'une fois le fournisseur configuré.

### Étape C — Téléphone (OTP)

1. Brancher une passerelle SMS (Twilio, Vonage, Africa's Talking) sur `SMS_WEBHOOK_URL`.
2. Vérifier la délivrabilité sur les pays cibles (Afrique du Sud, Nigeria, Kenya, Émirats).

### Étape D — Consolidation catalogue

1. Servir directement le catalogue depuis l'API (rendu dynamique) pour que les ajouts de Sama apparaissent sans reconstruction.
2. Permettre l'envoi d'une photo lors de la création d'un produit.
3. Ajouter l'import CSV de produits.

### Étape E — Suivi commercial

1. Export CSV des paniers d'une période.
2. Relance automatique des paniers au statut `recu` après 48 h.
3. Tableau de bord par pays et par famille de produits.

## Qualité

- Tests unitaires : logique du panier (`lib/cart/cart.test.ts`), message WhatsApp (`lib/whatsapp/message.test.ts`), catalogue (`lib/catalogue.test.ts`).
- Intégration continue : `npm test` puis build avant chaque déploiement.
- Contrôle avant mise en ligne : accueil, catalogue, fiche, panier, administration ; vérification des images et des liens produits dans le message.

## Risques

| Risque | Impact | Parade |
|---|---|---|
| API non hébergée | Pas de journalisation ni d'admin en ligne | Étape A |
| Identifiants OAuth absents | Connexions sociales masquées | Étape B |
| Prix indicatifs | Devis à recalculer | Groupe de prix officiel à intégrer |
| Photos issues du catalogue PDF | Crédibilité partielle | Campagne photo fournisseur |
| Sauvegarde absente | Perte des paniers | Sauvegarde quotidienne du volume |
