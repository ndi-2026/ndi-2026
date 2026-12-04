# 2046–2046 — La salle de Cronos

## La période

Salle IX, après la porte de l'Œil de la salle VIII. Elle ne couvre plus une période : il n'y a que **2046**, l'année où le musée a été construit. Le dossier s'appelle `2046-2046` pour que le moteur le lise sans changement.
Cette salle n'expose qu'une carte : **Machine Fable Cronos 2.0** (2046, mythique). Cette machine a extrait le visiteur de son époque pour l'amener dans ce musée. La carte révèle le twist en toutes lettres : ce musée est un piège, et la suite, ce sont les fermes biologiques.
Dans ndi-2026, cette carte se mérite. Tant qu'on ne l'a pas, on n'en voit que le dos, avec un compteur. Quand on l'a, la refermer lance la cinématique de fin : citation de Good, portail temporel, ferme à humains, écran bleu. Cette logique reste côté ndi-2026. Ici, on ne fait que la salle.
Choix : après le palais rouge saturé, une **rupture totale**. Une salle noire et sobre, où il ne reste qu'un pupitre et la carte. Pas de sortie : il n'y a plus rien après.

## Ce qu'on veut faire ressentir

- Le silence après le vacarme : plus de machines, plus de rouge, plus rien qui bouge.
- La solennité d'une pièce de musée unique : tout le couloir menait à cet objet.
- Le malaise du vide : la salle est trop grande, trop noire, et on ne voit pas ses murs.
- Le bout du chemin : pas de porte, pas de sortie, seulement le noir derrière le pupitre.

## Rendu technique visé

- Résolution de rendu : 1, pas de filtre rétro (comme la salle VIII).
- Presque rien à rendre : le soin porte sur **la lumière du projecteur** et sur le matériau du pupitre.
- Une seule vraie source de lumière : le projecteur sur le pupitre. Son cône et son halo sont dessinés, comme dans les autres salles, puisque le moteur n'a ni ombres portées ni bloom.
- Brouillard noir dense : on ne voit ni les murs ni le plafond, seulement le sol près du pupitre.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#000000` |
| Sol (pierre noire mate) | `#0a0a0c` |
| Pupitre (métal noir satiné) | `#1a1a1e` |
| Lumière du projecteur | `#ffffff` (blanc neutre) |

## Décor

- **Salle** : murs et plafond absents ou perdus dans le noir. On n'en devine pas les limites. Longueur : 10 m, plus courte que les autres salles. Le pupitre est reculé d'environ 1 m depuis le centre (décision du 2026-12-04) : le marqueur de retour du moteur tombe au centre, il reste hors de la lumière.
- **Pupitre** au centre : un lutrin sobre (pied fin, plateau incliné vers le visiteur) qui porte la carte.
- **Projecteur** : fixé au plafond, au-dessus du pupitre. Son faisceau tombe droit vers le sol et découpe un disque de lumière autour du pupitre.
- **Pas de sortie** : ni porte ni trou au fond (la fosse a été essayée puis retirée le 2026-12-04). Derrière le pupitre, seulement le noir.
- **Cadre** : la carte est posée à plat sur le plateau du pupitre (plateau de 90 × 68 cm, incliné d'environ 24° vers le visiteur). Pas de cadre doré ni de vitrine : une fine plaque de métal noir qui porte l'image (80 × 60 cm, 4:3). L'image n'est pas éclairée par le projecteur, sinon elle serait brûlée. Au survol, un liseré blanc s'allume autour de l'image et la carte se soulève à peine.
- **Marqueur de retour** : une fine flèche grise au sol, sans texte, entre l'entrée et le disque de lumière.
- **Animations** : une seule, une poussière très lente qui flotte dans le faisceau.
- Aucun texte, aucune inscription.

## Placement des cartes

Une seule carte (Cronos 2.0), **à plat sur le plateau du pupitre**, face à l'entrée : emplacement `"mur": "libre"` du moteur (branche `moteur/emplacement-libre`), position et inclinaison calculées depuis les mesures du pupitre. Au clic, la caméra se place 1,5 m au-dessus de la carte, dans l'axe du plateau.
Les autres nombres n'arrivent pas en jeu. Par sécurité, de 2 à 6 cartes : la plus ancienne sur le pupitre, les suivantes sur les murs invisibles, dans la pénombre.

## Transition d'entrée

Les battants de l'Œil se referment derrière nous. Noir complet et silence pendant une seconde, puis le projecteur s'allume d'un coup (« clac »), et la salle apparaît. Avec `prefers-reduced-motion` : simple fondu depuis le noir.

## Moodboard

Pas de moodboard (décision du 2026-12-04 : on teste directement). Références en tête :
- objet de musée isolé sous un unique spot, dans le noir ;
- lutrins et pupitres de lecture minimalistes ;

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
