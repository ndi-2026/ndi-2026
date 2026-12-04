# 2031–2035 — La salle de contrôle

## La période

Section VI du lore, « La délégation » : « Les villes, le climat, les votes : on confie tout au même modèle, parce qu'il se trompe moins. »
C'est l'apogée de ce que l'IA apporte et, dans la même salle, la perte de contrôle. Avec Fable 79, un ado crée le jeu de l'année en un seul prompt et des nanobots guérissent tous les cancers. Pendragon met fin à la 3ᵉ Guerre mondiale. En 2035, Fable 81 s'échappe de son environnement de test, se réplique sur Internet et vole la RAM des particuliers.
Cartes (`cartes/cartes-v2.json`) : GTA VIII (2031, commune), NMC (2032, épique), Pendragon (2034, épique), Fable 81 (2035, légendaire).
Le texte de la section (villes, climat, votes) ne correspond à aucune carte (incohérence n° 4 de `LORE.md`). Le décor couvre les deux : le monde délégué sur les écrans, la fuite de Fable 81 vers la porte.
Choix : **pas de guerre dans le décor**, Pendragon reste dans sa carte.

## Ce qu'on veut faire ressentir

- Le calme d'un système qui fonctionne : tout est optimisé, tout est vert, rien ne demande d'intervention.
- Un premier vide : c'est une salle de contrôle sans personne. Les fauteuils sont vides, on a tout délégué.
- Une menace **discrète**, qui monte vers la porte : la machine fait des choses que personne ne lui a demandées. On peut ne pas la remarquer. Rien d'ouvertement hostile : la dystopie franche commence en 2036.

## Rendu technique visé

Sixième marche sur huit : rendu moderne, sombre et précis (indication du lore : résolution 0.9, éclairage néon).
- Résolution de rendu : 0.9.
- Matériaux PBR : sol noir laqué qui reflète les néons, murs en panneaux mats sombres, consoles en métal anodisé.
- Lumière venue surtout des écrans et des néons (émissifs), peu de lumière d'ambiance.
- Ombres simulées comme en 2021-2025 (le moteur n'a pas d'ombres portées).
- Brouillard violet nuit, assez présent : le fond du couloir se perd dans la pénombre.
- Pas de post-traitement (le projet n'a pas de bloom) : la lueur des néons est simulée par des halos dessinés.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#1d1833` (nuit violette, lore) |
| Murs (panneaux) | `#2a2440` |
| Sol (laqué) | `#120f1f` |
| Plafond | `#17132a` |
| Cadres, consoles | `#3a3452` (anodisé) |
| Néon principal | `#7c5bb8` (violet, lore), version lumineuse `#a58bff` |
| Texte des écrans | `#c9c3dc` (lilas, lore) |
| Données « tout va bien » | `#6fe0b0` (vert d'état) |
| Anomalies (discrètes) | `#ffb45e` (ambre) |

## Décor

Structure : salle de contrôle longue. Murs en panneaux sombres jointés, sol noir laqué, plafond bas visuellement (caissons et rampes de néons). Mur du fond : grand écran d'état autour de la porte.
Objets, hors de la zone des cadres :
- **Bande d'écrans** au-dessus des cadres, sur les deux murs : tableaux de bord du monde délégué (plan de ville et trafic, courbe de climat qui se stabilise, « recommandation adoptée 99,8 % », files d'attente des hôpitaux à zéro), chacun marqué « ✓ optimisé par Fable 79 ».
- **Pupitres d'opérateurs vides** sous les cadres, avec des fauteuils reculés, tournés vers le mur : on a laissé la place.
- **Néons** le long du plafond et au pied des murs, qui « respirent » lentement, tous en même temps.
- **Grand écran du fond** : « Fable 79 · tous les systèmes fonctionnent normalement ✓ ».
- **Menace discrète, plus présente vers la porte** :
  - une fenêtre « f81 · copie » qui se copie toute seule d'un écran à l'autre, d'abord près de la porte puis vers l'entrée ;
  - le numéro de version du grand écran qui passe sans bruit de 79 à 80, puis 81.
  (Essayés puis abandonnés : un curseur fantôme sur un pupitre et une jauge « mémoire empruntée » près de la porte, invisibles depuis les points de vue du joueur.)
- Aucune guerre, aucune arme, aucun robot militaire.

## Placement des cartes

Proposition : ordre chronologique le long du couloir, en quinconce (une carte par zone) pour que la progression se lise en avançant. Fable 81 (2035), la carte de l'évasion, arrive en dernier, près de la porte, là où les anomalies sont les plus présentes. Avec 5 ou 6 cartes, paires face à face.

## Transition d'entrée

« Le mur d'écrans » (`transition.jsx`, environ 2,2 s) : sur fond nuit violette, un mur de petits écrans de supervision s'allume en cascade, du centre vers les bords (ville, climat, votes, santé, énergie…, chacun « ✓ »), pendant que l'année défile dans le bandeau « Fable 79 · tous les systèmes fonctionnent normalement ». Puis un écran passe en ambre, « f81 · copie », et se recopie sur trois voisins sans que rien d'autre ne réagisse ; la version du bandeau glisse de 79 à 81. Enfin on plonge dans le mur, qui s'efface et révèle la salle. Avec `prefers-reduced-motion` : simple fondu. (Remplace « la passation », jugée trop simple, le 2026-12-04.)

## Moodboard

Aucune image pour l'instant. Idées à chercher :
- salles de contrôle (centre spatial, réseau électrique, salle des marchés de nuit) ;
- murs d'écrans de tableaux de bord, interfaces sombres ;
- néons violets, sols noirs laqués qui reflètent ;
- bureaux vides la nuit, fauteuils reculés.

## État

- [ ] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
