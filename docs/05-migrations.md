# 🗄️ Modifier la base de données

Chaque changement de la base = **un fichier SQL daté** dans `db/migrations/`. Une migration ne s'applique qu'une fois, partout.

**1. Créer la migration**
```
npm run db:new -- scores
```
→ crée `db/migrations/20261203221530_scores.sql` (date et heure : pas de doublon possible entre vous). Écris ton SQL dedans :
```sql
create table if not exists public.scores (
  id bigint generated always as identity primary key,
  pseudo text not null,
  points integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.scores enable row level security;
```

**2. Tester chez toi**
Relance `npm run dev` : la migration s'applique sur **ta** base locale (dossier `.local-db/`, rien à installer). Personne d'autre n'est touché.
- Erreur SQL → le message s'affiche, tu corriges, tu sauvegardes
- Base cassée → `npm run db:reset`, puis `npm run dev`
- Données de démo : les ajouter dans `db/seed.sql`

**3. PR vers `dev`**
La CI rejoue toutes les migrations sur une base vide. Rouge = SQL faux : à corriger avant de fusionner, sinon le déploiement de dev bloque.

**4. Ensuite, tout est automatique**
- Fusion sur `dev` → Railway applique la migration sur la base dev, puis déploie
- Livraison sur `main` (toutes les 2 h) → pareil sur la base prod
- Si la migration plante → rien n'est déployé, l'ancien site reste en ligne

**2 règles**
1. Ne **jamais** modifier une migration déjà fusionnée : en créer une nouvelle (`alter table ...`)
2. Toujours `enable row level security` sur une nouvelle table

`npm run db:status` : voir quelles migrations sont appliquées.

**Voir sa base** : pendant `npm run dev`, branche DBeaver, pgAdmin, TablePlus ou l'extension VS Code sur `postgres://postgres@localhost:5433/postgres` (mot de passe : n'importe lequel).
