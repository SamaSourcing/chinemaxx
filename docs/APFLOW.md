# APFLOW — Flux applicatifs

## 1. Parcours visiteur : de la fiche produit au message WhatsApp

```
Accueil → Famille → Catalogue → Fiche produit
   → « Ajouter à ma liste » (quantité 1–99, localStorage)
   → /panier : ajuster quantités, favoris, total
   → « Envoyer sur WhatsApp »
        ├─ génération du message (texte structuré + liens)
        ├─ génération du visuel (canvas 1080 px, photo du 1er produit)
        ├─ partage système (image + texte) ou ouverture wa.me
        ├─ POST /api/carts (journalisation, silencieuse)
        └─ vidage de la liste + confirmation
```

## 2. Parcours visiteur : création de compte

```
/admin (ou espace client) → choix du mode
   ├─ Email + mot de passe → POST /api/auth/login → JWT
   ├─ Téléphone → POST /api/auth/phone/start → SMS → /phone/verify → JWT
   └─ Google / Facebook / TikTok → /api/auth/oauth/:provider → retour /admin?token=… → JWT
```

## 3. Parcours administrateur (Sama)

```
/admin → connexion → tableau de bord
   ├─ Aperçu : compteurs (listes, valeur, produits, comptes)
   ├─ Paniers reçus : recherche, détail des lignes, statut
   │     recu → en_cours → devis_envoye → clos
   ├─ Produits : activer / masquer, modifier le prix, ajouter
   └─ Catégories : ajouter, retirer (si vide)
```

## 4. États et transitions

### Liste (panier)

| État | Déclencheur | Résultat |
|---|---|---|
| vide | ouverture, ou envoi effectué | écran « Votre liste est vide » |
| remplie | ajout produit | lignes + total |
| envoyée | partage réussi / lien ouvert | message + visuel partis, liste vidée |
| copiée | « Copier le message » | texte dans le presse-papiers, liste conservée |

### Panier côté serveur

| Statut | Sens |
|---|---|
| `recu` | liste reçue, non traitée |
| `en_cours` | devis en préparation |
| `devis_envoye` | devis transmis au client |
| `clos` | affaire terminée ou sans suite |

## 5. Cas d'erreur

- API injoignable : le message WhatsApp part quand même, la liste est vidée, aucune erreur bloquante.
- Partage de fichier refusé : repli sur `wa.me` (texte), l'image reste téléchargeable.
- Jeton expiré ou invalide : retour à l'écran de connexion.
- Catégorie non vide : refus de suppression avec le nombre de produits concernés.
- Code OTP erroné ou expiré : message explicite, nouveau code possible.
