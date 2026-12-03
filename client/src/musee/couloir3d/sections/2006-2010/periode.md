# 2006–2010 — Les débuts du tout-connecté

## La période

<!-- Contexte, inventions marquantes, ton. Rappel spec : sections anciennes riches en inventions liées à l'environnement. -->
À compléter. Cartes provisoires actuelles : Twitter, iPhone, Tesla Roadster, Bitcoin, éolienne offshore géante.

## Ce qu'on veut faire ressentir

<!-- Ex. nostalgie, optimisme naïf, « l'avenir s'annonce bien »… -->
À compléter.

## Rendu technique visé

Point de départ de l'évolution visuelle : le rendu le plus rétro du couloir, style PS1.
- Résolution de rendu : 0.3 (gros pixels).
- Textures 32 px sans lissage, motifs simples (briques, damier).
- Sommets qui tremblent (`appliquerPS1`, grille 90).
- Éclairage par sommet (Lambert), brouillard.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#1b1230` |
| Briques | `#7d6a9c` / `#5e4f7a` |
| Sol (damier) | `#3c6e71` / `#284b4d` |
| Plafond | `#2a2140` |
| Cadres | `#5b3b1c` |

## Décor

Actuel : deux plantes low poly près de la porte. À compléter.

## Placement des cartes

<!-- Où vont les cartes quand il y en a de 1 à 6 (mur gauche/droite, proche/loin de l'entrée…). -->
Couloir de jeu PS1, simple et symétrique : les cartes sont regroupées vers l'entrée pour être vues tout de suite, le fond reste dégagé pour la porte et les plantes (jamais au-delà de `z 0.85`). Couloir allongé à 16 m pour que 6 cartes tiennent sans être serrées. Détail dans `placement.json`.

| Cartes | Disposition |
|---|---|
| 1 | seule à gauche, assez près (`z 0.3`) : une carte isolée qui attire le regard |
| 2 | face à face près de l'entrée (`z 0.25`) |
| 3 | une paire face à face à l'entrée (`z 0.15`), la 3ᵉ à gauche plus loin (`z 0.6`) |
| 4 | deux paires face à face (`z 0.15` et `z 0.6`) |
| 5 | deux paires face à face (`z 0.15` et `z 0.5`), la 5ᵉ à gauche vers le fond (`z 0.85`) |
| 6 | trois paires face à face (`z 0.15`, `0.5` et `0.85`) |

## Transition d'entrée

Transition par défaut (fondu au noir, année qui défile). À compléter.

## Moodboard

<!-- Une ligne par image du dossier moodboard/ : `fichier.jpg` — ce qu'on en retient. -->
Aucune image pour l'instant.

## État

Un premier rendu PS1 existe déjà (exemple du moteur) : il sera repris étape par étape.

- [ ] Brief validé (periode.md + moodboard)
- [ ] ambiance
- [ ] structure
- [ ] eclairage
- [ ] decor
- [ ] cadres
- [ ] cartes
- [ ] transition
