# NDI 2026 · USMB

Base de l'équipe USMB pour la **Nuit de l'Info 2026** : une application web prête à l'emploi,
front + back + base de données, déployée sur une seule URL.

- **Front :** React + Vite + Tailwind CSS + shadcn/ui + Magic UI (`client/`)
- **Back :** Node + Express (`server/`)
- **Base :** PostgreSQL : Supabase en ligne, PGlite en local (migrations dans `db/migrations/`)
- **Hébergement :** Railway, un seul service : Express sert l'API **et** le front compilé
- **Licence :** MIT

![Comment tout est connecté](docs/architecture.svg)

> **Nouveau ?** Lis dans l'ordre : [PROJET.md](PROJET.md) (le projet et les technos),
> [docs/01-installation.md](docs/01-installation.md) (à faire avant la nuit), [docs/02-workflow-git.md](docs/02-workflow-git.md).
> Les fichiers de `docs/` sont courts : on peut les coller tels quels sur Discord.

## Défi CESI — Mascotte

**Site :** https://web-dev-e7e61df7.up.railway.app/

**Le concept.** Unit-46 est le robot conservateur du musée : guide dans le couloir, croupier aux tables de jeu.
Il prend la parole à des moments précis du jeu, répond aux questions dans le chat (modèle d'IA de l'équipe, avec des
répliques écrites de secours) et réagit quand on clique sur lui. Son humeur suit la collection : chaleureux au début,
de plus en plus froid, puis hostile, jusqu'à chasser le joueur quand toutes les cartes sont obtenues. Pour ne pas
noyer l'écran, il ne commente jamais un résultat et ne répète pas un message déjà dit (une fois par table et par salle).

**Situations déclenchantes, et comment les reproduire**

1. **Arriver à une table** : menu titre › Jeux. Le croupier accueille le joueur selon sa situation (jetons, mode jury,
   collection). Changer d'onglet (Machine à sous, Blackjack) : nouvel accueil.
2. **Lancer un jeu** : « Lancer » à la roue. Unit-46 annonce « Rien ne va plus » et sursaute.
3. **Blocage, plus de jetons** : sans le mode jury, jouer dix parties (un jeton chacune). Le bouton se grise ; en
   passant à une autre table, le croupier explique qu'il faut attendre la recharge (un jeton par minute).
4. **Entrer dans une salle** : « Entrer dans le musée », puis passer une porte. Le guide présente chaque salle.
5. **Changement d'humeur** : Options › Collection › Débloquer toutes les cartes, puis revenir aux Jeux ou dans le
   musée. Unit-46 devient hostile, le croupier se dessine fâché.
6. **Lui parler, cliquer sur lui** : écrire dans le chat ; cliquer sur le robot (bavardage de robot, ou une fois sur
   dix un « hee-hee » dansé).
7. **Erreur du modèle d'IA** : si le serveur du modèle est injoignable ou trop lent, le statut passe à « hors ligne »
   et Unit-46 répond par une réplique écrite. Le chat ne bloque jamais.

Inactivité : Unit-46 ne réagit pas quand le joueur ne fait rien ; il ne parle que lorsque le jeu bouge.

**Régler ou couper l'intrusion.** Unit-46 n'a pas de réglage d'intrusion et ne peut pas être coupé : il est un
élément central de l'histoire (son humeur et ses messages mènent à la révélation finale), le retirer casserait le
scénario. L'intrusion est limitée par conception : un seul message automatique par table et par salle (mémorisé pour
l'onglet), aucun commentaire sur les résultats, chat réductible (bouton « Réduire » sur petit écran), historique du
chat conservé au rechargement, et son coupé partout avec la touche M. Pas de bonus.

## Démarrer en 5 minutes

Prérequis : **Node 22.12 ou plus** (`node -v` pour vérifier, sinon [nodejs.org](https://nodejs.org) version LTS) et Git.

```bash
git clone https://github.com/ndi-2026/ndi-2026.git
cd ndi-2026
npm install
npm run dev
```

Ouvrir **http://localhost:5173** (l'écran titre du jeu). Le voyant « API ok » est en bas des pages du site,
par exemple **http://localhost:5173/a-propos**.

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
| `npm run db:new -- nom` | Crée une migration SQL datée (`20261203221530_nom.sql`) |
| `npm run db:migrate` | Applique les migrations manquantes (`DATABASE_URL` requis). Railway le fait seul à chaque déploiement |
| `npm run db:status` / `db:seed` | État des migrations / données de démo |

## La base de données

- **En local** : chacun a sa propre base PostgreSQL (PGlite, dans `.local-db/`, ignoré par Git).
  Rien à installer, les migrations et les données de démo s'appliquent à chaque `npm run dev`.
  Pour la voir dans DBeaver, pgAdmin ou TablePlus : `postgres://postgres@localhost:5433/postgres` pendant `npm run dev`.
- **En ligne** : Supabase, une base pour le site de dev et une pour la prod (variable `DATABASE_URL` dans Railway).
- Le serveur parle SQL : `const { rows } = await db.query('select * from items where id = $1', [id]);`
- Modifier la base : [docs/05-migrations.md](docs/05-migrations.md).

`DATABASE_URL` contient le mot de passe de la base : il reste dans Railway (et `.env` si besoin),
**jamais** dans `client/` ni dans un commit.

## Comment c'est rangé

```
client/              React + Vite
  src/pages/         une page par écran (voir « Pages » plus bas)
  src/musee/         le jeu : règles, store, données (musee.json), roue, cartes, mascotte (voir docs/08-musee.md)
  src/components/ui/ composants shadcn/ui (button, input, select, tabs, dialog, table, chart, calendar...)
  src/components/magicui/ effets Magic UI (marquee, shimmer-button, number-ticker, border-beam...)
  src/demos/         exemples de la page /composants (le code affiché = le code qui tourne)
  src/components/    nos composants : Header, Footer, Logo, PageHeader, AuthLayout, Field, Loading, EmptyState, ImageUpload
  src/hooks/useAuth.jsx  utilisateur connecté partout : const { user, login, signup, logout } = useAuth()
  src/index.css      Tailwind + couleurs du thème (clair et sombre)
  src/hooks/useApi.js charger des données avec chargement + erreur
  src/hooks/useSocket.js temps réel : useSocket(), useSocketEvent('evenement', handler)
  src/data/          données statiques (equipe.js)
  src/api.js         TOUS les appels au back (fetch /api/...)
server/              Node + Express
  index.js           démarrage
  app.js             branche les routes /api/* puis sert client/dist
  routes/            une route par ressource (health, items, auth, uploads, mascotte : proxy vers le LLM)
  middleware/        requireAuth / requireAdmin : réserver une route
  db.js              la base (db.query en SQL) ; auth.js : mots de passe et sessions
  realtime.js        temps réel (Socket.IO) : chat d'exemple et personnes en ligne
  test/              tests de l'API et du temps réel (node --test)
db/migrations/       changements de la base, datés, appliqués dans l'ordre (0001_items.sql, 0002_users.sql, puis 2026...)
db/seed.sql          données de démo
scripts/             db.mjs (migrations), verifier.mjs (poste prêt ?)
docs/                fiches courtes (installation, Git, migrations, livraison, cours, check-lists)
PROJET.md            le projet, la stack, les conventions (spec ajoutée le jour J)
instructionia.md     comment l'IA doit répondre (à coller avec PROJET.md)
```

## Ajouter une ressource (ex. « scores »)

1. **Base :** `npm run db:new -- scores`, copier le modèle de `0001_items.sql` ([détails](docs/05-migrations.md)).
2. **Back :** copier `server/routes/items.js` en `scores.js`, adapter les requêtes SQL, puis dans `server/app.js` ajouter
   `app.use('/api/scores', scoresRouter);`
3. **Front :** ajouter `getScores` / `addScore` dans `client/src/api.js`, créer `client/src/pages/Scores.jsx`
   (modèle : `Exemple.jsx`, avec `useApi` et les composants `ui`),
   ajouter la `<Route>` dans `App.jsx` et le lien dans `components/Header.jsx` (tableau `LIENS`) ou `Footer.jsx`.

## Pages

| Route | Fichier | Rôle |
| --- | --- | --- |
| `/` | `Home.jsx` | écran titre (moniteur cathodique) : menu, la roue avec le croupier, options, crédits |
| `/musee` | `Musee.jsx` | le jeu en plein écran (`/musee?jury=1` : jetons illimités) |
| `/a-propos`, `/equipe` | `APropos.jsx`, `Equipe.jsx` | le projet ; l'équipe |
| `/exemple` | `Exemple.jsx` | modèle complet front + API + base (items) |
| `/composants` | `Composants.jsx` | design system |

Les pages de comptes, d'images et de chat ont été retirées du site (le code serveur reste, voir plus bas).
Les liens vers L'équipe, Composants et Exemple API sont dans le panneau Crédits de l'écran titre.

## Authentification

Comptes maison, dans notre base (marche aussi en local). Rôles : `user` (par défaut) et `admin`.

- `POST /api/auth/signup` `{ username, email, password }` : l'inscription demande les deux
- `POST /api/auth/login` `{ identifiant, password }` : identifiant = nom d'utilisateur **ou** email
- `GET /api/auth/me`, `POST /api/auth/logout`, `GET /api/auth/users` (admins seulement)

Les pages de connexion ont été retirées du site ; `useAuth()` reste côté front.
**Sur le site du jury**, `server/app.js` ne branche ni `/api/auth` ni `/api/uploads` et refuse `POST /api/items`
(personne ne crée de compte ni ne dépose d'image par l'API). Tout reste actif en local et sur le site de dev. Protéger une route : `router.post('/', requireAuth, ...)` ou `requireAdmin`.
L'utilisateur est dans `req.user`.

**Comptes de test** (en local et sur le site de dev, **jamais** sur le site du jury) :
`admin` / `admin` (rôle admin) et `user` / `user`. Ils sont dans `db/seed.sql`.

## Interface : Tailwind + shadcn/ui + Magic UI

Design system : [shadcn/ui](https://ui.shadcn.com/docs/components) et [Magic UI](https://magicui.design/docs/components) pour les animations (licence MIT tous les deux). Les composants sont copiés
dans `client/src/components/ui/` : c'est notre code, on peut les modifier. Tout est visible sur `/composants`,
avec pour chaque composant un exemple vivant et son code à copier (« Voir le code ») : les exemples sont dans `client/src/demos/`.
La section « Vitrine » montre des blocks prêts à reprendre (tableau de bord, connexion), des graphiques aux couleurs du thème et les effets Magic UI.

```js
import { Button } from '@/components/ui/button';   // @/ = client/src/
import { toast } from 'sonner';                     // toast.success('Enregistré !')
```

**Ajouter un composant** (liste sur le site de shadcn) : `cd client` puis `npx shadcn@latest add select`
(remplacer `select`), ou `npx shadcn@latest add @magicui/marquee` pour Magic UI. Il arrive en `.jsx` dans `components/ui/`, déjà aux couleurs du thème.
Couleurs : `client/src/index.css` ; en classes : `bg-primary`, `text-muted-foreground`, `text-destructive`, `text-success`...

## Temps réel (websockets)

[Socket.IO](https://socket.io/fr/docs/v4/) sur le même port que l'API : rien à configurer, en local comme sur Railway.
Exemple : la démo sur `/composants`, à ouvrir dans deux onglets. Serveur : `server/realtime.js`.

```js
// serveur (realtime.js, dans io.on('connection')) : recevoir puis prévenir tout le monde
socket.on('vote', (choix, ack) => { /* ... */ io.emit('votes', total); ack?.({ ok: true }); });
// depuis une route Express
req.app.get('io').emit('items:nouveau', item);

// React
const socket = useSocket();                 // @/hooks/useSocket.js
useSocketEvent('votes', (total) => setTotal(total));
socket.emit('vote', 2);
```

Si on est connecté, le serveur connaît l'utilisateur : `socket.data.user` (sinon `null`).
Les messages du chat sont gardés en mémoire (30 derniers) : à mettre en base si on doit les garder.

## Images

`POST /api/uploads` (connecté, formulaire avec un champ `image`) : jpg, png, webp ou gif, 5 Mo max. Renvoie `{ id, url, username, created_at }`.
`GET /api/uploads` : le feed, toutes les images envoyées (table `images`).
Côté front : `<ImageUpload onUploaded={(image) => ...} />` (`@/components/ImageUpload.jsx`) (exemple sur `/composants`), ou `api.uploadImage(file)`.
On enregistre l'URL en base (ex. colonne `image_url text`), pas l'image.

- **En local** : les images vont dans `.local-uploads/` (ignoré par Git), servies sous `/uploads/...`.
- **En ligne** : Supabase Storage, bucket public `images` (créé par migration ou au premier envoi).

## Les deux sites

| Branche | Site | Mis à jour |
|---|---|---|
| `dev` | https://web-dev-e7e61df7.up.railway.app | à chaque PR fusionnée |
| `main` | https://web-production-58a57dd3.up.railway.app | toutes les 2 h (livraison) |

Les PR vont vers `dev`. `dev` part sur `main` par le workflow « Livraison dev → main » : voir [docs/06-livraison.md](docs/06-livraison.md).

## Déploiement (Railway)

Chaque fusion sur `main` (prod) ou `dev` (site de dev) est déployée automatiquement. Railway lit `railway.json` :
build `npm run build`, démarrage `npm start`, test de santé sur `/api/health`.
Les URL inconnues servent `client/404.html` avec le statut HTTP 404 ; les routes du site continuent d'être servies par React.
Avant chaque déploiement, Railway applique les migrations (`npm run db:migrate:deploy`).
Variables à définir dans Railway : `DATABASE_URL`, plus `SUPABASE_URL` et `SUPABASE_SERVICE_ROLE_KEY` pour les images
(Supabase > Project Settings > API Keys : clé `service_role` ou `secret`). Sans ces deux-là, les images partent sur le disque de Railway et disparaissent au déploiement suivant.
Railway fournit `PORT`.
Sur le site de dev (tout environnement Railway autre que `production`), le déploiement ajoute aussi
les données de démo et les comptes de test.
Chaque environnement a sa propre base Supabase.

## Accès

Le dépôt est **privé** pendant la nuit (demander une invitation à Elliott). Penser à le rendre public avant le rendu si le jury doit voir le code.

## Licence

[MIT](LICENSE) : la Nuit de l'Info demande une licence libre.
