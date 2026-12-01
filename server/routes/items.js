// Ressource exemple de bout en bout : GET et POST /api/items.
// Pour une nouvelle ressource : créer la table (npm run db:new -- nom),
// copier ce fichier et adapter les requêtes SQL.
import { Router } from 'express';
import { db } from '../db.js';

const router = Router();

// GET /api/items : la liste, la plus récente en premier
router.get('/', async (req, res) => {
  const { rows } = await db.query('select * from items order by created_at desc, id desc');
  res.json(rows);
});

// POST /api/items { title } : crée un item
router.post('/', async (req, res) => {
  const title = typeof req.body?.title === 'string' ? req.body.title.trim() : '';
  if (!title || title.length > 200) {
    return res.status(400).json({ error: 'Le titre est obligatoire (200 caractères max).' });
  }
  const { rows } = await db.query('insert into items (title) values ($1) returning *', [title]);
  res.status(201).json(rows[0]);
});

export default router;
