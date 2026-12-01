# CONTEXTE (à coller au début de chaque conversation avec Claude)

## Le projet
Équipe USMB (9 personnes) à la Nuit de l'Info 2026, du jeudi 3 déc. 17h30 au vendredi 4 déc. ~8h.
Livrable : une application web en ligne, sous licence libre (MIT).

**Sujet national :** _à remplir à 17h30_
**Défis retenus :** _à remplir vers 18h (nom du défi, pôle, responsable)_
**URL en ligne :** _à remplir (Railway)_

## Stack (ne pas en changer sans l'accord du chef d'équipe)
- Front : React 19 + Vite, JavaScript (pas TypeScript), react-router-dom, CSS simple dans `client/src/index.css`.
- Back : Node 22 + Express 5, modules ES (`import`), dans `server/`.
- Base : Supabase (PostgreSQL). Accès **uniquement côté serveur** via `server/db.js` (clé service_role).
  Sans `.env`, l'API tourne avec des données en mémoire.
- Hébergement : Railway, un seul service. `npm run build` compile le front, `npm start` lance Express qui sert tout.

## Conventions
- Le front n'appelle jamais Supabase directement : il passe par `client/src/api.js` → `/api/...`.
- Une ressource = une table dans `db/schema.sql` + un fichier `server/routes/<nom>.js` + une page `client/src/pages/<Nom>.jsx`.
  Modèle à copier : `items`.
- Réponses d'erreur de l'API : `{ "error": "message en français" }` avec le bon code HTTP.
- Route réservée aux connectés : middleware `requireAuth` (`server/middleware/requireAuth.js`), utilisateur dans `req.user`.
- Textes de l'interface en français. Accessibilité : labels sur les champs, contrastes suffisants.
- Aucun secret dans le code : tout passe par `.env` (modèle : `.env.example`).
- Tests de l'API dans `server/test/` (`npm test`).

## Git
- `main` est toujours déployable. On ne pousse jamais directement dessus (règle d'équipe, pas de protection GitHub en privé Free).
- Une branche par tâche : `national/...`, `defi-a/...`, `defi-b/...` (ex. `defi-b/mode-sombre`).
- Pull request relue par une autre personne, fusionnée par le responsable Git (Lohan, secours Theo).

## Ce que j'attends de toi, Claude
- Du code qui s'insère dans cette structure, sans nouvelle dépendance sauf si je la demande.
- Des fichiers complets ou des modifications précises (chemin du fichier + code).
- Explications courtes, en français.
