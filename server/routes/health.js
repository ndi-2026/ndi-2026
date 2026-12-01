// GET /api/health : le serveur répond-il, et la base aussi ?
import { Router } from 'express';
import { supabase, dbMode } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  if (!supabase) {
    return res.json({ status: 'ok', db: dbMode });
  }
  const { error } = await supabase.from('items').select('id', { head: true, count: 'exact' });
  if (error) {
    return res.status(503).json({ status: 'erreur', db: dbMode, error: error.message });
  }
  res.json({ status: 'ok', db: dbMode });
});

export default router;
