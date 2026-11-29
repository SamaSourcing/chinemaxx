# Design system — ChineMaxx

Statut : **proposition** pour PORTE 1. Valeurs `[HYPOTHÈSE]` à confirmer.

## Couleurs

| Token | Valeur | Usage |
|---|---|---|
| `--cm-accent` | `#C8102E` `[HYPOTHÈSE]` | CTA principal, accents, logo |
| `--cm-accent-hover` | `#A50D26` | survol du CTA |
| `--cm-ink` | `#181818` | titres, texte |
| `--cm-ink-muted` | `#5C5C5C` | texte secondaire (contraste ≥ 4.5:1 sur fond clair) |
| `--cm-paper` | `#FAF7F2` | fond principal (neutre chaud) |
| `--cm-surface` | `#FFFFFF` | cartes |
| `--cm-line` | `#E6E1D8` | séparateurs |
| `--cm-success` | `#1F7A4D` | confirmation |
| `--cm-danger` | `#B42318` | erreurs |

Contraste : blanc sur `--cm-accent` ≥ 4.5:1 (à vérifier au build). Le rouge ne sert jamais de texte courant sur fond clair seul.

**Mode sombre** : fond `#121212`, surface `#1C1C1C`, texte `#F2EFE9`, accent `#E0354F` (plus clair pour le contraste).

## Typographie

- Titres : **Playfair Display** (serif élégante), 700.
- Texte et interface : **Inter**, 400 / 500 / 600.
- Chiffres (prix, quantités) : Inter, chiffres tabulaires.

Échelle : H1 48/56, H2 32/40, H3 22/28, corps 16/24, légende 14/20. Mobile : H1 36/42.

## Espacement, rayons, ombres

- Espacement : base 4 px (4, 8, 12, 16, 24, 32, 48, 64).
- Rayons : cartes 16 px, boutons 12 px, badges 999 px.
- Ombres : très légères, `0 1px 2px rgba(0,0,0,.06)` pour les cartes, `0 8px 24px rgba(0,0,0,.08)` au survol.

## Mouvement

- Durée : 150 ms (micro-interactions), 250 ms (transitions), 400 ms maximum.
- Courbe : `cubic-bezier(0.2, 0, 0, 1)`.
- `prefers-reduced-motion` : transitions remplacées par des changements instantanés.

## Composants principaux

- **Bouton principal** : accent plein, texte blanc, hauteur 48 px.
- **Carte produit** : image 1:1, nom, prix `[HYPOTHÈSE]`, bouton « Ajouter à la liste », survol élégant (ombre + légère élévation).
- **Barre d'action sticky** : bas d'écran sur mobile, CTA visible dans la zone du pouce.
- **Bottom sheet** : filtres et tri, fermeture par Échap et glisser.
- **Ligne de panier** : image, nom, quantité (stepper 44 px), prix unitaire, sous-total.
- **Prévisualisation WhatsApp** : bloc de texte monospace, bouton « Ouvrir WhatsApp ».
- **États** : skeleton (fond `--cm-line` animé), état vide (illustration sobre + action), erreur (message et action de reprise).

## Accessibilité

- Contraste texte ≥ 4.5:1, éléments d'interface ≥ 3:1.
- Focus visible : anneau 2 px `--cm-accent`, décalé de 2 px.
- Cibles tactiles ≥ 44 px, espacement ≥ 8 px.
