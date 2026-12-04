# 2021–2025 — Le musée qui s'écrit tout seul

## La période

La frénésie. Après le confinement, l'IA générative explose et devient grand public : ChatGPT (100 millions d'utilisateurs en deux mois), les générateurs d'images, puis les agents autonomes. Chaque semaine apporte une nouvelle démo, une nouvelle version, une nouvelle keynote. L'environnement n'a pas disparu (premier gain net en fusion nucléaire), mais il passe au second plan.
Dans l'histoire, l'IA est encore **amicale** (elle le reste jusque vers 2030) : ici, elle émerveille, elle ne menace pas.
Cartes provisoires actuelles : ChatGPT, fusion nucléaire (gain net), générateurs d'images par IA, agents IA autonomes.

## Ce qu'on veut faire ressentir

- L'émerveillement : « waouh, ça se fait tout seul ». Le musée est construit **en direct** par l'IA sous les yeux du joueur, et c'est beau, lumineux, magique.
- L'excitation d'un lancement : un peu de keynote (grand écran, projecteurs, compteur qui grimpe).
- Une seule fausse note : **le vertige**. Tout va trop vite, tout apparaît sans effort, le compteur ne s'arrête jamais. L'IA n'est jamais menaçante.

## Rendu technique visé

Quatrième marche sur huit : la première scène qui « fait moderne ». C'est aussi la plus **lumineuse** du couloir, juste avant que 2026–2030 commence à refroidir.
- Résolution de rendu : 0.8.
- Textures lissées, 256 à 512 px (béton ciré, enduit blanc).
- Matériaux standard (PBR) : sol en béton ciré légèrement réfléchissant, murs mats, aluminium brossé.
- Lumière zénithale diffuse (plafond lumineux en dalles), quelques projecteurs de scène vers le fond.
- Ombres **simulées**, sans toucher au moteur : dégradés sombres au pied des murs, sous les objets et sous les cadres (textures canvas ou plans semi-transparents).
- Brouillard très léger, blanc lavande, juste pour adoucir le fond.
- Pas de filtre rétro.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#f1f0f7` (blanc lavande) |
| Murs | `#fafafc` (blanc galerie) |
| Sol (béton ciré clair) | `#d8d6dd` |
| Plafond, dalles lumineuses | `#ffffff` |
| Cadres (aluminium fin) | `#dcdde3` |
| Texte, curseur | `#1b1b24` (presque noir) |
| Grille de génération | `#7b5cff` (violet), semi-transparente |
| Dégradé irisé « IA » | `#7b5cff` (violet) → `#3d8bff` (bleu) → `#ff9a6b` (pêche) |
| Écran keynote (fond) | `#0d0d14` |

## Décor

Structure : « white cube » contemporain. Murs blancs lisses, sol en béton ciré clair, plafond en dalles lumineuses, plinthes en retrait (ombre fine au bas des murs). Mur du fond en **scène de keynote** : estrade basse autour de la porte, grand écran noir au-dessus.
Objets, toujours hors de la zone des cadres :
- **Génération en direct** : à l'entrée dans la scène, les éléments apparaissent les uns après les autres, depuis une grille filaire violette qui se remplit, puis un fondu vers le matériau final. Les cadres apparaissent de la même façon.
- **Barre de prompt** projetée au sol, au début du couloir : « Génère un musée des réussites de l'Humanité », avec un curseur qui clignote.
- **Cartels qui s'écrivent** : sous chaque cadre, une petite ligne qui se tape lettre à lettre avec un curseur. C'est un texte décoratif (« génération… », « terminé ✓ »), pas le contenu de la carte.
- **Écran keynote** au-dessus de la porte : un compteur d'utilisateurs qui grimpe sans arrêt et un fond en dégradé irisé qui ondule doucement.
- **Projecteurs de scène** de part et d'autre de l'estrade, braqués vers le couloir.
- **Bannières suspendues** sous le plafond, aux couleurs du dégradé, avec des mots de keynote (« NEW », « Now available », « v4 »).
- Discrètement, quelques **particules irisées** qui flottent dans l'air, comme de la poussière de génération.

## Placement des cartes

Réparties régulièrement sur toute la longueur, par paires face à face (gauche puis droite, dans l'ordre chronologique), pour qu'on « découvre » la génération en avançant. À 3 et 5 cartes, quinconce. Avec 5 ou 6 cartes, allonger le couloir.

## Transition d'entrée

« Le prompt » (`transition.jsx`, environ 1,3 s) : écran blanc lavande, une barre de chat au centre. Le prompt s'écrit tout seul (« un musée des réussites de l'Humanité, 2021–2025 »), Entrée, puis une barre de génération avance pendant que l'année défile. Le fond lavande s'efface en fondu et révèle le couloir, dont la génération (3,2 s, départ franc) a commencé au début du fondu : pas d'écran blanc entre les deux.

## Moodboard

Aucune image pour l'instant. Idées à chercher :
- galerie « white cube » contemporaine (lumière zénithale, béton ciré) ;
- scène de keynote tech (grand écran, estrade, projecteurs) ;
- dégradés irisés des interfaces IA de 2023–2024 ;
- étapes de débruitage d'une diffusion (du bruit à l'image) ;
- grille filaire, nuage de points (rendu en cours de construction).

## État

- [ ] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
