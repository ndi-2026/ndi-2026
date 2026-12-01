// Inscription / connexion via Supabase Auth, exposées sous /api/auth.
// Prêtes à l'emploi, à brancher seulement si un défi en a besoin.
import { Router } from 'express';
import { supabase, newAuthClient } from '../supabase.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();

function lireIdentifiants(req, res) {
  const { email, password } = req.body ?? {};
  if (typeof email !== 'string' || typeof password !== 'string' || !email || password.length < 6) {
    res.status(400).json({ error: 'Email et mot de passe (6 caractères min.) obligatoires.' });
    return null;
  }
  return { email: email.trim(), password };
}

router.use((req, res, next) => {
  if (!supabase) {
    return res.status(503).json({ error: 'Authentification indisponible : Supabase non configuré.' });
  }
  next();
});

// POST /api/auth/signup { email, password }
router.post('/signup', async (req, res) => {
  const ids = lireIdentifiants(req, res);
  if (!ids) return;
  const { data, error } = await newAuthClient().auth.signUp(ids);
  if (error) return res.status(400).json({ error: error.message });
  res.status(201).json({ user: data.user, session: data.session });
});

// POST /api/auth/login { email, password }
router.post('/login', async (req, res) => {
  const ids = lireIdentifiants(req, res);
  if (!ids) return;
  const { data, error } = await newAuthClient().auth.signInWithPassword(ids);
  if (error) return res.status(401).json({ error: 'Email ou mot de passe incorrect.' });
  res.json({ user: data.user, session: data.session });
});

// GET /api/auth/me (en-tête Authorization: Bearer <token>)
router.get('/me', requireAuth, (req, res) => {
  res.json({ user: { id: req.user.id, email: req.user.email } });
});

export default router;
