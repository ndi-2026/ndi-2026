# PROJET

> Ce fichier décrit le projet et ses règles techniques. C'est aussi celui qu'on colle à une IA
> (avec `instructionia.md`) au début d'une conversation.
> Jeudi à 17h30, le chef d'équipe remplace la partie « Le projet » par la spec. Le reste ne bouge pas.

## Le projet

**État actuel : base de départ, pas encore de sujet.**

Équipe USMB (9 personnes), Nuit de l'Info 2026, du jeudi 3 déc. 17h30 au vendredi 4 déc. ~8h.
Livrable : une application web en ligne, sous licence libre (MIT).

- Site du jury (`main`) : https://web-production-58a57dd3.up.railway.app
- Site de l'équipe (`dev`) : https://web-dev-e7e61df7.up.railway.app

<!-- À remplir le jour J :
### Sujet national
(résumé en 5 lignes)

### Défis retenus
- Défi : … · pôle : … · à rendre : … · avant : …

### Fonctionnalités (par priorité)
1. ...
-->

## Comment tout est connecté

![Architecture](docs/architecture.svg)

## Stack (ne pas en changer sans l'accord du chef d'équipe)

| Couche | Techno | Doc |
|---|---|---|
| Interface | React 19 + Vite, JavaScript (pas TypeScript), react-router, Tailwind CSS 4 + shadcn/ui (`client/src/components/ui`) + Magic UI (`client/src/components/magicui`) | [react.dev](https://fr.react.dev/learn), [tailwindcss.com](https://tailwindcss.com/docs), [ui.shadcn.com](https://ui.shadcn.com/docs/components), [magicui.design](https://magicui.design/docs/components) |
| Serveur | Node 22 + Express 5, modules ES (`import`), dans `server/` ; temps réel : Socket.IO (`server/realtime.js`) | [expressjs.com](https://expressjs.com/fr/guide/routing.html), [socket.io](https://socket.io/fr/docs/v4/) |
| Base | PostgreSQL en SQL (`db.query`). En ligne : Supabase. En local : PGlite (`.local-db/`) | [docs/05-migrations.md](docs/05-migrations.md) |
| Comptes | Maison : tables `users` + `sessions`, mots de passe hachés (scrypt), rôles `user` / `admin`. Connexion par nom d'utilisateur ou email | `server/routes/auth.js` |
| Hébergement | Railway : `npm run build` compile le front, `npm start` lance Express qui sert tout | [docs.railway.com](https://docs.railway.com) |
| Tests / CI | `node --test` (`server/test/`), GitHub Actions à chaque PR | `.github/workflows/` |

## Conventions de code

- Le front passe toujours par `client/src/api.js` → `/api/...`. Jamais d'accès direct à la base ou à Supabase.
- Base : `const { rows } = await db.query('select * from items where id = $1', [id]);`
  Toujours des requêtes paramétrées (`$1`, `$2`), jamais de valeurs collées dans le SQL.
- Une ressource = une migration (`npm run db:new -- nom`) + `server/routes/<nom>.js` + `client/src/pages/<Nom>.jsx`.
  Modèle à copier : `items`.
- Ne pas modifier une migration déjà fusionnée : en créer une nouvelle. Toujours `enable row level security`.
- Interface : composants shadcn/ui de `client/src/components/ui` (en ajouter : `npx shadcn@latest add xxx` dans `client/`), effets Magic UI de `client/src/components/magicui`, plus nos `Field`, `Loading`, `EmptyState`, `ImageUpload`, `PageHeader` ; utilisateur connecté : `useAuth()` ; style en classes Tailwind
  et le hook `useApi` pour charger des données.
- Erreurs de l'API : `{ "error": "message en français" }` avec le bon code HTTP.
- Route réservée aux connectés : `requireAuth` ; aux admins : `requireAdmin` (`server/middleware/requireAuth.js`).
  L'utilisateur est dans `req.user` = `{ id, username, email, role }`.
- Textes en français. Un label par champ, tout utilisable au clavier.
- Aucun secret dans le code : tout passe par `.env` (modèle : `.env.example`).

## Git

- Branche de tâche depuis `dev` : `national/...`, `defi-a/...`, `defi-b/...`. PR vers `dev`.
- `dev` est livré sur `main` toutes les 2 h. Jamais de push direct sur `main`.
- Détails : [docs/02-workflow-git.md](docs/02-workflow-git.md).
