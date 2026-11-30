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

## Mise en production avec HTTPS

```bash
cd server
cp .env.example .env
# renseigner JWT_SECRET, ADMIN_EMAIL, ADMIN_PASSWORD, CORS_ORIGINS, SITE_ORIGIN
echo "API_DOMAIN=api.votre-domaine.com" >> .env
docker compose -f docker-compose.prod.yml up -d --build
docker compose -f docker-compose.prod.yml exec api node src/seed.js
```

Caddy obtient et renouvelle le certificat automatiquement (port 80 et 443 ouverts requis).
Sauvegarde quotidienne : `0 3 * * * /chemin/server/scripts/backup.sh`.

Puis reconstruire le site avec `NEXT_PUBLIC_API_URL=https://api.votre-domaine.com`,
ce qui active du même coup l'espace Sama et la journalisation des paniers.

## Utilisation locale immédiate (sans serveur distant)

```bash
cd server && cp .env.example .env && npm install && npm run seed && npm start
# autre terminal, à la racine du dépôt :
NEXT_PUBLIC_API_URL=http://localhost:4000 npm run dev
```

L'espace `/admin/` est alors pleinement fonctionnel sur http://localhost:3000/admin/.

## Importer le fichier Excel du catalogue

Le fichier de travail est `docs/ChineMaxx_catalogue_a_completer.xlsx` (onglet « Produits »).
Sama y met à jour les prix, les noms, les descriptions, les photos et ajoute de nouvelles références.

```bash
cd server
npm run import -- ../docs/ChineMaxx_catalogue_a_completer.xlsx --dry   # simulation
npm run import -- ../docs/ChineMaxx_catalogue_a_completer.xlsx         # écriture
```

Règles d'import :

- une ligne avec une référence et un nom est créée ou mise à jour, le reste est ignoré ;
- la famille et la sous-famille sont lues en français et converties en identifiants : un nouveau produit se range automatiquement dans la bonne catégorie ;
- une famille inconnue est créée à la volée ;
- un prix non numérique est mis à 0 et signalé dans le rapport ;
- un journal daté est écrit dans `server/data/import-AAAA-MM-JJ.log`.
