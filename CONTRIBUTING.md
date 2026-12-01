# Règles Git de l'équipe

Le détail : **[docs/02-workflow-git.md](docs/02-workflow-git.md)** et **[docs/06-livraison.md](docs/06-livraison.md)**.

En bref :

1. **On travaille sur des branches partant de `dev`**, préfixées par le pôle :
   `national/...`, `defi-a/...`, `defi-b/...`.
2. **Pull request vers `dev`**, si possible relue par une autre personne, CI verte de préférence.
3. **Fusion** par le responsable Git (désigné le jour J).
4. **`dev` part sur `main` toutes les 2 h** (workflow « Livraison dev → main »). `main` = le site du jury.
5. **Jamais de push direct sur `main`** (c'est le site du jury). Sur `dev`, il vaut mieux passer par
   une PR, mais un petit correctif rapide poussé directement est toléré : prévenir l'équipe.
6. Une tâche tient en moins d'1 h. Plus long ? On la découpe.
