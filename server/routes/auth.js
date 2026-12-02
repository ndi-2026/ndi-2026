// Comptes : inscription, connexion (username OU email), déconnexion.
//   POST /api/auth/signup  { username, email, password }
//   POST /api/auth/login   { identifiant, password }   identifiant = username ou email
//   GET  /api/auth/me
//   POST /api/auth/logout
//   GET  /api/auth/users   (admins seulement : exemple de route réservée)
import { Router } from 'express';
import { db } from '../db.js';
import { hashPassword, checkPassword, createSession, deleteSession, publicUser } from '../auth.js';
import { requireAuth, requireAdmin, tokenFrom } from '../middleware/requireAuth.js';

const router = Router();
const MIN_PASSWORD = 4;
const texte = (v) => (typeof v === 'string' ? v.trim() : '');

router.post('/signup', async (req, res) => {
  const username = texte(req.body?.username).toLowerCase();
  const email = texte(req.body?.email).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';

  if (!/^[a-z0-9_.-]{3,30}$/.test(username)) {
    return res.status(400).json({ error: "Nom d'utilisateur : 3 à 30 caractères (lettres, chiffres, . _ -)." });
  }
  if (!/^[^@\s]+@[^@\s]+$/.test(email)) return res.status(400).json({ error: 'Email invalide.' });
  if (password.length < MIN_PASSWORD) {
    return res.status(400).json({ error: `Mot de passe : ${MIN_PASSWORD} caractères minimum.` });
  }

  const { rows: existing } = await db.query('select username from users where username = $1 or email = $2', [
    username,
    email,
  ]);
  if (existing.length) {
    const champ = existing[0].username === username ? "Ce nom d'utilisateur" : 'Cet email';
    return res.status(409).json({ error: `${champ} est déjà utilisé.` });
  }

  const { rows } = await db.query(
    'insert into users (username, email, password_hash) values ($1, $2, $3) returning *',
    [username, email, await hashPassword(password)],
  );
  const user = publicUser(rows[0]);
  res.status(201).json({ user, token: await createSession(user.id) });
});

router.post('/login', async (req, res) => {
  const identifiant = texte(req.body?.identifiant).toLowerCase();
  const password = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!identifiant || !password) {
    return res.status(400).json({ error: "Nom d'utilisateur (ou email) et mot de passe obligatoires." });
  }

  const { rows } = await db.query('select * from users where username = $1 or email = $1', [identifiant]);
  if (!rows[0] || !(await checkPassword(password, rows[0].password_hash))) {
    return res.status(401).json({ error: 'Identifiant ou mot de passe incorrect.' });
  }
  const user = publicUser(rows[0]);
  res.json({ user, token: await createSession(user.id) });
});

router.get('/me', requireAuth, (req, res) => res.json({ user: req.user }));

router.post('/logout', requireAuth, async (req, res) => {
  await deleteSession(tokenFrom(req));
  res.status(204).end();
});

router.get('/users', requireAdmin, async (req, res) => {
  const { rows } = await db.query('select * from users order by id');
  res.json(rows.map(publicUser));
});

export default router;
