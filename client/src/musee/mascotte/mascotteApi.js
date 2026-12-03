// Point d'intégration du LLM de la mascotte.
// Le front appelle /api/mascotte (proxy Express → MASCOT_API_URL, voir server/routes/mascotte.js).
// Si le LLM est absent, lent ou en erreur : une réplique écrite à l'avance (musee.json > mascotte.repliques).
import { getEtat, mascotte, sections } from '../store.js';

const DELAI_MS = 10000;

// Le chat de Unit-46 enregistre les messages du visiteur. Tant que c'est false, Unit-46 ne répond pas.
// Le jour où le LLM de l'équipe est branché (MASCOT_API_URL côté serveur), passer à true :
// Chat.jsx appellera demanderMascotte() et affichera la réponse dans l'historique.
export const REPONSES_ACTIVES = false;

function auHasard(liste) {
  return liste[Math.floor(Math.random() * liste.length)];
}

// Réplique écrite pour un contexte : 'accueil' | 'nouvelleSection' | 'tirage' | 'legendaire' | 'erreur'.
export function replique(contexte, variables = {}) {
  // « croupier.lance » va chercher repliques.croupier.lance.
  const liste = contexte.split('.').reduce((o, k) => o?.[k], mascotte.repliques) ?? mascotte.repliques.erreur;
  return auHasard(liste).replace(/\{(\w+)\}/g, (_, k) => variables[k] ?? '');
}

function contexteJoueur(evenement) {
  const e = getEtat();
  const section = sections[e.sectionIndex];
  return { section: section.id, periode: section.periode, cartes: e.cartes, evenement };
}

// Pose une question au LLM. Ne lève jamais d'erreur : renvoie { texte, source: 'llm' | 'secours' }.
export async function demanderMascotte(message, evenement = 'chat') {
  try {
    const res = await fetch('/api/mascotte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message, contexte: contexteJoueur(evenement) }),
      signal: AbortSignal.timeout(DELAI_MS),
    });
    if (!res.ok) throw new Error(String(res.status));
    const { reponse } = await res.json();
    return { texte: reponse, source: 'llm' };
  } catch {
    return { texte: replique('erreur'), source: 'secours' };
  }
}
