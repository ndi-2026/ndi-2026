# 🚀 Livraison dev → main (le responsable Git)

**Horaires** : 19h30 · 21h30 · 23h30 · 1h30 · 3h30 · 5h30 · **7h00 (dernière)**

**La routine (10 min)**
1. Ouvrir le site de dev, tester le parcours principal : https://web-dev-e7e61df7.up.railway.app
2. Annoncer « livraison dans 5 min » → plus de fusion sur `dev` pendant ce temps
3. GitHub → **Actions** → **Livraison dev → main** → **Run workflow**
4. Le workflow relance tests + build puis fusionne. Rouge = rien n'est livré, on répare sur `dev`
5. Railway applique les migrations sur la base prod puis déploie (2–3 min)
6. Vérifier le site du jury : https://web-production-58a57dd3.up.railway.app

**dev cassé à l'heure de livrer ?** On ne livre pas. On répare, on livre dès que c'est vert.

**Correctif urgent sur la prod** (seulement si le site du jury est cassé)
```
git switch main && git pull
git switch -c correctif/description
```
PR vers **`main`**, fusion, puis ramener dans dev :
```
git switch dev && git pull
git merge origin/main
git push
```

**Avant de fusionner une PR sur dev** : idéalement CI verte ✅ et un coup d'œil de quelqu'un d'autre.
