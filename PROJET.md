# PROJET

> **Ce fichier décrit le projet en cours.** Aujourd'hui c'est la base de départ.
> Jeudi 3 déc. à 17h30, dès la sortie du sujet, le chef d'équipe remplace la partie
> « Le projet » par la spec finale (sujet, défis retenus, fonctionnalités, qui fait quoi).
> La partie « Technos » reste.

## Le projet

**État actuel : base de départ, pas encore de sujet.**

Une application web vide mais complète, déjà en ligne, qui sert de point de départ :
- une ressource exemple (`items`) qui va de la base jusqu'à l'écran ;
- une page de connexion (Supabase Auth), prête si un défi en a besoin ;
- une page `/equipe` (premier exercice Git de chacun) ;
- une page `/composants` qui montre les briques d'interface à réutiliser.

<!-- À remplacer le jour J par :
### Sujet national
(résumé en 5 lignes)

### Défis retenus
| Défi | Pôle | Responsable | Ce qu'il faut rendre |
|---|---|---|---|

### Fonctionnalités (par priorité)
1. ...

### Qui fait quoi
-->

## Technos

| Couche | Techno | Pourquoi | Doc |
|---|---|---|---|
| Interface | **React 19** (JavaScript, pas TypeScript) | Composants réutilisables, la plupart d'entre nous le connaissent | [react.dev/learn](https://react.dev/learn) |
| Outil front | **Vite** | Démarre en 1 s, recharge à chaque sauvegarde | [vite.dev/guide](https://vite.dev/guide/) |
| Navigation | **react-router** | Une URL par page | [reactrouter.com](https://reactrouter.com/start/declarative/routing) |
| Serveur | **Node 22 + Express 5** | Simple : une route = une fonction | [expressjs.com](https://expressjs.com/fr/guide/routing.html) |
| Base | **PostgreSQL** : Supabase en ligne, PGlite en local | SQL standard ; chacun a sa base locale sans rien installer | [supabase.com/docs](https://supabase.com/docs) |
| Migrations | `scripts/db.mjs` (maison) | Chaque changement de base est un fichier SQL numéroté | [docs/05-migrations.md](docs/05-migrations.md) |
| Hébergement | **Railway** | Un seul service, redéploie à chaque push | [docs.railway.com](https://docs.railway.com) |
| Tests | `node --test` | Inclus dans Node, rien à installer | [nodejs.org/api/test](https://nodejs.org/api/test.html) |
| CI | **GitHub Actions** | Tests + build + migrations à chaque PR | `.github/workflows/` |

## Comment ça s'emboîte

```
Navigateur ── React (client/) ── fetch /api/... ──> Express (server/) ──> Supabase
                                                       │
Railway : `npm run build` compile client/ ─────────────┘ Express sert aussi le front compilé
```

- Le front ne parle **jamais** directement à Supabase : tout passe par `client/src/api.js` → `/api/...`.
- Le serveur parle SQL à la base (`db.query`). En local, chacun a sa propre base dans `.local-db/`.
- Les accès à la base restent côté serveur (variables Railway et `.env`).

## Deux sites en ligne

| Branche | Site | Pour qui |
|---|---|---|
| `dev` | https://web-dev-e7e61df7.up.railway.app | Pour l'équipe : on y teste tout de suite |
| `main` | https://web-production-58a57dd3.up.railway.app | Pour le jury : mis à jour toutes les 2 h |

Détails : [docs/02-workflow-git.md](docs/02-workflow-git.md) et [docs/06-livraison.md](docs/06-livraison.md).
