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
