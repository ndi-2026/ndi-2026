// Point d'intégration du LLM de la mascotte (API de l'équipe, exemple dans la branche llm : exemple_llm/mascotte.html).
// Le front appelle /api/mascotte (proxy Express → MASCOT_API_URL, voir server/routes/mascotte.js), qui renvoie
// la réponse en flux NDJSON : les tokens s'affichent au fur et à mesure dans le chat.
// Si le LLM est absent, lent ou en erreur : une réplique écrite à l'avance (musee.json > mascotte.repliques).
import { mascotte } from '../store.js';

const DELAI_MS = 120000;
const MAX_MESSAGES = 20; // historique envoyé au LLM
const MAX_CARACTERES = 1000;

// false : Unit-46 lit les messages sans répondre (si le LLM tombe pendant la Nuit, repasser à false).
export const REPONSES_ACTIVES = true;

function auHasard(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

// Réplique écrite pour un contexte : 'nouvelleSection' | 'erreur' | 'croupier.attente' | 'croupier.lance'…
export function replique(contexte, variables = {}) {
  // « croupier.lance » va chercher repliques.croupier.lance.
  const liste = contexte.split('.').reduce((o, k) => o?.[k], mascotte.repliques) ?? mascotte.repliques.erreur;
  return auHasard(liste).replace(/\{(\w+)\}/g, (_, k) => variables[k] ?? '');
}

// Historique du chat (store) → format du LLM : [{ role: 'user' | 'assistant', content }].
export function historiquePourLLM(chat) {
  return chat
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.de === 'visiteur' ? 'user' : 'assistant', content: m.texte.slice(0, MAX_CARACTERES) }));
}

// Lit une ligne NDJSON du flux : renvoie le texte du morceau (ou lève l'erreur envoyée par le LLM).
function lireLigne(ligne) {
  if (!ligne.trim()) return '';
  let data;
  try {
    data = JSON.parse(ligne);
  } catch {
    return '';
  }
  if (data.error) throw new Error(data.error);
  return data.message?.content || '';
}

// Envoie l'historique au LLM et appelle onToken(texteDejaRecu) à chaque morceau.
// Ne lève jamais d'erreur : renvoie { texte, source: 'llm' | 'secours' }.
export async function discuterMascotte(chat, { onToken, signal } = {}) {
  let reponse = '';
  try {
    const res = await fetch('/api/mascotte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: historiquePourLLM(chat) }),
      signal: signal ? AbortSignal.any([signal, AbortSignal.timeout(DELAI_MS)]) : AbortSignal.timeout(DELAI_MS),
    });
    if (!res.ok || !res.body) throw new Error(String(res.status));

    const lecteur = res.body.getReader();
    const decodeur = new TextDecoder();
    let tampon = '';
    for (;;) {
      const { done, value } = await lecteur.read();
      if (done) break;
      tampon += decodeur.decode(value, { stream: true });
      const lignes = tampon.split('\n');
      tampon = lignes.pop();
      for (const ligne of lignes) {
        const morceau = lireLigne(ligne);
        if (morceau) onToken?.((reponse += morceau));
      }
    }
    const fin = lireLigne(tampon + decodeur.decode());
    if (fin) onToken?.((reponse += fin));
    if (!reponse.trim()) throw new Error('Réponse vide');
    return { texte: reponse.trim(), source: 'llm' };
  } catch {
    // Coupé en route : on garde ce qui est arrivé. Sinon : réplique écrite.
    if (reponse.trim()) return { texte: reponse.trim(), source: 'llm' };
    return { texte: replique('erreur'), source: 'secours' };
  }
}
