-- Bucket public "images" pour les images envoyées (POST /api/uploads).
-- Seulement sur Supabase (sites dev et prod) : en local et dans la CI, le schéma
-- storage n'existe pas et cette migration ne fait rien.
do $$
begin
  if exists (select 1 from information_schema.schemata where schema_name = 'storage') then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('images', 'images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
    on conflict (id) do nothing;
  end if;
exception when others then
  -- Pas de blocage du déploiement : le serveur crée le bucket lui-même au premier envoi.
  raise notice 'Bucket images non créé ici : %', sqlerrm;
end $$;
