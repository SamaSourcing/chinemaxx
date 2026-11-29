# UI-UX-DESIGN — Système visuel ChineMaxx

## 1. Positionnement

Industriel, sobre, dense en information, crédible en B2B. Aucune animation gratuite : hiérarchie, contrastes, photographies de machines.

## 2. Couleurs

| Usage | Valeur |
|---|---|
| Rouge de marque (actions, accents) | `#c4151c` (survol `#a91118`) |
| Encre / titres | `#191919` |
| Texte courant | `#4c5154` |
| Fonds secondaires | `#f2f2f2`, `#f5f5f5` |
| Filets et bordures | `#e3e3e3` |
| Fond général | `#ffffff` |

## 3. Typographie

- Titres : Libre Franklin, graisses 600–800, interlignage serré, casse normale.
- Texte : Arimo / Helvetica Neue, 13–15 px sur mobile, 14–16 px sur ordinateur.
- Étiquettes : 11–12 px, majuscules, interlettrage 0.14–0.18 em.
- Chiffres alignés (`tabular-nums`) dans les tableaux et totaux.

## 4. Grille et espacements

- Conteneur 1400 px, marges latérales 16 px (mobile) / 24 px (tablette) / 32 px (ordinateur).
- Grille produits : 2 colonnes mobile, 3 tablette, 4 ordinateur.
- Rayons : cartes 4 px, boutons 3 px, images de galerie 4 px.

## 5. Composants

- En-tête : bandeau d'annonce sombre, barre blanche collante (logo, navigation, panier, bouton rouge « Demander un devis »).
- Carrousel d'accueil : 4 visuels plein cadre, texte superposé, deux boutons (catalogue / WhatsApp), 6,5 s par vue.
- Carte produit : photo carrée, référence, nom, prix indicatif, mention estimation, survol discret.
- Barre d'achat mobile : fixe en bas, prix + « Ajouter » + WhatsApp.
- Panier : lignes avec vignette, quantité (−/+), retrait, total en gros chiffres, encart d'envoi.
- Administration : tableaux blancs sur fond clair, onglets carrés, badges d'état.

## 6. Message WhatsApp (mise en forme)

- Salutation et phrase courte, puis résumé en gras.
- Tableau dans un bloc monospace pour garantir l'alignement sur tous les téléphones.
- Liens seuls sur leur ligne, précédés de « Fiche produit : ».
- Total en gras, mention des prix indicatifs en italique.
- Longueur maîtrisée : noms tronqués au-delà de 26 caractères, montants sans centimes.

## 7. Accessibilité

- Contraste minimal 4,5:1 pour le texte courant.
- Cibles tactiles ≥ 40 px (44 px recommandé).
- Navigation clavier sur les onglets, boutons et formulaires.
- Attributs `aria-label` sur les commandes de quantité et de suppression.
- Alternatives textuelles sur toutes les photographies.

## 8. Responsive

- Points de rupture : 640 / 768 / 1024 / 1280 px.
- Carrousels horizontaux à défilement aimanté pour les familles et les points clés sur mobile.
- Tableaux d'administration défilables horizontalement.
