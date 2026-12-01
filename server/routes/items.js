// Ressource exemple de bout en bout : GET et POST /api/items.
// Pour une nouvelle ressource, copier ce fichier et changer le nom de table.
import { Router } from 'express';
import { supabase } from '../db.js';

const router = Router();
const TABLE = 'items';

// Base en mémoire, utilisée seulement si Supabase n'est pas configuré.
// Mêmes données de démo que db/seed.sql.
const now = () => new Date().toISOString();
const memoire = [
  ['Lire le sujet national', true],
  ['Choisir les défis', true],
  ['Déployer une première version avant 19 h', false],
  ["Vérifier l'accessibilité au clavier", false],
  ['Préparer la démo pour le jury', false],
].map(([title, done], i) => ({ id: i + 1, title, done, created_at: now() }));

router.get('/', async (req, res, next) => {
  if (!supabase) return res.json([...memoire].reverse());

  const { data, error } = await supabase
    .from(TABLE)
    .select('*')
    .order('created_at', { ascending: false });
  if (error) return next(error);
  res.json(data);
});

router.post('/', async (req, res, next) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 200) {
    return res.status(400).json({ error: 'Le titre est obligatoire (200 caractères max).' });
  }

  if (!supabase) {
    const item = { id: memoire.length + 1, title, done: false, created_at: new Date().toISOString() };
    memoire.push(item);
    return res.status(201).json(item);
  }

  const { data, error } = await supabase.from(TABLE).insert({ title }).select().single();
  if (error) return next(error);
  res.status(201).json(data);
});

export default router;
