// Proxy vers le LLM de la mascotte (serveur de l'équipe, hors de ce dépôt ; exemple dans la branche llm).
// Le navigateur appelle POST /api/mascotte ; on relaie vers MASCOT_API_URL et on renvoie le flux tel quel.
// Intérêt : pas de souci CORS, et une éventuelle clé (MASCOT_API_KEY) reste côté serveur.
//
// Contrat (celui de l'API de l'équipe) :
//   le front envoie { messages: [{ role: 'user' | 'assistant', content }], etat: { jetons, jury, cartes, total, raretes, evenement } }
//   on relaie { messages: [{ role: 'system', content: contexte du croupier + état du joueur }, ...20 derniers messages] }
//   réponse  NDJSON en flux : une ligne JSON par morceau, { message: { content: "..." } } ou { error: "..." }
// LLM absent ou en erreur : 503 (429 si trop de requêtes), et le front affiche une réplique écrite.
import { Router } from 'express';
import { contexteSysteme } from '../mascotte/contexte.js';

const router = Router();
const URL_PAR_DEFAUT = 'https://api.hujik.fr/chat';
const DELAI_MS = 120000;
const MAX_MESSAGES = 20;
const MAX_CARACTERES = 1000;

function messagesValides(messages) {
  return (
    Array.isArray(messages) &&
    messages.length > 0 &&
    messages.every(
      (m) =>
        (m?.role === 'user' || m?.role === 'assistant') &&
        typeof m.content === 'string' &&
        m.content.length <= MAX_CARACTERES,
    )
  );
}

const RARETES = ['commune', 'rare', 'epique', 'legendaire'];
const EVENEMENTS = ['arrivée', 'tour', 'message du joueur'];
const entier = (n) => Number.isInteger(n) && n >= 0 && n <= 1000;

// L'état du joueur est facultatif ; s'il est mal formé, on l'ignore.
function etatValide(e) {
  if (!e || typeof e !== 'object') return null;
  const ok =
    entier(e.jetons) &&
    typeof e.jury === 'boolean' &&
    entier(e.cartes) &&
    entier(e.total) &&
    Array.isArray(e.raretes) &&
    e.raretes.every((r) => RARETES.includes(r)) &&
    EVENEMENTS.includes(e.evenement);
  return ok ? e : null;
}

router.post('/', async (req, res) => {
  const url = process.env.MASCOT_API_URL || URL_PAR_DEFAUT;
  const messages = req.body?.messages;
  if (!messagesValides(messages)) {
    return res.status(400).json({ error: `Messages invalides (${MAX_CARACTERES} caractères max par message)` });
  }

  // Si le visiteur ferme la page, on coupe aussi la requête vers le LLM.
  const controleur = new AbortController();
  const minuteur = setTimeout(() => controleur.abort(), DELAI_MS);
  res.on('close', () => controleur.abort());

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.MASCOT_API_KEY) headers.Authorization = `Bearer ${process.env.MASCOT_API_KEY}`;
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        messages: [
          { role: 'system', content: contexteSysteme(etatValide(req.body.etat)) },
          ...messages.slice(-MAX_MESSAGES),
        ],
      }),
      signal: controleur.signal,
    });
    if (r.status === 429) return res.status(429).json({ error: 'Trop de requêtes' });
    if (!r.ok || !r.body) throw new Error(`LLM ${r.status}`);

    res.status(200);
    res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('X-Accel-Buffering', 'no'); // pas de mise en tampon par un proxy : les tokens arrivent au fil de l'eau
    res.flushHeaders();
    for await (const morceau of r.body) res.write(morceau);
    res.end();
  } catch (e) {
    if (controleur.signal.aborted && res.writableEnded) return;
    console.warn('[mascotte]', e.message);
    if (!res.headersSent) res.status(503).json({ error: 'Mascotte indisponible' });
    else res.end(JSON.stringify({ error: 'Flux interrompu' }) + '\n');
  } finally {
    clearTimeout(minuteur);
  }
});

export default router;
