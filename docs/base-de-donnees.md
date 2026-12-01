# Base de données : migrations et données de démo

## L'idée

Chaque changement de la base (nouvelle table, nouvelle colonne...) est un **fichier SQL numéroté**
dans `db/migrations/`. Un script les applique dans l'ordre et note lesquels sont faits
(table `schema_migrations`). Ainsi la base de dev et la base de prod ont exactement la même forme.

```
db/
  migrations/
    0001_items.sql        ressource exemple
    0002_scores.sql       (la tienne)
  seed.sql                données de démo
```

## Les commandes

| Commande | Ce qu'elle fait |
|---|---|
| `npm run db:new -- scores` | Crée `db/migrations/000X_scores.sql`, vide, au bon numéro |
| `npm run db:status` | Liste les migrations : `[x]` appliquée, `[ ]` pas encore |
| `npm run db:migrate` | Applique celles qui manquent. Une migration qui plante est annulée entièrement |
| `npm run db:seed` | Insère les données de démo de `db/seed.sql` (seulement dans les tables vides) |

## Automatique au déploiement

**Personne n'a besoin de lancer `db:migrate` à la main.** Avant chaque déploiement, Railway lance
`npm run db:migrate:deploy` (réglé dans `railway.json`, `preDeployCommand`) avec la `DATABASE_URL`
de l'environnement :

- fusion sur `dev` → migrations sur la base **dev**, puis déploiement du site de dev ;
- livraison sur `main` → migrations sur la base **prod**, puis déploiement du site du jury.

Si une migration échoue, Railway **ne déploie pas** : l'ancien site reste en ligne, la migration
est annulée, et l'erreur est dans les logs du déploiement (Railway > Deployments > Pre-deploy).
On corrige avec une nouvelle PR.

Les commandes à la main ne servent qu'à regarder (`db:status`) ou dépanner. Elles ont besoin de
`DATABASE_URL` dans `.env` (Supabase > bouton **Connect** > **Session pooler**). Elle contient le
mot de passe de la base : **seuls Elliott et le responsable Git l'ont**. Tout le monde peut écrire
une migration, la CI la teste sur une base vide à chaque PR.

## Ajouter une table, pas à pas

1. `npm run db:new -- scores`
2. Dans le fichier créé, copier le modèle de `0001_items.sql` et l'adapter :
   ```sql
   create table if not exists public.scores (
     id          bigint generated always as identity primary key,
     pseudo      text not null,
     points      integer not null default 0,
     created_at  timestamptz not null default now()
   );
   alter table public.scores enable row level security;
   ```
3. Ajouter des données de démo dans `db/seed.sql` (même forme que le bloc `items`).
4. PR vers `dev`. La CI applique la migration sur une base vide : si elle est rouge, le SQL est faux.
5. Après la fusion, Railway applique la migration sur la **base de dev** tout seul.
   À la livraison suivante, il l'applique sur la **base de prod**. Rien à faire.

## Règles

- **Ne jamais modifier une migration déjà fusionnée.** Elle a déjà été appliquée ailleurs :
  la changer ne changera rien. Créer une nouvelle migration (`alter table ...`).
- Toujours `enable row level security` sur une nouvelle table : seul le serveur y accède.
- Une migration doit rester compatible avec le code déjà en ligne pendant 1 à 2 minutes
  (le temps du déploiement) : ajouter une colonne, oui ; renommer ou supprimer, en deux temps.
- Pas de `drop table` sur la prod sans en parler au chef d'équipe.

## Sans Supabase

En local sans `.env`, l'API garde les données en mémoire (`server/routes/items.js`),
avec les mêmes données de démo. Rien à faire pour coder l'interface.
