# 🛠️ Installation (à faire AVANT jeudi, 20 min)

**1. Installer**
- Node.js LTS (22 ou +) : https://nodejs.org
- Git : https://git-scm.com/downloads
- VS Code : https://code.visualstudio.com
- (Facultatif) GitHub Desktop : https://desktop.github.com → voir `02b-github-desktop.md`

**2. GitHub**
- Créer un compte, envoyer ton pseudo à Elliott
- Accepter l'invitation : https://github.com/orgs/ndi-2026/invitation

**3. Configurer Git** (une fois, dans un terminal)
```
git config --global user.name "Prénom Nom"
git config --global user.email "ton-mail-github"
```

**4. Récupérer le projet** (ou avec GitHub Desktop : File → Clone repository)
```
git clone https://github.com/ndi-2026/ndi-2026.git
cd ndi-2026
npm install
npm run verifier
```
Tout doit être ✅. Sinon, le message dit quoi faire.

**5. Lancer**
```
npm run dev
```
Ouvrir http://localhost:5173 → le badge en haut à droite affiche « API ok ».

Tu as ta propre base de données en local, rien d'autre à installer. 🎉

**Ça coince ?**
- `npm` introuvable → redémarre le terminal
- PowerShell refuse `npm` → `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`
- Erreur au `git clone` → invitation GitHub pas acceptée
