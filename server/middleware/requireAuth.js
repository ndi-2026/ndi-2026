// À mettre devant une route pour la réserver :
//   router.post('/', requireAuth, async (req, res) => { ... req.user.id ... })
//   router.delete('/:id', requireAdmin, ...)   // admins seulement
// req.user = { id, username, email, role }
import { userFromToken } from '../auth.js';

export const tokenFrom = (req) => req.headers.authorization?.replace(/^Bearer /, '') || null;

export async function requireAuth(req, res, next) {
  const user = await userFromToken(tokenFrom(req));
  if (!user) return res.status(401).json({ error: 'Connexion requise.' });
  req.user = user;
  next();
}

export async function requireAdmin(req, res, next) {
  await requireAuth(req, res, () => {
    if (req.user.role !== 'admin') return res.status(403).json({ error: 'Réservé aux administrateurs.' });
    next();
  });
}
