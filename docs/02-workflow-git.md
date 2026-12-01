# 🌿 Git : le cycle d'une tâche

Tu préfères GitHub Desktop ? Mêmes étapes en clics : `02b-github-desktop.md`

**Les 2 branches**
- `dev` → site de l'équipe : https://web-dev-e7e61df7.up.railway.app
- `main` → site du jury : https://web-production-58a57dd3.up.railway.app

**`main` : jamais de push direct.** Sur `dev`, mieux vaut passer par une PR. Un petit correctif rapide poussé direct, ça passe : préviens juste l'équipe.

**Une tâche (< 1 h)**
```
git switch dev
git pull
git switch -c defi-b/ma-tache
```
Coder, tester avec `npm run dev`, puis :
```
git add .
git commit -m "Ajoute la page scores"
git push -u origin defi-b/ma-tache
```
Sur GitHub : **Compare & pull request** vers `dev`, si possible, demander un relecteur.

**Préfixe de branche** = ton pôle : `national/`, `defi-a/` ou `defi-b/`

**Ensuite**
- La CI doit être verte ✅ (rouge = on corrige d'abord, sauf urgence)
- Le responsable Git fusionne → le site de dev se met à jour tout seul
- Toutes les 2 h, le responsable Git livre `dev` sur `main` (le site du jury)

**Conflit ?**
```
git switch dev && git pull
git switch defi-b/ma-tache
git merge dev
```
Résoudre dans VS Code, puis `git add .`, `git commit`, `git push`.

Bloqué 10 min → on demande !
