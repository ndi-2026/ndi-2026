# Formation des L1, le jour même

Objectif : que Sam, Léo et Dimitri puissent **prendre une tâche, la coder, ouvrir une PR**
sans être bloqués. Pas besoin de tout comprendre : il faut savoir **où modifier** et **à qui demander**.

Tout se fait **sur place, jeudi 3 décembre**, par un M2 (formateur désigné par Elliott).
Seul prérequis : arriver avec [l'installation](installation.md) faite et `npm run verifier` tout vert.
Chacun code à sa façon (avec ou sans IA) : la formation porte sur le projet et le workflow, pas sur un outil.

## Le déroulé

| Heure | Qui | Quoi |
|---|---|---|
| 17h30 | Tous | Lancement, lecture du sujet. Pendant que les M2 l'analysent, la formation commence |
| 17h45 – 18h30 | Formateur + 3 L1 | **Bloc 1 : Git et le projet** (ci-dessous), exercice 1 |
| 18h30 – 18h45 | Tous | Choix des défis, répartition : chaque L1 rejoint son pôle |
| 18h45 – 19h15 | Formateur + 3 L1 | **Bloc 2 : React et l'API**, appliqué à leur première vraie tâche |
| Toute la nuit | M2 du pôle | Micro-explications à chaque nouvelle tâche (5 min), relecture des PR |

Le formateur n'improvise pas : il suit les tableaux ci-dessous, écran partagé (ou vidéoprojecteur),
et chaque L1 tape sur son ordi en même temps.

## Bloc 1 : Git et le projet (45 min)

| # | Notion | À montrer en direct | Doc pour approfondir |
|---|---|---|---|
| 1 | Le terminal (5 min) | `cd`, `ls`, `pwd`, ouvrir le dossier dans VS Code (`code .`) | [MDN : la ligne de commande](https://developer.mozilla.org/fr/docs/Learn_web_development/Getting_started/Environment_setup/Command_line) |
| 2 | Comment c'est rangé (5 min) | `PROJET.md`, puis `client/` vs `server/`, la page `/composants` | [PROJET.md](../PROJET.md) |
| 3 | Git : pourquoi (5 min) | Un historique partagé ; une branche = un brouillon perso ; `dev` = site de l'équipe, `main` = site du jury | [workflow-git.md](workflow-git.md) |
| 4 | Le cycle (10 min) | `switch dev` → `pull` → `switch -c` → `add` → `commit` → `push` | [workflow-git.md](workflow-git.md) |
| 5 | La pull request (10 min) | Ouvrir une PR vers `dev`, lire la CI, relire celle d'un autre | [GitHub : à propos des PR](https://docs.github.com/fr/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests) |
| 6 | Le conflit (10 min) | Les 3 modifient la même ligne d'`equipe.js` : 2 conflits à résoudre dans VS Code | |

**Exercice 1 (pendant le bloc) :** ajouter sa ligne dans `client/src/data/equipe.js`,
ouvrir une PR vers `dev`, la faire fusionner, voir son prénom sur `/equipe` du site de dev.
Les 3 PR touchent le même fichier : c'est voulu, ça donne le conflit du point 6.

## Bloc 2 : React et l'API (30 min)

On montre chaque notion **dans le code existant**, puis le L1 l'applique à sa première tâche.

| # | Notion | À montrer dans le projet | Doc pour approfondir |
|---|---|---|---|
| 1 | JSX et composants | `pages/Equipe.jsx` : une fonction qui renvoie du HTML | [react.dev : Votre premier composant](https://fr.react.dev/learn/your-first-component) |
| 2 | Props | `components/ui/Card.jsx` : `title` et `children` | [react.dev : Props](https://fr.react.dev/learn/passing-props-to-a-component) |
| 3 | Afficher une liste | `.map()` dans `Equipe.jsx`, pourquoi `key` | [react.dev : Listes](https://fr.react.dev/learn/rendering-lists) |
| 4 | State | `useState` dans `Home.jsx` (le champ texte) | [react.dev : State](https://fr.react.dev/learn/state-a-components-memory) |
| 5 | Charger des données | `useApi(api.getItems)` : chargement, erreur, données | [MDN : fetch](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API/Using_Fetch) |
| 6 | API REST et JSON | `server/routes/items.js` : GET liste, POST crée | [MDN : HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP/Overview) |
| 7 | Les composants prêts | La page `/composants` : copier-coller | `client/src/components/ui/` |
| 8 | Accessibilité | Un `label` par champ, tout faire au clavier (Tab) | [checklist-accessibilite-eco.md](checklist-accessibilite-eco.md) |

**Exercice 2 :** directement leur première tâche du sujet (une page ou un composant d'affichage),
donnée par le M2 du pôle.

## Ce que les L1 font pendant la nuit

Des tâches **courtes et bien délimitées**, données par le M2 du pôle :
- une page ou un composant d'affichage à partir d'une maquette ;
- textes, contenus, images libres ;
- vérifier l'accessibilité et le parcours au clavier ;
- relire et tester les PR des autres sur le site de dev ;
- remplir la check-list de rendu.

## Règles pour les L1

1. Bloqué **10 minutes** ? On demande. Ce n'est pas une faute, c'est la règle.
2. Tester avant d'ouvrir la PR (`npm run dev`, cliquer partout).
3. Du code copié d'ailleurs (doc, IA, Stack Overflow) : le relire, le comprendre en gros, le tester.
4. Jamais `git push --force`, jamais de push sur `dev` ou `main`.

## Notions à éviter (pas le temps)

TypeScript, Redux, Next.js, Docker, tests unitaires du front, CSS-in-JS.
