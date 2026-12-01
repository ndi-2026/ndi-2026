# À installer AVANT la Nuit de l'Info

À faire chez soi **avant jeudi 3 décembre**. Compter 30 à 45 minutes.
Le réseau du site sera saturé à 17h30 : tout doit être téléchargé avant.

## 1. Les logiciels

| Quoi | Version | Où | Vérifier |
|---|---|---|---|
| **Node.js** | 22 LTS ou plus (22.12 min.) | https://nodejs.org (bouton LTS) | `node -v` |
| **Git** | récent | https://git-scm.com/downloads | `git --version` |
| **VS Code** | récent | https://code.visualstudio.com | |
| **Navigateur** | Chrome ou Firefox à jour | | |
| **GitHub CLI** (conseillé) | récent | https://cli.github.com | `gh --version` |

Windows : installer Git **avant** d'ouvrir VS Code, et utiliser le terminal « Git Bash » ou PowerShell.

## 2. Les comptes

- [ ] Compte **GitHub**, pseudo donné à Elliott, **invitation à l'orga `ndi-2026` acceptée**
  (lien dans le mail ou sur https://github.com/orgs/ndi-2026/invitation).
- [ ] Compte **Claude** (claude.ai) qui marche.
- [ ] Rejoindre le groupe de discussion de l'équipe.

## 3. Configurer Git (une seule fois)

```bash
git config --global user.name "Prénom Nom"
git config --global user.email "le-mail-de-ton-compte-github"
gh auth login        # GitHub.com > HTTPS > Login with a web browser
```

Sans `gh` : au premier `git push`, une fenêtre de connexion GitHub s'ouvre (Windows et macOS).

## 4. Récupérer le projet et le lancer

```bash
git clone https://github.com/ndi-2026/ndi-2026.git
cd ndi-2026
npm install
npm run verifier     # doit afficher uniquement des ✅
npm run dev
```

Ouvrir http://localhost:5173 : la page s'affiche et le voyant en haut à droite dit « API ok ».

## 5. VS Code

À l'ouverture du dossier, VS Code propose les **extensions recommandées** : accepter.
(ES7+ React snippets, Prettier, Error Lens, GitLens, French Language Pack.)

## 6. Le premier exercice

Faire sa première PR : ajouter sa ligne dans `client/src/data/equipe.js`.
Mode d'emploi dans [formation.md](formation.md), étape 1. Si ça passe, tu es prêt.

## 7. Dans le sac le jour J

- [ ] Ordinateur + **chargeur**
- [ ] **Multiprise** (une par groupe de 3)
- [ ] Souris, casque
- [ ] Câble Ethernet / adaptateur USB-Ethernet si tu en as un (le wifi sature)
- [ ] Gourde, de quoi grignoter, un pull, une brosse à dents
- [ ] Carte étudiante

## Problèmes fréquents

| Symptôme | Solution |
|---|---|
| `npm` introuvable | Redémarrer le terminal (ou l'ordi) après avoir installé Node |
| `node -v` affiche 18 ou 20 | Désinstaller l'ancienne version, réinstaller la LTS |
| Port 5173 ou 3001 déjà utilisé | Fermer l'autre terminal qui fait tourner `npm run dev` |
| `Permission denied` au push | Invitation GitHub pas acceptée, ou `gh auth login` pas fait |
| PowerShell refuse `npm` (« scripts désactivés ») | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
