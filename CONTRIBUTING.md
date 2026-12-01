# Règles Git de l'équipe

1. **On ne pousse jamais directement sur `main`.** Chaque fusion sur `main` part en ligne.
   Le dépôt est privé en plan Free : GitHub ne peut pas bloquer techniquement les pushs sur `main`,
   c'est donc une règle d'équipe. Un push direct sur `main` casse potentiellement le site de tout le monde.
2. **Une branche par tâche**, préfixée par le pôle :
   - `national/...` : sujet national (Elliott, Theo, Sam)
   - `defi-a/...` : défis techniques (Lohan, Evan, Léo)
   - `defi-b/...` : défis interface (Lenny, Christer, Dimitri)
3. **Pull request** vers `main`, relue et testée par une autre personne. Les tests (GitHub Actions) doivent être verts.
4. **Fusion** par le responsable Git : Lohan (secours : Theo).
5. Une tâche tient en moins d'1 h. Plus long ? On la découpe.

## Le cycle d'une tâche

```bash
git switch main
git pull
git switch -c defi-b/ma-tache      # nouvelle branche

# ... coder, tester avec npm run dev ...

git add .
git commit -m "Ajoute la page des scores"
git push -u origin defi-b/ma-tache
```

Puis sur GitHub : **Compare & pull request**, décrire ce qui change, demander un relecteur.

## En cas de conflit

```bash
git switch main && git pull
git switch defi-b/ma-tache
git merge main          # résoudre les conflits dans l'éditeur, puis :
git add . && git commit
git push
```

Bloqué plus de 10 minutes ? Appeler le M2 du pôle ou le responsable Git.
