# NDI 2026 · USMB

Base de l'équipe USMB pour la **Nuit de l'Info 2026** : une application web prête à l'emploi,
front + back + base de données, déployée sur une seule URL.

- **Front :** React + Vite (`client/`)
- **Back :** Node + Express (`server/`)
- **Base :** PostgreSQL : Supabase en ligne, PGlite en local (migrations dans `db/migrations/`)
- **Hébergement :** Railway, un seul service : Express sert l'API **et** le front compilé
- **Licence :** MIT

> **Nouveau ?** Lis dans l'ordre : [PROJET.md](PROJET.md) (le projet et les technos),
> [docs/01-installation.md](docs/01-installation.md) (à faire avant la nuit), [docs/02-workflow-git.md](docs/02-workflow-git.md).
> Les fichiers de `docs/` sont courts : on peut les coller tels quels sur Discord.

## Démarrer en 5 minutes

Prérequis : **Node 22.12 ou plus** (`node -v` pour vérifier, sinon [nodejs.org](https://nodejs.org) version LTS) et Git.

```bash
git clone https://github.com/ndi-2026/ndi-2026.git
cd ndi-2026
npm install
npm run dev
```

Ouvrir **http://localhost:5173**. Le voyant en haut à droite doit afficher « API ok ».

Ça marche **sans aucune configuration** : chacun a sa propre base PostgreSQL locale (dossier `.local-db/`),
créée au premier lancement avec les migrations et les données de démo. `npm run db:reset` pour repartir de zéro.

## Les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run dev` | Lance le front (port 5173) et l'API (port 3001) ensemble, avec rechargement auto |
| `npm test` | Lance les tests de l'API |
| `npm run build` | Compile le front dans `client/dist` |
| `npm start` | Lance Express, qui sert l'API et le front compilé (c'est ce que fait Railway) |
| `npm run verifier` | Vérifie que ton poste est prêt (Node, Git, accès GitHub...) |
| `npm run db:new -- nom` | Crée une migration SQL numérotée |
| `npm run db:migrate` | Applique les migrations manquantes (`DATABASE_URL` requis). Railway le fait seul à chaque déploiement |
| `npm run db:status` / `db:seed` | État des migrations / données de démo |

## La base de données

- **En local** : chacun a sa propre base PostgreSQL (PGlite, dans `.local-db/`, ignoré par Git).
  Rien à installer, les migrations et les données de démo s'appliquent à chaque `npm run dev`.
- **En ligne** : Supabase, une base pour le site de dev et une pour la prod (variable `DATABASE_URL` dans Railway).
- Le serveur parle SQL : `const { rows } = await db.query('select * from items where id = $1', [id]);`
- Modifier la base : [docs/05-migrations.md](docs/05-migrations.md).

La connexion des utilisateurs (Supabase Auth) ne marche que si `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY`
sont dans `.env` (à demander à Elliott). Ces clés restent dans `.env` (ignoré par Git) et dans Railway,
**jamais** dans `client/` ni dans un commit.

## Comment c'est rangé

```
client/              React + Vite
  src/pages/         une page par écran (Home = exemple items, Login, Equipe, Composants)
  src/components/ui/ composants réutilisables : Button, Field, Card, Alert, Loading, EmptyState, Modal
  src/hooks/useApi.js charger des données avec chargement + erreur
  src/data/          données statiques (equipe.js)
  src/api.js         TOUS les appels au back (fetch /api/...)
server/              Node + Express
  index.js           démarrage
  app.js             branche les routes /api/* puis sert client/dist
  routes/            une route par ressource (health, items, auth)
  middleware/        requireAuth : réserver une route aux connectés
  db.js              la base (db.query en SQL) ; supabase.js : connexion (Auth)
  test/              tests de l'API (node --test)
db/migrations/       changements de la base, numérotés (0001_items.sql...)
db/seed.sql          données de démo
scripts/             db.mjs (migrations), verifier.mjs (poste prêt ?)
docs/                fiches courtes (installation, Git, migrations, livraison, cours, check-lists)
PROJET.md            le projet en cours + les technos (remplacé par la spec le jour J)
CONTEXTE.md          le contexte technique du projet, à donner à l'IA
instructionia.md     comment l'IA doit répondre (à coller avec CONTEXTE.md)
CONTRIBUTING.md      règles Git de l'équipe (résumé)
```

## Ajouter une ressource (ex. « scores »)

1. **Base :** `npm run db:new -- scores`, copier le modèle de `0001_items.sql` ([détails](docs/05-migrations.md)).
2. **Back :** copier `server/routes/items.js` en `scores.js`, adapter les requêtes SQL, puis dans `server/app.js` ajouter
   `app.use('/api/scores', scoresRouter);`
3. **Front :** ajouter `getScores` / `addScore` dans `client/src/api.js`, créer `client/src/pages/Scores.jsx`
   (modèle : `Home.jsx`, avec `useApi` et les composants `ui`),
   ajouter la `<Route>` dans `App.jsx` et le lien dans `components/Header.jsx`.

## Authentification

Prête mais facultative. Routes : `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`.
Page : `/connexion`. Pour protéger une route : `router.post('/', requireAuth, ...)`, l'utilisateur est dans `req.user`.
Elle ne fonctionne qu'avec Supabase configuré (sinon réponse 503).

## Les deux sites

| Branche | Site | Mis à jour |
|---|---|---|
| `dev` | https://web-dev-e7e61df7.up.railway.app | à chaque PR fusionnée |
| `main` | https://web-production-58a57dd3.up.railway.app | toutes les 2 h (livraison) |

Les PR vont vers `dev`. `dev` part sur `main` par le workflow « Livraison dev → main » : voir [docs/06-livraison.md](docs/06-livraison.md).

## Déploiement (Railway)

Chaque fusion sur `main` (prod) ou `dev` (site de dev) est déployée automatiquement. Railway lit `railway.json` :
build `npm run build`, démarrage `npm start`, test de santé sur `/api/health`.
Avant chaque déploiement, Railway applique les migrations (`npm run db:migrate:deploy`).
Variables à définir dans Railway : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `DATABASE_URL` (Railway fournit `PORT`).
Chaque environnement a sa propre base Supabase.

## Accès

Le dépôt est **privé** pendant la nuit (demander une invitation à Elliott). Penser à le rendre public avant le rendu si le jury doit voir le code.

## Licence

[MIT](LICENSE) : la Nuit de l'Info demande une licence libre.
