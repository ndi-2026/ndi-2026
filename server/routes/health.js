// GET /api/health : le serveur répond-il, et la base aussi ?
import { Router } from 'express';
import { db, dbMode } from '../db.js';

const router = Router();

router.get('/', async (req, res) => {
  try {
    await db.query('select 1');
    res.json({ status: 'ok', db: dbMode });
  } catch (err) {
    res.status(503).json({ status: 'erreur', db: dbMode, error: err.message });
  }
});

export default router;
