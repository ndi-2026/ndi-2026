# NDI 2026 · USMB

Base de l'équipe USMB pour la **Nuit de l'Info 2026** : une application web prête à l'emploi,
front + back + base de données, déployée sur une seule URL.

- **Front :** React + Vite (`client/`)
- **Back :** Node + Express (`server/`)
- **Base :** Supabase, PostgreSQL hébergé (migrations dans `db/migrations/`)
- **Hébergement :** Railway, un seul service : Express sert l'API **et** le front compilé
- **Licence :** MIT

> **Nouveau ?** Lis dans l'ordre : [PROJET.md](PROJET.md) (le projet et les technos),
> [docs/installation.md](docs/installation.md) (à faire avant la nuit), [docs/workflow-git.md](docs/workflow-git.md).

## Démarrer en 5 minutes

Prérequis : **Node 22.12 ou plus** (`node -v` pour vérifier, sinon [nodejs.org](https://nodejs.org) version LTS) et Git.

```bash
git clone https://github.com/ndi-2026/ndi-2026.git
cd ndi-2026
npm install
npm run dev
```

Ouvrir **http://localhost:5173**. Le voyant en haut à droite doit afficher « API ok ».

Ça marche **sans aucune configuration** : sans Supabase, l'API garde les données en mémoire
(perdues à chaque redémarrage). Pour utiliser la vraie base, voir plus bas.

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

## Brancher Supabase

1. Récupérer auprès d'Elliott (ou dans Supabase > Project Settings > API) l'URL du projet et la clé **service_role**.
2. Copier `.env.example` en `.env` à la racine et remplir les deux valeurs.
3. Relancer `npm run dev`. Le voyant doit afficher « base supabase ».

Les tables se créent avec les migrations : voir [docs/base-de-donnees.md](docs/base-de-donnees.md).

> La clé `service_role` donne tous les droits sur la base. Elle reste dans `.env` (ignoré par Git)
> et dans les variables Railway, **jamais** dans `client/` ni dans un commit.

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
  db.js              client Supabase
  test/              tests de l'API (node --test)
db/migrations/       changements de la base, numérotés (0001_items.sql...)
db/seed.sql          données de démo
scripts/             db.mjs (migrations), verifier.mjs (poste prêt ?)
docs/                workflow Git, base de données, installation, formation, check-lists
PROJET.md            le projet en cours + les technos (remplacé par la spec le jour J)
CONTEXTE.md          à donner à Claude au début de chaque conversation
CONTRIBUTING.md      règles Git de l'équipe (résumé)
```

## Ajouter une ressource (ex. « scores »)

1. **Base :** `npm run db:new -- scores`, copier le modèle de `0001_items.sql` ([détails](docs/base-de-donnees.md)).
2. **Back :** copier `server/routes/items.js` en `scores.js`, changer `TABLE`, puis dans `server/app.js` ajouter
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
| `dev` | _URL à ajouter (voir [docs/railway-dev.md](docs/railway-dev.md))_ | à chaque PR fusionnée |
| `main` | https://web-production-58a57dd3.up.railway.app | toutes les 2 h (livraison) |

Les PR vont vers `dev`. `dev` part sur `main` par le workflow « Livraison dev → main » : voir [docs/workflow-git.md](docs/workflow-git.md).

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
