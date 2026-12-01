// Ressource exemple de bout en bout : GET et POST /api/items.
// Pour une nouvelle ressource, copier ce fichier et changer le nom de table.
import { Router } from 'express';
import { supabase } from '../db.js';

const router = Router();
const TABLE = 'items';

// Base en mémoire, utilisée seulement si Supabase n'est pas configuré.
const memoire = [
  { id: 1, title: 'Lire le sujet national', done: true, created_at: new Date().toISOString() },
  { id: 2, title: 'Choisir les défis', done: false, created_at: new Date().toISOString() },
];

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
