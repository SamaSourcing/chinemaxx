# BACKEND-SCHEMA — Modèle de données (SQLite)

Fichier unique : `chinemaxx.db` (mode WAL, clés étrangères activées).

## users

| Champ | Type | Notes |
|---|---|---|
| id | INTEGER PK | auto |
| email | TEXT UNIQUE | nullable si connexion par téléphone |
| phone | TEXT UNIQUE | format international |
| password_hash | TEXT | bcrypt, nullable pour OAuth/OTP |
| name | TEXT | affichage |
| role | TEXT | `client` (défaut) / `admin` |
| provider | TEXT | `google`, `facebook`, `tiktok`, null |
| provider_id | TEXT | identifiant chez le fournisseur |
| created_at | TEXT | datetime('now') |

## otp_codes

| Champ | Type | Notes |
|---|---|---|
| phone | TEXT | un seul enregistrement par numéro |
| code | TEXT | 6 chiffres |
| expires_at | INTEGER | epoch ms, +10 min |
| attempts | INTEGER | réserve |

## categories

| Champ | Type | Notes |
|---|---|---|
| slug | TEXT PK | ex. `agricultural-machinery` |
| label_fr | TEXT | ex. « Matériel agricole » |
| parent | TEXT | slug de la famille pour une sous-famille |
| sort | INTEGER | ordre d'affichage |
| active | INTEGER | 0/1 |

## products

| Champ | Type | Notes |
|---|---|---|
| id | TEXT PK | référence, ex. `DZDS-504` |
| name | TEXT | nom d'origine |
| name_fr | TEXT | nom affiché |
| description / description_fr | TEXT | fiche |
| category | TEXT | slug de famille |
| subcategory | TEXT | slug de sous-famille |
| price_usd | REAL | prix indicatif |
| price_is_estimate | INTEGER | 1 = estimation |
| image | TEXT | chemin dans `/images/products/…` |
| active | INTEGER | 1 = visible |
| sort | INTEGER | ordre |
| created_at / updated_at | TEXT | horodatage |

## carts

| Champ | Type | Notes |
|---|---|---|
| id | INTEGER PK | |
| ref | TEXT | ex. `CM-20261129-4821` |
| user_id | INTEGER FK | nullable (envoi sans compte) |
| customer / phone | TEXT | saisie libre |
| total_usd | REAL | total de la liste |
| units / items | INTEGER | unités / références |
| message | TEXT | message WhatsApp exact |
| status | TEXT | `recu`, `en_cours`, `devis_envoye`, `clos` |
| created_at | TEXT | |

## cart_lines

| Champ | Type | Notes |
|---|---|---|
| id | INTEGER PK | |
| cart_id | INTEGER FK | ON DELETE CASCADE |
| product_id | TEXT | référence |
| name | TEXT | nom au moment de l'envoi |
| quantity | INTEGER | 1–99 |
| unit_price_usd / subtotal_usd | REAL | figés à l'envoi |

## Index

- `idx_cart_lines_cart` sur `cart_lines(cart_id)`
- `idx_carts_created` sur `carts(created_at DESC)`

## Règles

- Le prix et le nom sont recopiés dans `cart_lines` : une liste reste lisible même si le produit change ensuite.
- La suppression d'un produit est logique (`active = 0`), jamais physique.
- Une catégorie n'est retirée que si aucun produit actif n'y est rattaché.
