# 2026–2030 — Le musée qui décide pour vous

## La période

« Le confort » (section V). Les assistants ne proposent plus : ils décident. Personne ne s'en plaint, c'est tellement pratique.
Première période inventée : le design suit le lore des cartes (`cartes/cartes-v2.json`, résumé dans `LORE.md`). Chaque progrès y a son revers :
- viande de synthèse produite en masse, mais une hausse des cancers « dont la cause resta inconnue » ;
- un nouveau modèle d'IA suspendu deux jours après sa sortie ;
- un plastique biodégradable qui fait reculer le pétrole : la **dernière bonne nouvelle pour la planète** ;
- la fusion nucléaire, juste avant un « effondrement mondial ».
Les inventeurs signent désormais « X feat. IA ». L'IA reste aimable et serviable, mais c'est elle qui prend la main.

Thème visuel : **le retour du Frutiger Aero** (néo-Aero), dans une version aqua futuriste plutôt que « bureau Windows ». Comme chaque scène reprend l'esthétique de son époque (skeuomorphisme en 2011–2015, rose millennial en 2016–2020, galerie blanche « IA » en 2021–2025), celle-ci reprend la tendance qui revient vraiment en 2025–2026 : l'esthétique brillante de Windows Vista et 7 (2004–2013), avec du verre, des bulles, de l'eau, un ciel bleu et de l'herbe verte. La technologie y apparaît en alliée de la nature. C'est l'utopie éco-tech par excellence, et dans le lore c'est **la dernière fois** qu'elle y croit : Plastibio, la fusion propre. Une utopie trop lisse pour être vraie, juste avant l'effondrement.

## Ce qu'on veut faire ressentir

- L'optimisme lumineux d'un fond d'écran : tout est propre, brillant, frais. On respire.
- Le confort sans friction : tout est fait pour vous, on n'a plus rien à décider.
- L'évolution par rapport à 2021–2025 : la galerie blanche et mate devient un monde brillant, saturé et vivant. Au blanc de keynote succèdent le bleu ciel et le vert, à l'enduit mat le verre et l'eau.
- Une gêne à peine perceptible : c'est **trop** parfait. Le ciel est un écran, l'herbe ne bouge pas, la pièce anticipe ce qu'on va faire. Elle n'est jamais menaçante. Pas de rouge, pas de caméras, pas de glitch appuyé : c'est réservé aux scènes suivantes.

## Rendu technique visé

Cinquième marche sur huit. La qualité monte encore et les matériaux deviennent **brillants**, ce qui est nouveau dans le couloir.
- Résolution de rendu : 0.9. Pas de filtre rétro. Le JSON de l'équipe contenu propose 0.8 avec `filtreRetro: 0.2` : écart à leur signaler.
- Textures lissées en 512 px, beaucoup de dégradés (ciel, verre, reflets).
- Matériaux standard ou physiques (PBR) : surfaces laquées brillantes, verre translucide teinté aqua, chrome. Sol nacré très réfléchissant.
- Lumière du jour, claire et légèrement froide, venue d'une grande verrière en ciel. Ombres et reflets **simulés** sans toucher au moteur : dégradés, bandes de reflet « gloss » sur le verre.
- Formes arrondies partout : angles en gorge, bords en boudin, rien de pointu.
- Brouillard léger bleu ciel.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#d4f0fc` (bleu ciel pâle) |
| Ciel de la verrière | `#2f9ee8` (zénith) → `#bfe8ff` (horizon), nuages `#ffffff` |
| Murs (laque blanche) | `#f4fbff` |
| Bande de verre aqua (bas des murs) | `#5ccfe6` → `#b8f0fa` |
| Sol (nacré) | `#e6f5fb` |
| Plafond, gorges | `#ffffff` |
| Accent vert (herbe, feuilles) | `#7ccf3f` → `#c3f07a` |
| Accent bleu (interface, reflets) | `#1e88e5` |
| Cadres (chrome bleuté) | `#cfe6f2` |
| Texte, curseur | `#0b3c5d` (bleu marine) |

## Décor

Structure : une galerie aqua futuriste, lumineuse et ouverte. Murs laqués blancs, arrondis en gorge au plafond, et percés de **vitres en verre dépoli** (on ne voit du dehors que ses couleurs, jamais les formes) : un bandeau de fenêtres au-dessus des cadres sur toute la longueur, et le mur du fond vitré autour de la porte. Sous le bandeau, les murs latéraux restent pleins d'un bout à l'autre. Toutes les ouvertures sont cernées de boudins laqués blancs. Une bande de verre aqua court sous les cadres. Le sol est nacré et le plafond s'ouvre sur une **verrière en ciel** (dégradé bleu et nuages qui dérivent).
Objets, toujours hors de la zone des cadres (options choisies par l'équipe) :
- **Dehors, une ville éco-futuriste**, devinée seulement par ses couleurs à travers le verre dépoli : des tours blanches arrondies, vitrées d'aqua et couvertes de jardins en terrasses, des dômes de verre, un monorail, des éoliennes sur les collines, au-delà d'une pelouse parfaite. C'est l'utopie éco-tech qui y croit une dernière fois.
- **Bonsaïs** de part et d'autre de la porte, sur des socles ronds en laque blanche : un tronc épais et tortueux, des branches en spirale terminées par des plateaux de feuillage taillés « en nuages », dans des pots plats émaillés aqua, avec du terreau et de la mousse. Dehors, sur la pelouse, poussent des ficus.
- **Papillons morpho** bleus, et **feuilles** qui se détachent des bonsaïs et tombent en se balançant.
- **Lumière qui anticipe**, discrète : la bande de verre s'éclaire là où la caméra va aller, et y arrive avant elle.
- **Fausse note** : les feuilles et les papillons refont exactement le même trajet, en boucle, toutes les 20 s, avec le même petit saut au même endroit. Au bout d'un moment, on comprend que c'est un écran de veille. Il n'y a aucun texte.
- **Porte coulissante** en verre dépoli aqua, dans un cadre de laque blanche aux coins arrondis, avec des poignées chromées et une fine ligne de lumière entre les battants. Au survol, les battants s'entrouvrent et la lumière passe. L'enseigne est un bandeau de verre aqua intégré en haut du cadre, où « SECTION SUIVANTE → » défile doucement.
- **Cadres « verre flottant »** : l'image est prise entre deux plaques de verre aqua aux coins arrondis, décollées du mur par quatre plots chromés, avec une ombre douce sur la laque. Au survol, un halo aqua s'allume sur le mur et le cadre avance de quelques centimètres.
- **Notifications près des cadres** : une pastille de verre en haut à droite de chaque cadre, comme une notification système (« Recommandé pour vous », « Déjà ajouté à votre collection ✓ », « Vous allez adorer », « Choisi pour vous ✓ », « Correspond à vos goûts »). Le texte est tiré de l'id de la carte, donc il ne change pas. C'est un texte décoratif, pas le contenu des cartes.
- Abandonnés après essai : les baies du sol au plafond sur les côtés, la fenêtre d'assistant façon Vista, les murs végétaux et la jauge au-dessus de la porte (trop « Windows XP »), des arbres stylisés en sphères de verre (pas assez réalistes), puis des ficus dans la salle (remplacés par les bonsaïs).

## Placement des cartes

Comme en 2021–2025, pour la continuité : réparties régulièrement sur toute la longueur, par paires face à face (gauche puis droite, dans l'ordre chronologique). À 3 et 5 cartes, quinconce (`placement.json`, identique à 2021–2025). Le couloir reste à 14 m même à 5 ou 6 cartes : la zone d'exposition (6,5 m) suffit pour trois cadres par mur.

## Transition d'entrée

« L'ascenseur de verre » (`transition.jsx`, environ 2,5 s, option choisie par l'équipe). Deux portes de verre dépoli aqua, les mêmes que la porte coulissante de la salle, se referment sur l'écran. Pendant la montée, des bandes de lumière défilent derrière le verre, floues de vitesse, et un fin afficheur d'étage indique l'année qui défile. En bas, une petite pilule de verre affiche une seconde « Préférences appliquées automatiquement ✓ » : on n'a rien demandé. La cabine ralentit, et les portes s'ouvrent sur le couloir. En marche arrière, la cabine descend.
(Abandonnés après essai : « Je m'en occupe », avec une notification Vista, trop « fenêtre XP » ; la traversée de nuages dessinés, trop « anime ».)

## Moodboard

Aucune image (choix assumé). Références pour se repérer :
- Frutiger Aero et Frutiger Eco : fonds d'écran de Windows Vista et 7, bulles, gouttes d'eau, aurores, poissons, herbe sous un ciel bleu ;
- les interfaces en verre translucide (« Aero glass ») et les icônes brillantes en 3D des années 2006–2012 ;
- le retour de cette esthétique en 2025–2026 (articles Kittl, Creative Bloq, Guardian).

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
