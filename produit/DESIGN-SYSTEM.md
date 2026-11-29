# Design system — ChineMaxx

Statut : **v2** — refonte visuelle calée sur le langage industriel B2B de `guihongsheng.com`
(bandeau d'annonce, bannière pleine largeur, rangée d'engagements, tuiles de gammes, grille produits,
bande CTA sombre, footer 4 colonnes). Couleurs mesurées sur le logo fourni.

## Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--cm-accent` | `#C4151C` | CTA principal, accents, filets actifs |
| `--cm-accent-hover` | `#A91118` | survol du CTA |
| `--cm-accent-dark` | `#8F0E15` | focus, états pressés |
| `--cm-ink` | `#191919` | titres, texte fort (noir du logo) |
| `--cm-ink-muted` | `#4C5154` | texte courant, descriptions |
| `--cm-paper` | `#FFFFFF` | fond principal |
| `--cm-panel` | `#F2F2F2` | cadres d'image, bandeaux de page |
| `--cm-line` | `#E3E3E3` | séparateurs, bordures de cartes |
| `--cm-dark` | `#191919` | bandeau d'annonce, bande CTA, footer |
| `--cm-success` | `#1F7A4D` | confirmation |
| `--cm-danger` | `#B42318` | erreurs |

Contraste : blanc sur `--cm-accent` ≈ 6,1:1 (conforme). Le rouge ne sert jamais de texte courant sur fond
coloré ; sur fond blanc il passe en `--cm-link` pour les liens.

## Typographie

- Titres : **Arimo** (métriquement compatible Arial), 700, interlettrage légèrement négatif.
- Texte et interface : **Inter**, 400 / 500 / 600.
- Libellés (`.eyebrow`) : 12 px, 700, majuscules, interlettrage `0.18em`.
- Échelle : H1 32/50/58 px (mobile/desktop/large), H2 24–32 px, corps 15–16 px, légende 12–13 px.

## Espacement, rayons, ombres

- Espacement : base 4 px (4, 8, 12, 16, 24, 32).
- Rayons : cartes et images **4 px**, boutons **3 px**, badges carrés (pas de pilules).
- Ombres : aucune au repos ; `0 10px 24px rgb(0 0 0 / .08)` au survol des cartes.
- Largeur de page : 1400 px, gouttières 20 px (25 px ≥ 1024 px).

## Composants

- **Bandeau d'annonce** : fond noir, 40 px, promesse + délai de devis + lien WhatsApp.
- **En-tête** : logo complet (PNG détouré), navigation en majuscules 13 px, soulignement rouge sur l'onglet
  actif, icône liste + bouton « Demander un devis ».
- **Bannière** : image pleine largeur, dégradé noir à gauche, surtitre, H1 blanc, deux CTA, 4 chiffres clés.
  Diaporama de 4 visuels (photo réelle DZDS + 3 visuels d'ambiance), fondu 1,4 s, zoom lent, légende
  de scène + pastilles cliquables en bas, pause au survol, immobile si `prefers-reduced-motion`.
- **Engagements** : 4 colonnes bordées, icônes filaires rouges ; sur mobile, rangée
  horizontale à défilement aimanté (cartes 76 % de largeur, barre de défilement masquée).
- **Tuiles de gammes** : image 4:3 (visuel d'ambiance propre à chaque famille,
  `public/brand/tiles/*`), nom en français, nombre de références, flèche. Mobile : carrousel
  horizontal aimanté, cartes 72 %.
- **Bloc approche** : image + texte, pastille noire « 130+ références ».
- **Carte produit** : image carrée, badge « Prix indicatif », catégorie, nom, prix, « Voir → ».
- **Fiche produit** : galerie sur fond gris, encart prix, bouton rouge, WhatsApp, accordéons.
  Mobile : barre d'achat collante en bas (prix + ajout + devis WhatsApp), espaceur de 96 px
  pour ne rien masquer, marges de sécurité iOS (`env(safe-area-inset-bottom)`).
- **Liste (panier)** : lignes avec vignette, steppers 40 px, encart total collant, envoi WhatsApp.
- **États** : bordures pointillées pour les listes vides, focus visible rouge 2 px.

## Langue et contenus

- Interface **100 % en français** : familles (`CATEGORY_LABELS`), sous-familles (`SUBCATEGORY_LABELS`),
  micro-copie et pages légales.
- Les données de catalogue restent en anglais (`data/catalogues/*.json`, source d'origine) et sont
  traduites par une surcouche versionnée (`data/i18n/fr.json`, clé = identifiant produit) appliquée
  dans `lib/catalogue.ts`. Une fiche sans traduction retombe sur l'anglais plutôt que de casser.
- Images : `public/images/*` = photos extraites des catalogues (produits) ; `public/brand/*` = logo,
  bannière ; `public/brand/amb/*` = visuels d'ambiance (illustrations, sans marque tierce) — toujours
  annoncés comme non contractuels en pied de page.

## Accessibilité

- Contraste texte ≥ 4.5:1, éléments d'interface ≥ 3:1.
- Cibles tactiles ≥ 40 px (44 px pour les CTA).
- `prefers-reduced-motion` : animations neutralisées.
