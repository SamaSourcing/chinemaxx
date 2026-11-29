# API ChineMaxx (SQLite)

Backend du site : catalogue, paniers reçus via WhatsApp, comptes (email/mot de passe, téléphone, Google, Facebook, TikTok) et administration Sama.

## Démarrage local

```bash
cd server
cp .env.example .env          # renseigner JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD
npm install
npm run seed                  # importe les 121 produits et les 42 catégories
npm start                     # http://localhost:4000
```

## Démarrage Docker (recommandé en production)

```bash
cd server
cp .env.example .env
docker compose up -d --build
docker compose exec api node src/seed.js
```

La base SQLite vit dans le volume `chinemaxx-db` (`/app/data/db/chinemaxx.db`).
Sauvegarde : `docker compose exec api sh -c "cp /app/data/db/chinemaxx.db /app/data/db/backup-$(date +%F).db"`.

## Endpoints principaux

| Méthode | Route | Rôle |
|---|---|---|
| GET | `/api/health` | état du service |
| GET | `/api/catalogue` | produits actifs + catégories (site public) |
| POST | `/api/carts` | enregistre un panier envoyé sur WhatsApp |
| GET | `/api/auth/providers` | fournisseurs de connexion activés |
| POST | `/api/auth/register` / `/login` | email + mot de passe |
| POST | `/api/auth/phone/start` / `/verify` | connexion par téléphone (code 6 chiffres) |
| GET | `/api/auth/oauth/{google,facebook,tiktok}` | connexion OAuth |
| GET | `/api/admin/overview` | compteurs du tableau de bord |
| GET | `/api/admin/carts` | liste des paniers reçus (avec lignes) |
| PATCH | `/api/admin/carts/:id` | statut : recu / en_cours / devis_envoye / clos |
| GET/POST | `/api/admin/products` | catalogue admin, création produit |
| PATCH/DELETE | `/api/admin/products/:id` | activer/désactiver, prix, nom FR |
| GET/POST | `/api/admin/categories` | catégories |
| DELETE | `/api/admin/categories/:slug` | retire une catégorie vide |

## Connexion OAuth

Créer une application chez chaque fournisseur avec l'URL de retour :
`https://<votre-domaine>/api/auth/oauth/{google|facebook|tiktok}/callback`,
puis renseigner les identifiants dans `.env`. Les boutons n'apparaissent dans l'admin que si le fournisseur est configuré.

## Téléphone (OTP)

Sans passerelle SMS, le code est écrit dans les logs et renvoyé dans `devCode` hors production.
En production, renseigner `SMS_WEBHOOK_URL` (Twilio, Vonage, Africa's Talking… via un petit relais HTTP).
