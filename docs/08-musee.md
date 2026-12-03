# 08 · Le jeu du musée (où toucher quoi)

Spec complète : `plans/musee-3d-dystopique-spec.md` (dossier du projet).

| Je veux… | Fichier |
|---|---|
| Ajouter/modifier une œuvre, une section, les probas de la roue, les répliques de la mascotte | `client/src/musee/data/musee.json` |
| Changer une règle (tirage, rareté complète, recharge des jetons) | `client/src/musee/regles.js` (+ tests `regles.test.js`) |
| Lire/écrire l'état du jeu (jetons, cartes, section) | `client/src/musee/store.js` : `useMusee()`, `actions`, `onEvenement()` |
| La roue | `client/src/musee/composants/Roue.jsx` (`<Roue />` autonome, `<Roue compact />` pour la tablette) |
| Le design de la carte d'une invention | champ `carte` de l'œuvre dans `musee.json` (image du recto) ; `null` = design par défaut (`Carte.jsx`) |
| Les doublons | `roue.doublons` (true = la roue peut redonner une carte) et `roue.prixRevente` (commune 1, rare 2, épique 3, légendaire 5) dans `musee.json` ; appli « Doublons » de la tablette |
| Les écrans du jeu | `musee/composants/Intro.jsx` (intro + billet), `Couloir2D.jsx` (couloir), `VueOeuvre.jsx` (cartel), `Tablette.jsx` (roue, doublons, plan, journal), `Bilan.jsx` (fin de visite) |
| Couleurs, polices, motifs | `client/src/index.css` : papier/encre, `--signal` (rouge réservé à l'IA), `.etiquette`, `.titre-serif`, `.theme-nuit` |
| Brancher la scène 3D | remplacer `<Couloir2D>` dans `client/src/pages/Musee.jsx` par le couloir 3D, mêmes props (voir l'en-tête de `Couloir2D.jsx` ; prop `focus` = tableau vers lequel la caméra se tourne) |
| Brancher le LLM de la mascotte | variable `MASCOT_API_URL` (et `MASCOT_API_KEY` si besoin) dans `.env` / Railway ; adapter le format dans `server/routes/mascotte.js` |

- Pages : `/` landing, `/musee` le jeu (plein écran), `/musee?jury=1` jetons illimités, `/a-propos`, `/equipe` (lien dans le footer). Images, chat et comptes sont retirés du site pour l'instant (le code serveur reste).
- Sauvegarde : directement dans `localStorage` (clé `musee-2046:v1`) ; `store.js` garde juste une copie en mémoire pour que tous les composants se mettent à jour ensemble. Menu ⚙ du jeu > Recommencer pour effacer.
- Clavier dans le musée : Tab/flèches, Entrée, Échap, **T** pour la tablette.
- Événements : `'tirage'`, `'carte-gagnee'` et `'doublon'` `{ oeuvre, tiree, donnee, doublon }`, `'section-changee'` `{ section }`.
- Le contenu de `musee.json` est un **brouillon** : l'équipe le remplace.

- Parcours : intro de Unit-46 → billet d'entrée → couloir (8 salles) → porte « Sortie » de la salle VIII (ou Options > Terminer la visite) → bilan. « Rester encore un peu » ramène dans le couloir.
- Direction artistique : institution sobre (papier, encre, serif Newsreader, mono IBM Plex Mono). Pas de dégradés décoratifs ni d'emojis ; le rouge n'apparaît qu'avec la machine.
