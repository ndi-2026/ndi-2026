-- 0002 : comptes utilisateurs, rôles et sessions (authentification maison).
-- username et email sont stockés en minuscules ; on se connecte avec l'un ou l'autre.

create table if not exists public.users (
  id             bigint generated always as identity primary key,
  username       text not null unique check (username ~ '^[a-z0-9_.-]{3,30}$'),
  email          text not null unique check (position('@' in email) > 1),
  password_hash  text not null,
  role           text not null default 'user' check (role in ('user', 'admin')),
  created_at     timestamptz not null default now()
);
alter table public.users enable row level security;

-- Une ligne par connexion. Le jeton est envoyé par le front dans
-- l'en-tête Authorization: Bearer <token>.
create table if not exists public.sessions (
  token       text primary key,
  user_id     bigint not null references public.users (id) on delete cascade,
  expires_at  timestamptz not null default now() + interval '30 days',
  created_at  timestamptz not null default now()
);
alter table public.sessions enable row level security;

-- items.user_id pointait vers les comptes Supabase : on le relie à nos comptes.
alter table public.items drop column if exists user_id;
alter table public.items add column if not exists user_id bigint references public.users (id) on delete set null;
