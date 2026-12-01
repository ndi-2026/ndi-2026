-- Schéma de la base Supabase (PostgreSQL)
-- À coller dans Supabase > SQL Editor > New query, puis "Run".
-- Le script peut être relancé sans erreur.

-- Ressource exemple : une liste d'éléments.
-- Pour une nouvelle ressource, copier ce bloc et changer les noms.
create table if not exists public.items (
  id          bigint generated always as identity primary key,
  title       text not null check (char_length(title) between 1 and 200),
  done        boolean not null default false,
  user_id     uuid references auth.users (id) on delete set null,
  created_at  timestamptz not null default now()
);

-- RLS activé sans politique : la table n'est accessible qu'au serveur
-- (clé service_role). Le front passe toujours par /api.
alter table public.items enable row level security;

-- Données de test (seulement si la table est vide)
insert into public.items (title, done)
select * from (values
  ('Lire le sujet national', true),
  ('Choisir les défis', false),
  ('Déployer avant 19 h', false)
) as seed(title, done)
where not exists (select 1 from public.items);
