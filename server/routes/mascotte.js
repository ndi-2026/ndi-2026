// Proxy vers le LLM de la mascotte (serveur de l'équipe, hors de ce dépôt : route POST /mascotte de son API).
// Le navigateur appelle POST /api/mascotte ; on relaie vers MASCOT_API_URL.
// Intérêt : pas de souci CORS, une éventuelle clé (MASCOT_API_KEY) reste côté serveur, et seul un contexte
// propre passe (le serveur du LLM le recopie tel quel dans sa demande au modèle).
//
// Contrat (celui de l'API de l'équipe) :
//   le front envoie { message, contexte: { role, evenement, jeu, enerve, jetons, jury, obtenues, total, raretes, periode, cartes } }
//     cartes : ids des cartes obtenues. Le contexte envoyé au LLM est construit dans server/mascotte/contexte.js :
//     état du joueur, histoire d'Unit-46 (personnage, confidences) et fiche des cartes citées (carteEvoquee).
//     role 'croupier' (la roue) ou 'guide' (le couloir) : le serveur du LLM choisit le modèle (nova-croupier, nova-guide)
//     croupier : evenement 'arrivee' | 'tour' | 'chat', jeu 'roue' | 'machine' | 'blackjack' et l'état du joueur ; guide : la période de la salle
//     enerve (croupier) : true au-delà de la moitié des cartes (regles.js) → personnage croupier_enerve
//     enerve (guide) : true dans la seconde moitié du couloir (2026 et après) → personnage guide_enerve
//   on relaie { message, contexte } avec les valeurs rédigées en français (« oui », « commune, rare »)
//   réponse : flux NDJSON d'Ollama (une ligne { message: { content } } par morceau, API depuis le 04/12)
//     ou { reponse: "..." } d'un bloc (ancienne API) ; on renvoie au front { reponse } d'un bloc
//     (le front l'affiche au fil des mots)
// LLM absent ou en erreur : 503 (429 si trop de requêtes), et le front affiche une réplique écrite.
import { Router } from 'express';
import { construireContexte } from '../mascotte/contexte.js';

const router = Router();
const URL_PAR_DEFAUT = 'https://api.hujik.fr/mascotte';
const DELAI_MS = 35000; // le serveur du LLM abandonne lui-même au bout de 30 s
const MAX_CARACTERES = 500; // le serveur du LLM coupe au-delà

// Limite par visiteur : le LLM est partagé, un script ou une boucle ralentirait tout le monde.
// Clé = première adresse de X-Forwarded-For (Railway) : falsifiable, mais ça suffit contre un abus naïf
// et ça ne bloque jamais deux visiteurs différents ensemble.
const LIMITE_PAR_MINUTE = 30;
const compteurs = new Map();
function tropDeRequetes(req, maintenant = Date.now()) {
  const ip = req.headers['x-forwarded-for']?.split(',')[0].trim() || req.socket.remoteAddress;
  if (compteurs.size > 5000) {
    for (const [cle, c] of compteurs) if (maintenant - c.debut > 60000) compteurs.delete(cle);
  }
  const c = compteurs.get(ip);
  if (!c || maintenant - c.debut > 60000) {
    compteurs.set(ip, { debut: maintenant, n: 1 });
    return false;
  }
  c.n += 1;
  return c.n > LIMITE_PAR_MINUTE;
}

// Texte de la réponse du LLM : flux NDJSON d'Ollama (morceaux à recoller) ou JSON { reponse }.
export function lireReponse(corps) {
  let texte = '';
  for (const ligne of corps.split('\n')) {
    if (!ligne.trim()) continue;
    const data = JSON.parse(ligne);
    if (data.error) throw new Error(`LLM : ${data.error}`);
    if (typeof data.reponse === 'string') return couper(data.reponse);
    texte += data.message?.content ?? '';
  }
  return couper(texte);
}

// Le LLM peut déborder (ou être coupé net par sa limite de tokens) : on garde des phrases entières.
const MAX_REPONSE = 600;
function couper(texte) {
  texte = texte.trim().replace(/^["«\s]+|["»\s]+$/g, '');
  if (texte.length <= MAX_REPONSE) return texte;
  const debut = texte.slice(0, MAX_REPONSE);
  const fin = Math.max(...['.', '!', '?', '…'].map((c) => debut.lastIndexOf(c)));
  return fin > 40 ? debut.slice(0, fin + 1) : `${debut.trimEnd()}…`;
}

router.post('/', async (req, res) => {
  if (tropDeRequetes(req)) return res.status(429).json({ error: 'Trop de requêtes' });

  const url = process.env.MASCOT_API_URL || URL_PAR_DEFAUT;
  const message = typeof req.body?.message === 'string' ? req.body.message.trim() : null;
  const contexte = message === null || message.length > MAX_CARACTERES ? null : construireContexte(req.body?.contexte, message);
  // Un message du visiteur est obligatoire, sauf quand le croupier parle de lui-même (arrivée, tour).
  const parleSeul = contexte?.evenement === 'arrivee' || contexte?.evenement === 'tour';
  if (!contexte || message === null || message.length > MAX_CARACTERES || (!message && !parleSeul)) {
    return res.status(400).json({ error: `Demande invalide (${MAX_CARACTERES} caractères max par message)` });
  }

  // Si le visiteur ferme la page, on coupe aussi la requête vers le LLM.
  const controleur = new AbortController();
  res.on('close', () => controleur.abort());

  try {
    const headers = { 'Content-Type': 'application/json' };
    if (process.env.MASCOT_API_KEY) headers.Authorization = `Bearer ${process.env.MASCOT_API_KEY}`;
    const r = await fetch(url, {
      method: 'POST',
      headers,
      body: JSON.stringify({ message: parleSeul ? '' : message, contexte }),
      signal: AbortSignal.any([controleur.signal, AbortSignal.timeout(DELAI_MS)]),
    });
    if (r.status === 429) return res.status(429).json({ error: 'Trop de requêtes' });
    if (!r.ok) throw new Error(`LLM ${r.status}`);
    const reponse = lireReponse(await r.text());
    if (typeof reponse !== 'string' || !reponse.trim()) throw new Error('Réponse vide');
    res.json({ reponse: reponse.trim() });
  } catch (e) {
    if (controleur.signal.aborted || res.headersSent) return;
    console.warn('[mascotte]', e.message);
    res.status(503).json({ error: 'Mascotte indisponible' });
  }
});

export default router;
