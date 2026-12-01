# CONTEXTE (à coller au début de chaque conversation avec Claude)

## Le projet
Équipe USMB (9 personnes) à la Nuit de l'Info 2026, du jeudi 3 déc. 17h30 au vendredi 4 déc. ~8h.
Livrable : une application web en ligne, sous licence libre (MIT).

**Sujet national :** _à remplir à 17h30_
**Défis retenus :** _à remplir vers 18h (nom du défi, pôle, responsable)_
**URL prod (jury) :** https://web-production-58a57dd3.up.railway.app
**URL dev (équipe) :** https://web-dev-e7e61df7.up.railway.app
**Spec détaillée :** voir PROJET.md

## Stack (ne pas en changer sans l'accord du chef d'équipe)
- Front : React 19 + Vite, JavaScript (pas TypeScript), react-router-dom, CSS simple dans `client/src/index.css`.
- Back : Node 22 + Express 5, modules ES (`import`), dans `server/`.
- Base : PostgreSQL, en SQL via `db.query(sql, params)` de `server/db.js` (paquet `pg`).
  En ligne : Supabase (variable DATABASE_URL). En local : base PostgreSQL embarquée (PGlite, dossier `.local-db/`),
  migrations et données de démo appliquées au démarrage. Toujours des requêtes paramétrées (`$1`, `$2`).
- Authentification : Supabase Auth (`server/supabase.js`), seulement si SUPABASE_URL est défini.
- Hébergement : Railway, un seul service. `npm run build` compile le front, `npm start` lance Express qui sert tout.

## Conventions
- Le front n'appelle jamais Supabase directement : il passe par `client/src/api.js` → `/api/...`.
- Une ressource = une migration `db/migrations/000X_<nom>.sql` (créée par `npm run db:new -- <nom>`)
  + un fichier `server/routes/<nom>.js` + une page `client/src/pages/<Nom>.jsx`. Modèle à copier : `items`.
- Ne jamais modifier une migration existante : en créer une nouvelle. Toujours `enable row level security`.
- Interface : réutiliser `client/src/components/ui` (Button, Field, Card, Alert, Loading, EmptyState, Modal)
  et le hook `useApi` (`client/src/hooks/useApi.js`) pour charger des données.
- Réponses d'erreur de l'API : `{ "error": "message en français" }` avec le bon code HTTP.
- Route réservée aux connectés : middleware `requireAuth` (`server/middleware/requireAuth.js`), utilisateur dans `req.user`.
- Textes de l'interface en français. Accessibilité : labels sur les champs, contrastes suffisants.
- Aucun secret dans le code : tout passe par `.env` (modèle : `.env.example`).
- Tests de l'API dans `server/test/` (`npm test`).

## Git
- Branches de tâche créées depuis `dev` : `national/...`, `defi-a/...`, `defi-b/...` (ex. `defi-b/mode-sombre`).
- Pull request vers `dev`, relue par une autre personne, fusionnée par le responsable Git (Lohan, secours Theo).
- `dev` est livré sur `main` (le site du jury) toutes les 2 h. On ne pousse jamais directement sur `dev` ni `main`.

## Ce que j'attends de toi, Claude
- Du code qui s'insère dans cette structure, sans nouvelle dépendance sauf si je la demande.
- Des fichiers complets ou des modifications précises (chemin du fichier + code).
- Explications courtes, en français.
