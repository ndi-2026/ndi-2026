# Workflow Git : dev, main et livraisons toutes les 2 h

## Le principe

```
ta branche ──PR──> dev ──(livraison toutes les 2 h)──> main
                    │                                   │
             site de dev (équipe)              site de prod (jury)
```

- **`dev`** : on y fusionne les PR toute la nuit. Le site de dev se met à jour à chaque fusion.
  Si quelque chose casse, ce n'est que le site de dev.
- **`main`** : ce que voit le jury. On n'y touche **que** par une livraison.
- Personne ne pousse directement sur `dev` ni sur `main`.

## Ta tâche, du début à la fin

```bash
git switch dev
git pull
git switch -c defi-b/page-scores     # préfixe : national/, defi-a/ ou defi-b/

# ... coder, tester avec npm run dev ...

git add .
git commit -m "Ajoute la page des scores"
git push -u origin defi-b/page-scores
```

Sur GitHub : **Compare & pull request**, base **`dev`** (c'est la base par défaut),
remplir le modèle, demander un relecteur. Le responsable Git fusionne quand :
- la CI est verte (tests + build + migrations) ;
- une autre personne a relu et testé.

Puis vérifier sur le **site de dev** que ça marche en ligne.

## Les livraisons (dev → main)

Toutes les 2 heures, le responsable Git (Lohan, secours Theo) :

1. Ouvre le site de dev et vérifie le parcours principal (5 min max).
2. Annonce « livraison dans 5 min » : on évite de fusionner pendant ce temps.
3. GitHub > **Actions** > **Livraison dev → main** > **Run workflow** (message facultatif).
   Le workflow relance tests + build sur `dev`, puis fusionne dans `main`. Railway applique les
   nouvelles migrations sur la base de prod, puis redéploie (voir [base-de-donnees.md](base-de-donnees.md)).
4. Vérifie le site de prod 2 à 3 minutes après.

| Livraison | Heure | Remarque |
|---|---|---|
| 1 | 19h30 | Première version en ligne, même vide |
| 2 | 21h30 | |
| 3 | 23h30 | |
| 4 | 1h30 | |
| 5 | 3h30 | |
| 6 | 5h30 | Fin des nouvelles fonctionnalités |
| 7 | 7h00 | **Dernière.** Après : seulement des correctifs urgents |

Si `dev` est cassé à l'heure de la livraison : on ne livre pas, on répare, on livre dès que c'est vert.

## Correctif urgent sur la prod

Seulement si le site du jury est cassé et que `dev` n'est pas livrable :

```bash
git switch main && git pull
git switch -c correctif/description
# corriger, tester
git push -u origin correctif/description
```

PR vers **`main`**, fusion par le responsable Git, puis **ramener le correctif dans dev** :
PR de `main` vers `dev` (ou `git switch dev && git pull && git merge origin/main && git push`).

## En cas de conflit

```bash
git switch dev && git pull
git switch defi-b/ma-tache
git merge dev          # résoudre les conflits dans l'éditeur, puis :
git add . && git commit
git push
```

Bloqué plus de 10 minutes ? Appeler le M2 du pôle ou le responsable Git.

## Règles d'or

1. Une tâche tient en moins d'1 h. Plus long ? On la découpe.
2. Petites PR, souvent. Une PR de 50 lignes se relit en 2 min, une de 800 jamais.
3. `git pull` sur `dev` avant de créer une branche.
4. Jamais de `git push --force` sur `dev` ou `main`.
5. Jamais de `.env` ni de clé dans un commit.
