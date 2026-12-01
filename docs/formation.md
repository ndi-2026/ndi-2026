# Formation des L1 (par un M2)

Objectif : que Sam, Léo et Dimitri puissent **prendre une tâche, la coder, ouvrir une PR**
sans être bloqués. Pas besoin de tout comprendre : il faut savoir **où modifier** et **à qui demander**.

Format conseillé : **2 séances de 1 h 30** avant jeudi (en visio ou en salle), écran partagé,
chacun tape sur son ordi. Puis 15 min de rappel jeudi à 17h.

## Séance 1 : les outils (Git et le projet)

| # | Notion | À montrer en direct | Doc à lire ensuite |
|---|---|---|---|
| 1 | Le terminal | `cd`, `ls`, `pwd`, ouvrir le dossier dans VS Code (`code .`) | [MDN : la ligne de commande](https://developer.mozilla.org/fr/docs/Learn_web_development/Getting_started/Environment_setup/Command_line) |
| 2 | Git : pourquoi | Un historique partagé ; branche = brouillon perso | [Git en 15 min (OpenClassrooms)](https://openclassrooms.com/fr/courses/7162856-gerez-du-code-avec-git-et-github) |
| 3 | Le cycle | `switch dev` → `pull` → `switch -c` → `add` → `commit` → `push` | [docs/workflow-git.md](workflow-git.md) |
| 4 | La pull request | Ouvrir une PR vers `dev`, lire la CI, relire celle d'un autre | [GitHub : à propos des PR](https://docs.github.com/fr/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests) |
| 5 | Le conflit | En provoquer un exprès à deux, le résoudre dans VS Code | |
| 6 | npm | `npm install`, `npm run dev`, ce qu'est `package.json` | |

**Exercice 1 (obligatoire avant jeudi) :** ajouter sa ligne dans `client/src/data/equipe.js`,
ouvrir une PR vers `dev`, la faire fusionner, voir son prénom sur `/equipe` du site de dev.

## Séance 2 : le code (React + API)

| # | Notion | À montrer dans le projet | Doc à lire ensuite |
|---|---|---|---|
| 1 | Comment c'est rangé | `PROJET.md`, puis `client/` vs `server/` | [PROJET.md](../PROJET.md) |
| 2 | JSX et composants | `pages/Equipe.jsx` : une fonction qui renvoie du HTML | [react.dev : Votre premier composant](https://fr.react.dev/learn/your-first-component) |
| 3 | Props | `components/ui/Card.jsx` : `title` et `children` | [react.dev : Props](https://fr.react.dev/learn/passing-props-to-a-component) |
| 4 | Afficher une liste | `.map()` dans `Equipe.jsx`, pourquoi `key` | [react.dev : Listes](https://fr.react.dev/learn/rendering-lists) |
| 5 | State | `useState` dans `Home.jsx` (le champ texte) | [react.dev : State](https://fr.react.dev/learn/state-a-components-memory) |
| 6 | Charger des données | `useApi(api.getItems)` : chargement, erreur, données | [MDN : fetch](https://developer.mozilla.org/fr/docs/Web/API/Fetch_API/Using_Fetch) |
| 7 | API REST et JSON | `server/routes/items.js` : GET liste, POST crée | [MDN : HTTP](https://developer.mozilla.org/fr/docs/Web/HTTP/Overview) |
| 8 | Les composants prêts | La page `/composants` : copier-coller | `client/src/components/ui/` |
| 9 | Accessibilité | Un `label` par champ, tout faire au clavier (Tab) | [docs/checklist-accessibilite-eco.md](checklist-accessibilite-eco.md) |
| 10 | Bien utiliser Claude | Coller `CONTEXTE.md`, demander des petits morceaux, **relire et tester** | [CONTEXTE.md](../CONTEXTE.md) |

**Exercice 2 :** créer une page `pages/APropos.jsx` avec une `Card`, l'ajouter dans `App.jsx`
et dans `Header.jsx`, PR vers `dev`. (On peut la supprimer ensuite.)

**Exercice 3 (bonus) :** ajouter un champ « emoji » à chaque membre dans `equipe.js` et l'afficher.

## Ce que les L1 feront pendant la nuit

Des tâches **courtes et bien délimitées**, données par le M2 du pôle :
- une page ou un composant d'affichage à partir d'une maquette ;
- textes, contenus, traduction, images libres ;
- vérifier l'accessibilité et le parcours au clavier ;
- relire et tester les PR des autres sur le site de dev ;
- remplir la check-list de rendu.

## Règles pour les L1

1. Bloqué **10 minutes** ? On demande. Ce n'est pas une faute, c'est la règle.
2. Tester avant d'ouvrir la PR (`npm run dev`, cliquer partout).
3. Le code donné par Claude : le relire, le comprendre en gros, le tester.
4. Jamais `git push --force`, jamais de push sur `dev` ou `main`.

## Notions à éviter (pas le temps)

TypeScript, Redux, Next.js, Docker, tests unitaires du front, CSS-in-JS.
