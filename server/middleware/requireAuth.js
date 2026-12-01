// À ajouter devant une route pour la réserver aux utilisateurs connectés :
//   router.post('/', requireAuth, async (req, res) => { ... req.user.id ... })
import { supabase } from '../supabase.js';

export async function requireAuth(req, res, next) {
  if (!supabase) {
    return res.status(503).json({ error: 'Authentification indisponible : Supabase non configuré.' });
  }
  const token = req.headers.authorization?.replace(/^Bearer /, '');
  if (!token) return res.status(401).json({ error: 'Connexion requise.' });

  const { data, error } = await supabase.auth.getUser(token);
  if (error || !data.user) return res.status(401).json({ error: 'Session invalide ou expirée.' });

  req.user = data.user;
  next();
}
