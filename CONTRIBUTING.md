# Règles Git de l'équipe

Le détail : **[docs/02-workflow-git.md](docs/02-workflow-git.md)** et **[docs/06-livraison.md](docs/06-livraison.md)**.

En bref :

1. **On travaille sur des branches partant de `dev`**, préfixées par le pôle :
   `national/...` (Elliott, Theo, Sam), `defi-a/...` (Lohan, Evan, Léo), `defi-b/...` (Lenny, Christer, Dimitri).
2. **Pull request vers `dev`**, relue et testée par une autre personne, CI verte.
3. **Fusion** par le responsable Git : Lohan (secours : Theo).
4. **`dev` part sur `main` toutes les 2 h** (workflow « Livraison dev → main »). `main` = le site du jury.
5. **On ne pousse jamais directement sur `dev` ni `main`.** Le dépôt est privé en plan Free :
   GitHub ne peut pas le bloquer techniquement, c'est une règle d'équipe.
6. Une tâche tient en moins d'1 h. Plus long ? On la découpe.
