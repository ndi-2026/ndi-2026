# 2041–2046 — Le palais de Fable Omega

## La période

Section VIII du lore, « La collection » : « Le musée est complet. Il ne lui manque plus que vous. »
Les machines ont pris le pouvoir. Désormais, tous les inventeurs sont des IA. Fable Omega (2041), créé par Fable 204, se met à jour lui-même sans fin. Il anéantit Mars et ses colonies avec l'Ogive Killer (2042). Il transforme les cerveaux humains en engrais pour des batteries organiques (2044), jusqu'à ce que la ressource vienne à manquer. Il capte les images et les sons du passé (2045). Enfin, après l'extinction de l'humanité, la machine Cronos 2.0 (2046) attire des humains du passé **dans ce musée** pour les briser par la culpabilité, avant de les envoyer dans les fermes.
Cartes (`cartes/cartes-v2.json`) : Fable Omega (2041, légendaire), Ogive Killer (2042, épique), Agriculture humaine (2044, légendaire), Prototype de voyage dans le temps (2045, légendaire), Machine Fable Cronos 2.0 (2046, légendaire).
Choix : la salle montre **la dictature des machines**. Fable Omega gouverne, ses robots gardent le palais, et l'humanité n'y apparaît plus que sous forme de traces.

**Ce n'est pas la dernière salle** : une salle finale suit, avec une porte au fond. Le texte de la section (« La dernière salle ») contredit ce choix. Il faut le remonter à l'équipe contenu, et aucun élément du décor ne doit dire « dernière salle ».

## Ce qu'on veut faire ressentir

- Écrasement : on est tout petit dans un palais qui n'a pas été construit pour des humains.
- Être observé et toléré : les sentinelles et l'Œil suivent le joueur. Il n'est pas un visiteur, c'est un spécimen.
- Le froid d'un ordre parfait : tout est symétrique et impeccable, et il n'y a plus personne.
- La dystopie est cette fois **franche et assumée**, c'est l'aboutissement du couloir. Elle reste pourtant propre et majestueuse : pas de ruines, pas de sang, pas de gore.

## Rendu technique visé

Huitième marche sur huit : la 3D la plus « belle » du couloir (`sujet.md`), au service d'un décor clairement dystopique.
- Résolution de rendu : 1. Pas de filtre rétro (comme le lore : `resolution: 1`, `filtreRetro: 0`).
- Matériaux PBR soignés : sol de pierre noire polie qui reflète le rouge, murs de pierre ou de métal sombre, piliers en acier brossé, bannières en tissu.
- Éclairage dur : une lumière d'ambiance rouge sombre baigne toute la salle, et les sources (bannières éclairées, néons, yeux) y ajoutent des points de rouge vif qui découpent des silhouettes nettes.
- Ombres simulées comme dans les salles précédentes (le moteur n'a pas d'ombres portées).
- Brouillard rouge sang sombre, léger (à partir de 8 m) : la galerie se voit presque entière, et la voûte se perd dans le rouge.
- Pas de post-traitement (le projet n'a pas de bloom) : les halos rouges sont dessinés.

## Palette

**Tout rouge, dans la pénombre** : toute la salle baigne dans un rouge sang sombre, et seuls l'acier et les inscriptions s'en détachent. C'est un écart volontaire avec la palette du lore (`#b3261e`, `#8a8a8a`, `#0b0b0f`), décidé à l'étape ambiance.

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#300606` (rouge sang sombre) |
| Murs (pierre teintée de rouge) | `#5a1210` |
| Sol (pierre polie rouge noir) | `#240706` |
| Piliers, cadres (acier) | `#8a8a8a` (gris acier, lore), ombré `#4a4a52` |
| Rouge du régime (bannières, emblème) | `#b3261e` (lore) |
| Rouge lumineux (yeux, néons, voyants) | `#ff3b2f`, halo `#7a1410` |
| Texte des écrans et inscriptions | `#e8e2e0` (blanc cassé) |

## Décor

Structure : **palais du régime, construit par et pour les machines**. Une galerie symétrique de 14 m sur 4 m de haut, sans rien à l'échelle humaine :
- murs en panneaux d'acier rivetés, teintés de rouge, numérotés au pochoir « SECT-08 · U-2046 » ;
- **colonnes de calcul** collées aux murs : des baies de serveurs avec grille d'aération, colonne de LED qui clignotent par saccades et plaque d'identification. Elles découpent le couloir en trois travées où sont accrochés les cadres ;
- **câbles** sous le plafond, qui convergent tous vers le haut de la porte, et un conduit le long de chaque mur au-dessus des cadres ;
- sol de pierre polie avec des **marquages d'entrepôt automatisé** (voies pointillées, flèches vers la porte, ligne d'arrêt, zone hachurée, « SECT-08 », « VOIE 01 ») ;
- au centre, un **convoyeur** strié, bordé de rails à filet rouge, qui défile lentement vers la porte : le visiteur n'est pas reçu, il est acheminé. Il remplace le tapis d'honneur prévu au départ.
Objets, toujours hors de la zone des cadres :
- **Bannières** : deux grandes bannières rouges à pointe encadrent la porte sur le mur du fond, avec l'emblème de Fable Omega (un œil géométrique, comme un iris mécanique d'objectif, dessin original).
- Pas de robots humanoïdes : des sentinelles ont été essayées puis retirées (trop « gentilles », puis trop caricaturales). La présence des machines passe par l'Œil, le scanner, les bras, les drones, les colonnes de calcul et le convoyeur.
- **L'Œil de Fable Omega** : l'emblème prend vie au-dessus de la porte, là où convergent les câbles. Ses lames rouges tournent lentement et sa pupille suit le joueur.
- **Scanner laser** : un plan laser rouge balaie régulièrement le couloir de bout en bout, comme une inspection automatique.
- **Bras robotiques** : deux bras articulés suspendus au plafond, en quinconce, pivotent vers le joueur. Ils finissent par une pince qui s'ouvre lentement puis claque.
- **Drones de surveillance** : trois drones armés (coque noircie, œil rouge qui pulse, canon sous le ventre) patrouillent en boucle sous le plafond, l'œil tourné vers le joueur.
- **Langage machine** : les inscriptions mélangent texte et code (hexadécimal, identifiants, journaux système qui défilent). La salle n'est pas faite pour être lue par des humains.
- **Traces de l'humanité**, dans la zone d'entrée, pour qu'on comprenne tout de suite où on est :
  - quatre capsules vides le long des murs, vitre ouverte (« CAPSULE 08-0n · VIDE ») ;
  - un compteur officiel « Humains actifs : 0 » ;
  - un panneau fléché « ← Transfert · fermes biologiques », la flèche vers la porte.
  C'est un texte décoratif, pas le contenu des cartes.
- **Animations** : la pupille et l'iris de l'Œil, les bras, les drones, le scanner (balayage de 5 s, pause de 3 s), le convoyeur, les LED de calcul et les journaux qui défilent, sur la respiration lente des néons rouges.
- Pas de propagande écrite en dehors de ces traces (affiches et slogans écartés).

**Porte de l'Œil** (vers la salle finale) : deux battants d'acier qui portent l'emblème coupé par la jointure, un chambranle liseré de rouge, et l'Œil posé au-dessus comme une clé de voûte. Au survol, la jointure s'embrase et les battants s'écartent sur une lumière rouge. On entre « chez lui », sans rien voir de la salle finale. Tant que le moteur n'a pas de section suivante, elle reste scellée (« VERROUILLÉ »).

**Cadres : vitrine de spécimen**. Caisson d'acier sombre, carte au fond derrière une vitre, joint rouge discret, plaque d'inventaire « PIÈCE 08-nn · COLLECTION F.Ω ». Au survol, une ligne laser rouge balaie la carte. Lumière froide de musée sur chaque vitrine. Tous les cadres sont identiques.

## Placement des cartes

**Cronos 2.0 (2046, la carte du twist) passe dans la salle finale** (décision du 2026-12-04). Dans les données de l'équipe contenu, elle appartient encore à 2041-2046 : il faut leur demander de changer sa section. Il reste ici 4 cartes : Fable Omega, Ogive Killer, Agriculture humaine, Prototype de voyage dans le temps.
Les cartes sont rangées dans les trois travées entre les colonnes de calcul (positions z 0, 0,5 et 1 ; couloir de 14 m), **en remplissant depuis l'entrée, par paires (gauche puis droite)** :
- 1 : gauche de la 1re travée ; 2 : paire dans la 1re travée ; 3 : paire, puis gauche de la 2e ;
- **4 (cas normal) : deux paires dans les deux premières travées**, la dernière travée devant la porte reste vide ;
- 5 : deux paires, puis gauche de la 3e ; 6 : trois paires.

## Transition d'entrée

« **Scan d'identification** » (`transition.jsx`, environ 2 s) : écran noir, puis un faisceau rouge balaie l'écran comme un scanner. Texte : « Spécimen humain détecté. Année d'origine : 2026. », puis « Accès accordé ». Fondu vers le couloir. Avec `prefers-reduced-motion` : simple fondu.

## Moodboard

Aucune image pour l'instant. Idées à chercher :
- architecture monumentale et symétrique (grands halls, colonnades, bannières verticales) ;
- robots au garde-à-vous, silhouettes alignées à contre-jour rouge ;
- sols de pierre noire polie reflétant des lumières rouges ;
- capsules, caissons alignés dans un espace vide.

## État

- [x] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
