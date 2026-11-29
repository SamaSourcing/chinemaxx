# TRD — Architecture technique ChineMaxx

## 1. Vue d'ensemble

Deux applications indépendantes :

| Application | Rôle | Hébergement |
|---|---|---|
| `web` (Next.js 15, export statique) | Site public + espace administration | GitHub Pages (ou tout hébergeur statique) |
| `server` (Node 22, Express, SQLite) | Catalogue, paniers, comptes, API admin | Docker auto-hébergé (VPS, NAS, serveur de l'équipe) |

Le site statique fonctionne sans API (catalogue embarqué). Lorsqu'une API est configurée, il gagne : journalisation des listes, masquage des produits désactivés, espace Sama.

## 2. Front-end

- Next.js 15 App Router, React 19, Tailwind CSS v4, export statique (`output: "export"`, `trailingSlash: true`).
- Préfixe de déploiement optionnel via `NEXT_PUBLIC_BASE_PATH` (utilisé ici : `/chinemaxx`), centralisé dans `lib/asset.ts`.
- Données catalogue : `data/catalogues/deshang.json` (source de vérité éditoriale) + `data/i18n/fr.json` (traduction).
- Panier : état client (`localStorage`), fonctions pures testées (`lib/cart/cart.ts`), magasin `useSyncExternalStore`.
- Message et liens WhatsApp : `lib/whatsapp/message.ts` (pur, testé).
- Visuel du panier : `canvas` 1080 px généré à la volée (`lib/share/cart-image.ts`), partagé via Web Share API, sinon téléchargé, sinon lien `wa.me`.
- API cliente : `lib/api.ts` (URL `NEXT_PUBLIC_API_URL`, jeton JWT en `localStorage`).

## 3. Back-end

- Express 4, better-sqlite3 (SQLite en WAL), bcryptjs, jsonwebtoken.
- Authentification : JWT (30 jours) ; rôles `client` / `admin`.
- Connexions : email + mot de passe, téléphone (OTP 6 chiffres, 10 minutes), OAuth 2.0 Google / Facebook / TikTok.
- CORS restreint par `CORS_ORIGINS`.
- Aucune donnée sensible stockée côté navigateur hormis le jeton.

## 4. Flux de bout en bout

1. Le visiteur ajoute des produits à sa liste (état local).
2. Il clique « Envoyer sur WhatsApp » : le message est construit, le visuel est généré, le partage système ouvre WhatsApp.
3. En parallèle, un `POST /api/carts` journalise la liste (produits, quantités, prix, total, message).
4. La liste locale est vidée après envoi.
5. Sama consulte la liste dans `/admin`, change son statut, et répond sur WhatsApp.

## 5. Environnements

| Variable | Portée | Rôle |
|---|---|---|
| `NEXT_PUBLIC_BASE_PATH` | build web | préfixe d'URL |
| `NEXT_PUBLIC_API_URL` | build web | URL de l'API (absente = mode statique) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | build web | numéro de réception |
| `NEXT_PUBLIC_SITE_URL` | build web | origine utilisée dans les liens produits |
| `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | API | sécurité et compte administrateur |
| `GOOGLE_*`, `FACEBOOK_*`, `TIKTOK_*` | API | OAuth |
| `SMS_WEBHOOK_URL` | API | envoi des codes OTP |
| `CORS_ORIGINS`, `SITE_ORIGIN`, `API_ORIGIN` | API | origine autorisée et retours OAuth |

## 6. Sécurité

- Mots de passe hachés (bcrypt, coût 10), jamais renvoyés par l'API.
- Routes admin protégées par rôle ; contrôle du rôle côté serveur uniquement.
- OTP à usage unique, expiration 10 minutes, un seul code actif par numéro.
- OAuth protégé par un paramètre `state` signé (JWT, 10 minutes).
- Secrets uniquement en variables d'environnement ; aucun secret dans le dépôt.
- Limite de taille des requêtes JSON (1 Mo).

## 7. Performance et exploitation

- Site statique : HTML pré-généré (128 pages), images 560 px optimisées, chargement différé des visuels.
- API : SQLite en un fichier, sauvegarde par copie (`/app/data/db`), volume Docker `chinemaxx-db`.
- Journalisation : erreurs API et codes OTP (hors production : code renvoyé pour les tests).

## 8. Limites connues

- Un lien `wa.me` ne transporte que du texte : l'image est partagée par le partage système du téléphone (Android/iOS), sinon téléchargée.
- L'export statique ne peut pas relire la base à chaque requête : les désactivations sont appliquées côté navigateur via `/api/catalogue`.
- Le partage de fichier n'est pas disponible sur tous les navigateurs de bureau.
