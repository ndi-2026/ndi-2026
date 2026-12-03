# 2011–2015 — Le musée skeuomorphe

## La période

Les années où le smartphone devient le centre de la vie quotidienne, et où son design bascule : en 2013, iOS 7 abandonne le skeuomorphisme (bois, cuir, feutre, papier imitant les objets réels) pour le flat design (aplats, blanc, couleurs vives). Windows 8 (Metro) suit le même chemin.

Ton : l'optimisme écologique est à son sommet (l'Accord de Paris en 2015 en est le point culminant), mais les premières graines de l'IA et de la surveillance sont plantées sans que personne n'y prête attention : Siri (2011), l'essor du deep learning (2012), les révélations de Snowden (2013).
Cartes provisoires actuelles : Siri, imprimante 3D grand public, viande cultivée en laboratoire, Accord de Paris.

## Ce qu'on veut faire ressentir

- Chaleur, nostalgie des objets « vrais » (bois vernis, lin, cuir surpiqué), un musée rassurant, comme une photo Instagram de 2011.
- Une seule fausse note, presque invisible : une petite webcam dont le voyant clignote. Celui qui la remarque sent que quelqu'un regarde déjà.

## Rendu technique visé

Deuxième marche du couloir : rendu « PS2 propre ». On quitte le PS1 sans être encore moderne.
- Résolution de rendu : 0.5 (pixels encore perceptibles mais plus d'escaliers grossiers).
- Textures 128 px, **lissées** (plus de `pixeliser`), dessinées au canvas : lin, veines du bois, surpiqûres du cuir.
- Plus de tremblement des sommets (`appliquerPS1` abandonné).
- Ombrage doux par pixel (Phong / Standard simple), pas encore d'ombres portées.
- Éclairage : suspensions à globe opalin et cache en laiton (lumière chaude), un spot sur la porte, une lumière hors champ pour le premier plan, un soleil discret par chaque fenêtre.
- Pas de brouillard (essayé : il rendait le fond du couloir laiteux).
- **Filtre Instagram** (2010–2012, Hipstamatic) sur toute la scène : couleurs chaudes un peu sépia, noirs délavés, vignettage.
- Un seul décor sur toute la longueur. (Essayé puis abandonné : une bascule au milieu vers une moitié flat iOS 7, blanche ; la transition déplaisait et la moitié flat paraissait inachevée.)

## Palette

| Rôle | Couleur |
|---|---|
| Fond | `#1e1712` |
| Murs | lin `#d9d2c3`, lambris noyer `#6b4423` / `#4a2e17` (cimaise) |
| Sol | parquet `#7a4e2d` / `#5e3a20` |
| Plafond | lattes `#3b2a1e` / `#2e2016` |
| Cadres | cuir `#8b5a3c`, surpiqûre `#e8d5b0` |
| Accents | feutre vert `#2e5e3a`, laiton `#b08d57` |
| Flat iOS 7 (écran des cartels iPad) | `#007aff` `#ff3b30` `#4cd964` `#ffcc00` `#5ac8fa` `#ff9500` |

## Décor

- **Structure** : murs en lin d'iOS 5, lambris de noyer jusqu'à 1 m avec cimaise (aussi sur le mur du fond, coupé autour de la porte), parquet, plafond en lattes sombres.
- **Fenêtres sur un parc** (ciel clair, pelouse, arbres) : une fenêtre en bois à croisillons au milieu de chaque mur, haute (2,75 → 3,65 m), au-dessus des cadres.
- **Cadres** : cuir surpiqué (deux surpiqûres crème), filet de laiton autour de la toile.
- **Cartels sur iPad** : à droite de chaque tableau, à 50 cm du mur, un iPad (48 × 37 cm, deux fois la taille réelle) incliné sur un trépied en laiton, comme dans les musées connectés de 2012. Écran en interface flat iOS 7 (le seul rappel du flat dans la scène) : barre d'état, pastille d'accent, titre, année, QR code décoratif. C'est du décor : l'écran ne dépend pas de l'obtention de la carte. (Essayés puis abandonnés : écran de verrouillage tant que la carte n'est pas obtenue ; un seul iPad d'accueil à l'entrée.)
- **Mobilier** : un tapis de feutre vert au sol, surpiqué, au milieu du couloir (clin d'œil à Game Center). Banquette en cuir capitonné essayée puis retirée.
- **La webcam** : petit boîtier noir au plafond, dans un coin près de la porte, voyant vert qui clignote lentement. Elle ne bouge pas : ce sont les yeux de 2041 qui suivront la caméra, ici ce n'est qu'une amorce.
- Animations : uniquement le voyant de la webcam. La scène reste calme.

## Placement des cartes

Couloir allongé à 16 m. On ne dépasse pas `z 0.85` pour laisser la porte et la webcam dégagées. Chaque carte occupe ~2,45 m de mur avec son iPad sur trépied (à droite du cadre) : sur un même mur, au moins `0.35` d'écart (~3 m). Fenêtres remontées (2,75 → 3,65 m) pour ne pas toucher les cadres du milieu. Détail dans `placement.json`.

| Cartes | Disposition |
|---|---|
| 1 | seule à gauche, au milieu (`z 0.45`) |
| 2 | décalées (gauche `z 0.25`, droite `z 0.7`) |
| 3 | paire face à face (`z 0.2`), la 3ᵉ à gauche (`z 0.7`) |
| 4 | deux paires face à face (`z 0.2` et `z 0.7`) |
| 5 | paires à `z 0.15` et `z 0.5`, la 5ᵉ à gauche vers le fond (`z 0.85`) |
| 6 | trois paires face à face (`z 0.15`, `0.5` et `0.85`) |

## Transition d'entrée

Un **« glisser pour déverrouiller »** façon iOS 6 : l'écran devient un écran de verrouillage, le curseur glisse tout seul, et l'année défile à la place de l'heure.

Détail (`transition.jsx`, `transition.css`, ~2,5 s) : fondu vers l'écran de verrouillage (barres noires brillantes, lin sombre) ; écran couvert à 0,4 s, la section change et l'année défile en grande typo fine ; le bouton argenté glisse à 1,35 s ; à 1,95 s la barre du haut remonte, celle du bas descend et l'écran s'efface. Avec « réduire les animations » : pas de reflet ni d'écartement des barres (fondu seul), mais le bouton glisse toujours.

## Moodboard

Images à trouver et à déposer dans `moodboard/` (puis à renommer et à légender ici) :
- `ios6-notes-cuir.jpg` — capture de l'appli Notes / Calendrier iOS 6 : le cuir surpiqué et le papier, pour les cadres.
- `ios6-game-center.jpg` — le feutre vert et le bois vernis : texture du tapis et du lambris.
- `ios5-lin.jpg` — le fond en lin du centre de notifications d'iOS 5 : la texture des murs.
- `ios7-icones.jpg` — grille d'icônes iOS 7 : seulement si les cartels iPad passent en flat.
- `instagram-valencia-2011.jpg` — une photo avec le filtre Valencia ou Earlybird : le filtre de la scène.
- `pcsx2-ou-ps2-interieur.jpg` — capture d'un intérieur de jeu PS2 (ex. un couloir de Silent Hill 2 ou de Ico) : le niveau de rendu visé, pas l'ambiance.
- `webcam-macbook-voyant.jpg` — gros plan sur le voyant vert d'une webcam : la fausse note.

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
