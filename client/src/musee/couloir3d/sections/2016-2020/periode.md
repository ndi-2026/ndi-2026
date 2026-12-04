# 2016–2020 — Le musée instagrammable

## La période

Le tournant. L'environnement est encore là (accord de Paris, marches pour le climat, batteries géantes), mais l'IA s'installe sans bruit : AlphaGo, le Transformer, les deepfakes, les algorithmes de recommandation. Ce sont aussi les années des musées à selfies (Museum of Ice Cream, murs roses, arches, néons) et du fil Instagram.
Cartes provisoires actuelles : AlphaGo, batterie géante d'Hornsdale, première image d'un trou noir, vaccin à ARNm.

## Ce qu'on veut faire ressentir

Pop, avec du malaise. Tout le couloir est un musée à selfies : coloré, lisse, « fait pour être photographié ». Mais il est un peu trop parfait, trop mis en scène : premier sentiment d'être regardé. (Choix : pas de bascule froide vers 2020, le couloir reste instagrammable d'un bout à l'autre.)

## Rendu technique visé

Troisième marche sur huit : on quitte le rétro sans arriver au moderne (look PS3 / début de la HD).
- Résolution de rendu : 0.65.
- Textures lissées, 128 à 256 px.
- Matériaux standard un peu brillants (sol poli), vraies lumières ponctuelles.
- Brouillard léger et clair, couleur rose poudré grisâtre : une brume « filtre photo » plutôt qu'une obscurité.

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard | `#d6b9c3` (rose poudré grisé) |
| Murs | `#f0c4cc` (rose millennial) |
| Bas des murs, arche du fond | `#ec8f86` (corail) |
| Liserés | `#d4a95a` (or) |
| Sol (base terrazzo rosé) | `#f2dcd5` |
| Plafond | `#f9e9ec` |
| Cadres | `#c9a46a` (laiton) |
| Accent néon | `#ff4f9a` |
| Confettis Memphis | `#9ed8c6` (menthe) + néon, or, corail, blanc |

## Décor

Structure : murs rose en haut, aplat corail en bas avec un bord ondulé façon Memphis souligné d'or ; mur du fond en « mur à selfie » (grande arche corail autour de la porte, confettis Memphis) ; sol en terrazzo rosé poli ; plinthes et corniche blanc laqué.
Objets (dans `decor.jsx`), toujours hors de la zone des cadres (murs entre 1,2 et 2,4 m, de z 1,9 à z −4) :
- **Néons cursifs** qui grésillent de temps en temps : « but first, selfie » (mur gauche) et « good vibes only » (mur droit) au-dessus des cadres ; « #nofilter » et un cœur sur le mur à selfie, de part et d'autre de l'arche. Ils teintent le mur de rose et brillent à travers la brume.
- **Ring lights** sur trépied dans les coins près de la porte, braquées sur le joueur, avec un téléphone et un point REC qui clignote.
- **Compteurs de likes** (« ♥ 1 248 ») flottant au-dessus des ring lights, qui montent tout seuls : le malaise, on est filmé et noté.
- **Ballons métallisés** en deux grappes sous le plafond à mi-couloir, qui flottent doucement.
- **Confettis** au sol, plus nombreux le long des murs.
Pas de pièce maîtresse (balançoire, piscine à balles) : l'arche suffit comme photo spot.

**Porte** (`porte.jsx`, 2026-12-04, remplace la porte en bois du moteur) : porte laquée menthe (`#6fd6b4`, plus soutenue que la menthe des confettis pour ne pas griser sous la brume rose) dans l'arche corail, deux panneaux moulurés blancs, chambranle blanc laqué, poignée ronde dorée. Au-dessus, un néon cursif « next post → » à la place de l'enseigne. Au survol, le néon s'intensifie et la porte s'entrouvre sur une lueur rose.

## Placement des cartes

Ramassé vers l'entrée (`placement.json`) pour que tous les posts soient visibles dès le départ : rien au-delà de z 0.7, la fin du couloir reste à l'arche. Posts par paires face à face (gauche puis droite, dans l'ordre chronologique), sauf à 3 cartes (quinconce). Au moins 0.35 d'écart sur un même mur (2,3 m, soit environ 50 cm de mur entre deux posts de 1,8 m). Les néons peuvent passer au-dessus d'un post, comme une légende.

## Transition d'entrée

« Le fil qu'on scrolle » (`transition.jsx`, environ 2,5 s) : un téléphone monte sur un fond rose poudré ; on fait défiler un fil de posts aux couleurs de la palette pendant que l'année défile dans la barre du haut (dégradé orange, rose, violet). Le dernier post s'arrête au centre, le téléphone s'efface et son image devient une fenêtre qui s'agrandit jusqu'au plein écran : on entre dans le couloir comme dans une photo.

## Moodboard

Aucune image pour l'instant.

## État

- [ ] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
