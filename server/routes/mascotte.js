// Proxy vers le LLM de la mascotte (serveur de l'équipe, hors de ce dépôt).
// Le navigateur appelle POST /api/mascotte ; on relaie vers MASCOT_API_URL.
// Intérêt : pas de souci CORS, et une éventuelle clé (MASCOT_API_KEY) reste côté serveur.
//
// CONTRAT PROVISOIRE (à adapter quand l'équipe donne le vrai format) :
//   requête  { message: string, contexte: { section, periode, cartes: [ids], evenement } }
//   réponse  { reponse: string }
// Si MASCOT_API_URL est vide ou que le LLM ne répond pas : 503, et le front utilise ses répliques écrites.
import { Router } from 'express';

const router = Router();
const DELAI_MS = 8000;

router.post('/', async (req, res) => {
  const url = process.env.MASCOT_API_URL;
  if (!url) return res.status(503).json({ error: 'Mascotte non branchée (MASCOT_API_URL vide)' });

  const { message = '', contexte = {} } = req.body ?? {};
  if (typeof message !== 'string' || message.length > 1000) {
    return res.status(400).json({ error: 'Message invalide (1000 caractères max)' });
  }

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.MASCOT_API_KEY) headers.Authorization = `Bearer ${process.env.MASCOT_API_KEY}`;
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ message, contexte }),
      signal: AbortSignal.timeout(DELAI_MS),
    });
    if (!r.ok) throw new Error(`LLM ${r.status}`);
    const data = await r.json();
    // Accepte quelques formes courantes tant que le contrat n'est pas fixé.
    const reponse = data.reponse ?? data.response ?? data.message ?? data.text;
    if (typeof reponse !== 'string') throw new Error('Réponse LLM sans texte');
    res.json({ reponse });
  } catch (e) {
    console.warn('[mascotte]', e.message);
    res.status(503).json({ error: 'Mascotte indisponible' });
  }
});

export default router;
