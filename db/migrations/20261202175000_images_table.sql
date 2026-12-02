-- Liste des images envoyées (POST /api/uploads), pour le feed GET /api/uploads.
-- Le fichier est dans Supabase Storage (en ligne) ou .local-uploads/ (en local) : ici on garde son URL.
create table if not exists public.images (
  id          bigint generated always as identity primary key,
  url         text not null,
  user_id     bigint references public.users (id) on delete set null,
  created_at  timestamptz not null default now()
);
alter table public.images enable row level security;
create index if not exists images_created_at_idx on public.images (created_at desc);
