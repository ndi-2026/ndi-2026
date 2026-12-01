# 🖱️ Git avec GitHub Desktop

Même workflow que `02-workflow-git.md`, sans ligne de commande.
Installer : https://desktop.github.com puis se connecter à son compte GitHub.

**Cloner (une fois)**
File → Clone repository → onglet GitHub.com → `ndi-2026/ndi-2026` → Clone.
Puis Repository → Open in Visual Studio Code, et dans le terminal de VS Code :
```
npm install
npm run dev
```

**Commencer une tâche**
1. En haut, Current branch → choisir **dev**
2. Fetch origin → Pull origin (se mettre à jour)
3. Current branch → New branch → `defi-b/ma-tache` → Create branch
4. Publish branch

**Enregistrer son travail**
1. Coder, tester avec `npm run dev`
2. Colonne de gauche : cocher les fichiers, écrire un résumé en bas (ex. « Ajoute la page scores »)
3. Commit to defi-b/ma-tache
4. Push origin

**Ouvrir la PR**
Bouton Create Pull Request (ou Preview Pull Request) → GitHub s'ouvre.
Vérifier **base : dev** → Create pull request → si possible, demander un relecteur.

**Récupérer le travail des autres**
Branch → Update from dev. Conflit ? Desktop le signale → Open in Visual Studio Code → choisir les bonnes lignes → Continue merge.

**À éviter**
- Commiter sur `main` : jamais. Sur `dev` : préférable de passer par sa branche (petit correctif rapide, ça passe)
- Vérifier le nom de la branche en haut avant de commiter
- Force push
