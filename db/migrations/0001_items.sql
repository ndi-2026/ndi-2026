-- 0001 : ressource exemple « items ».
-- Une migration = un changement de la base. Elle n'est appliquée qu'une fois
-- (npm run db:migrate garde la liste dans la table schema_migrations).
-- Ne jamais modifier une migration déjà appliquée : en créer une nouvelle.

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
