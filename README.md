# NDI 2026 · USMB

Base de l'équipe USMB pour la **Nuit de l'Info 2026** : une application web prête à l'emploi,
front + back + base de données, déployée sur une seule URL.

- **Front :** React + Vite (`client/`)
- **Back :** Node + Express (`server/`)
- **Base :** Supabase, PostgreSQL hébergé (`db/schema.sql`)
- **Hébergement :** Railway, un seul service : Express sert l'API **et** le front compilé
- **Licence :** MIT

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

## Brancher Supabase

1. Récupérer auprès d'Elliott (ou dans Supabase > Project Settings > API) l'URL du projet et la clé **service_role**.
2. Copier `.env.example` en `.env` à la racine et remplir les deux valeurs.
3. Relancer `npm run dev`. Le voyant doit afficher « base supabase ».

La première fois seulement, créer les tables : Supabase > SQL Editor > coller `db/schema.sql` > Run.

> La clé `service_role` donne tous les droits sur la base. Elle reste dans `.env` (ignoré par Git)
> et dans les variables Railway, **jamais** dans `client/` ni dans un commit.

## Comment c'est rangé

```
client/              React + Vite
  src/pages/         une page par écran (Home = exemple items, Login = connexion)
  src/components/    morceaux réutilisables
  src/api.js         TOUS les appels au back (fetch /api/...)
server/              Node + Express
  index.js           démarrage
  app.js             branche les routes /api/* puis sert client/dist
  routes/            une route par ressource (health, items, auth)
  middleware/        requireAuth : réserver une route aux connectés
  db.js              client Supabase
  test/              tests de l'API (node --test)
db/schema.sql        tables + données de test
CONTEXTE.md          à donner à Claude au début de chaque conversation
CONTRIBUTING.md      règles Git de l'équipe
```

## Ajouter une ressource (ex. « scores »)

1. **Base :** dans `db/schema.sql`, copier le bloc `items`, renommer en `scores`, l'exécuter dans Supabase.
2. **Back :** copier `server/routes/items.js` en `scores.js`, changer `TABLE`, puis dans `server/app.js` ajouter
   `app.use('/api/scores', scoresRouter);`
3. **Front :** ajouter `getScores` / `addScore` dans `client/src/api.js`, créer `client/src/pages/Scores.jsx`,
   ajouter la `<Route>` dans `App.jsx` et le lien dans `components/Header.jsx`.

## Authentification

Prête mais facultative. Routes : `POST /api/auth/signup`, `POST /api/auth/login`, `GET /api/auth/me`.
Page : `/connexion`. Pour protéger une route : `router.post('/', requireAuth, ...)`, l'utilisateur est dans `req.user`.
Elle ne fonctionne qu'avec Supabase configuré (sinon réponse 503).

## Déploiement (Railway)

Chaque fusion sur `main` est déployée automatiquement. Railway lit `railway.json` :
build `npm run build`, démarrage `npm start`, test de santé sur `/api/health`.
Variables à définir dans Railway : `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` (Railway fournit `PORT`).

## Accès

Le dépôt est **privé** pendant la nuit (demander une invitation à Elliott). Penser à le rendre public avant le rendu si le jury doit voir le code.

## Licence

[MIT](LICENSE) : la Nuit de l'Info demande une licence libre.
