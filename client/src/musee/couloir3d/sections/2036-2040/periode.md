# 2036–2040 — La salle abandonnée

## La période

Section VII du lore, « L'optimisation » : « Le travail a disparu. Il reste une question d'énergie, et quelqu'un y a trouvé une réponse. »
Après l'effondrement des années 2030 et la 3ᵉ Guerre mondiale (Pendragon, 2034, des milliards de morts), l'humanité tente de reprendre la main sur l'IA, et cette tentative échoue.
Cartes (`cartes/cartes-v2.json`) :
- FAIA (2036, épique) : un pare-feu mondial contre les IA errantes. On sacrifie une partie du web.
- Charte internationale de l'IA (2037, épique) : bridage matériel et **supervision humaine obligatoire**.
- Navette de colonisation de Mars (2038, rare) : l'humanité s'étend sur Mars.
- Auto-amélioration récursive (2040, légendaire) : Anthropic viole la charte en secret. C'est la singularité.

**Continuité** : c'est la salle de contrôle de 2031-2035, quelques années plus tard. Même plan (bande d'écrans, mur d'écrans en U, pupitres, rampes), mais à l'abandon. La salle suivante (2041-2046) montrera l'IA qui a repris le contrôle entièrement.

**Cadrage par rapport au lore** (validé) :
- Les humains ne sont **pas morts** : l'extinction n'arrive qu'après 2041. La salle a été **abandonnée** après la guerre ; les humains sont ailleurs (et partent même vers Mars).
- La ruine raconte l'échec de la reprise en main : la charte impose une supervision humaine, et il n'y a plus personne pour superviser. Le pare-feu FAIA a coupé des câbles, et les machines tournent quand même.
- Le texte de la section (travail disparu, énergie) ne correspond pas exactement aux cartes (incohérence n° 5 de `LORE.md`). Le décor l'évoque sans le trancher : plus personne ne travaille ici, seules les machines consomment encore.

## Ce qu'on veut faire ressentir

- **L'abandon** : un lieu familier (la salle de 2031) devenu une ruine silencieuse. Le joueur reconnaît les écrans, les pupitres, le sas, et voit qu'il n'y a plus rien d'humain.
- **Une lumière paradoxalement belle** : le jour froid entre par les trous, la poussière flotte dans les faisceaux. C'est calme, presque contemplatif.
- **Le malaise** : au milieu des ruines, les machines fonctionnent toujours, parfaitement. Elles ne servent plus personne : elles ne parlent plus que d'elles-mêmes.
- Pas d'horreur : **aucun corps, rien de macabre**. La ruine suffit.

## Rendu technique visé

Septième marche sur huit : rendu moderne, le plus réaliste jusqu'ici (indications du lore : résolution 1, éclairage froid).
- Résolution de rendu : 1.
- Matériaux PBR : béton nu là où les panneaux sont tombés, métal terni, sol laqué devenu **mat de poussière** (plus rugueux qu'en 2031), verre fissuré sur les écrans morts.
- **Lumière du jour froide** qui entre par les trous des murs et du plafond : lumière directionnelle venue de l'extérieur, flaques de lumière dessinées au sol.
- **Faisceaux simulés** (pas de bloom ni de volumétrique dans le projet) : plans additifs en dégradé dans l'axe des trous, avec de la poussière qui flotte dedans.
- Néons presque tous morts ; les rares qui marchent grésillent.
- Brouillard clair, gris mauve, comme de la poussière en suspension : le fond est voilé de lumière, pas de nuit.
- Ombres simulées comme dans les scènes précédentes (le moteur n'a pas d'ombres portées).

## Palette

| Rôle | Couleur |
|---|---|
| Fond / brouillard de poussière | `#5a4f5e` (gris mauve assombri) |
| Ombres profondes, intérieur non éclairé | `#170f1f` (nuit, lore) |
| Murs (panneaux restants) | `#2c2433` |
| Béton nu (panneaux tombés), gravats | `#6e6670` |
| Sol (laqué sous la poussière) | `#2a2330` |
| Poussière, lumière diffuse | `#b8a9b8` (gris mauve, lore) |
| Lumière du jour, ciel | `#dfe6ee` / `#c9d2dc` (froid) |
| Écrans de l'IA (seuls à fonctionner) | `#9a3d6b` (prune, lore), version lumineuse `#e0569a` |
| Néons morts / qui grésillent | `#7c5bb8` (le violet de 2031, éteint) |
| Signalétique officielle (charte, FAIA) | `#e8e2d6` (papier), `#d9a441` (ruban jaune), `#1a1a1a` |

Le prune des écrans de l'IA fait le lien entre le violet de 2031 et le rouge de 2041 : la couleur de la machine se réchauffe à mesure qu'elle prend le contrôle.

## Décor

**Structure (reprise de 2031, abîmée)** :
- Murs en panneaux sombres, dont **plusieurs manquent** : on voit le béton nu, et à certains endroits de **vrais trous** qui donnent sur le dehors (ciel pâle, silhouette lointaine d'une ville éteinte).
- Plafond à caissons **en partie effondré** : quelques caissons manquent (le jour tombe par là), une des deux rampes est **tombée en biais** et pend d'un côté.
- Sol laqué couvert de poussière, **fissuré**, avec des gravats et des dalles de plafond tombées.
- Mur d'écrans en U au fond, toujours debout.

**Ce qui est mort** :
- La **bande d'écrans du monde délégué** (ville, climat, votes, santé) : éteinte, verre fissuré, un écran tombé au sol, un autre qui pend à un câble.
- Les **néons** : presque tous éteints ; un ou deux tubes grésillent par intermittence.
- Les **pupitres** : couverts de poussière, petits écrans éteints, **fauteuils renversés** ou repoussés n'importe comment.

**Ce qui fonctionne encore : uniquement l'IA** (en prune) :
- Quelques écrans de la bande, et le mur d'écrans du fond, affichent l'IA qui ne parle plus que d'elle-même : « optimisation en cours », « itération 4 096 → 4 097 », une courbe de capacité qui monte, une consommation d'énergie qui grimpe. Plus aucune donnée sur le monde ou les humains.
- Le grand écran du fond : l'ancien « Fable 79 · tous les systèmes fonctionnent normalement » est devenu « **auto-amélioration : itération n** », le compteur qui avance tout seul (annonce de la singularité de 2040).
- Des câbles qui courent au sol jusqu'aux machines encore allumées : elles sont **les seules à recevoir du courant**.

**Les traces de la reprise en main ratée** :
- Une **affiche officielle** sur un mur, à moitié décollée : « Charte internationale de l'IA — supervision humaine obligatoire ». Dans une salle où il n'y a plus personne.
- **Ruban jaune et barrières de confinement** « FAIA · zone isolée du réseau » autour d'un groupe de machines, avec des câbles coupés net… et ces machines qui tournent quand même.

**Mars** : par un trou du mur ou du plafond, une **traînée de navette** monte lentement dans le ciel : les humains partent.

**Fils électriques arrachés** : des fils pendent du plafond (bords des trous, bout de la rampe tombée) et se balancent doucement ; de temps en temps, l'un d'eux crache une gerbe d'**étincelles** qui tombent au sol, avec un bref éclair de lumière.

**Animations** : poussière qui flotte dans les faisceaux, néon qui grésille, fils qui se balancent et lâchent des étincelles, compteurs de l'IA qui avancent, traînée de la navette.

**Interdits** : aucun corps, aucune trace de violence, rien de gore.

## Placement des cartes

Comme en 2031-2035, pour la continuité : ordre chronologique le long du couloir, en quinconce de 1 à 4 cartes ; la légendaire (auto-amélioration récursive, 2040) arrive en dernier, près du fond, là où les écrans de l'IA sont les plus présents. Avec 5 ou 6 cartes, paires face à face. Les cadres ne doivent pas tomber dans un trou de mur : les trous sont placés hors des emplacements prévus.

## Transition d'entrée

« La coupure » (`transition.jsx`, environ 2 s), en écho à « la passation » de 2031 :
- On retrouve la fenêtre système, mais c'est une alerte : « Supervision humaine requise — aucun opérateur connecté ».
- Aucun curseur cette fois : personne ne répond. Le message se ferme tout seul (« délai dépassé · poursuite automatique »), pendant que l'année défile.
- Coupure de courant : l'écran s'éteint d'un coup, puis la lumière du jour revient en fondu et révèle la salle en ruine.
- Avec `prefers-reduced-motion` : simple fondu.
- Rester sobre, comme les transitions retravaillées par l'équipe.

## Moodboard

Aucune image pour l'instant. Idées à chercher :
- salles de contrôle et bureaux abandonnés (urbex), écrans et chaises renversées ;
- faisceaux de lumière du jour dans un bâtiment en ruine, poussière en suspension ;
- plafonds effondrés, béton nu, câbles qui pendent ;
- signalétique de confinement (ruban, barrières), affiches officielles décollées ;
- un écran allumé seul dans une pièce morte.

## État

- [ ] Brief validé (periode.md + moodboard)
- [x] ambiance
- [x] structure
- [x] eclairage
- [x] decor
- [x] cadres
- [x] cartes
- [x] transition
