-- Données de démo. Lancer : npm run db:seed
-- Le script peut être relancé : il n'ajoute les lignes que si la table est vide.
-- Pour une nouvelle ressource, ajouter un bloc du même genre en dessous.

insert into public.items (title, done)
select * from (values
  ('Lire le sujet national', true),
  ('Choisir les défis', true),
  ('Déployer une première version avant 19 h', false),
  ('Vérifier l''accessibilité au clavier', false),
  ('Préparer la démo pour le jury', false)
) as seed(title, done)
where not exists (select 1 from public.items);

-- Comptes de test (local et site de dev seulement, jamais sur le site du jury).
--   admin / admin  (rôle admin)
--   user  / user   (rôle user)
insert into public.users (username, email, password_hash, role) values
  ('admin', 'admin@ndi.local', 'scrypt$056999ea5e5c39a7313ca67b4819c554$cfe3d45294349ded699de9e3e19df5d2bad16ee9c64145f5992f41d1831d1538', 'admin'),
  ('user',  'user@ndi.local',  'scrypt$8e552d8ace0658e74016db09fc8222c1$0981c6df8074a05acd8bb7ddfd7a4d451f4672197326bfd798f30415701abfa0', 'user')
on conflict do nothing;
