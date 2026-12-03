// Point d'intégration du LLM de la mascotte (API de l'équipe, exemple dans la branche llm : exemple_llm/mascotte.html).
// Le front appelle /api/mascotte (proxy Express → MASCOT_API_URL, voir server/routes/mascotte.js), qui renvoie
// la réponse en flux NDJSON : les tokens s'affichent au fur et à mesure dans le chat.
// Si le LLM est absent, lent ou en erreur : une réplique écrite à l'avance (musee.json > mascotte.repliques).
import { useSyncExternalStore } from 'react';
import { raretesEnJeu } from '../regles.js';
import { getEtat, mascotte, oeuvres } from '../store.js';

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

// État du joueur envoyé avec chaque requête (le serveur l'ajoute au contexte du croupier).
// evenement : 'arrivée' | 'tour' | 'message du joueur'.
export function etatPourLLM(evenement) {
  const e = getEtat();
  return {
    jetons: e.jetons,
    jury: e.jury,
    cartes: e.cartes.length,
    total: oeuvres.length,
    raretes: raretesEnJeu(oeuvres, e.cartes),
    evenement,
  };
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
export async function discuterMascotte(chat, { onToken, signal, evenement = 'message du joueur' } = {}) {
  let reponse = '';
  try {
    const res = await fetch('/api/mascotte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages: historiquePourLLM(chat), etat: etatPourLLM(evenement) }),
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
    derniereActivite = Date.now();
    return { texte: reponse.trim(), source: 'llm' };
  } catch {
    // Coupé en route : on garde ce qui est arrivé. Sinon : réplique écrite.
    if (reponse.trim()) return { texte: reponse.trim(), source: 'llm' };
    return { texte: replique('erreur'), source: 'secours' };
  }
}

// --- Chargement du modèle ---
// Le premier appel peut être long : le serveur du LLM charge le modèle en mémoire. À l'ouverture du chat,
// on envoie une requête d'arrivée (contexte du croupier compris) et on coupe dès le premier token :
// le modèle est alors chargé. En attendant, le chat affiche un chargement et bloque la saisie.
// 'chargement' | 'pret' | 'indisponible' (le LLM ne répond pas : la saisie reste ouverte, réponses de secours).
let modele = 'chargement';
let enCours = null;
let derniereActivite = 0;
const MODELE_GARDE_MS = 4 * 60 * 1000; // au-delà, le serveur a pu décharger le modèle : on le réveille
const abonnesModele = new Set();

function changerModele(etat) {
  modele = etat;
  abonnesModele.forEach((f) => f());
}

export function useModele() {
  return useSyncExternalStore(
    (f) => (abonnesModele.add(f), () => abonnesModele.delete(f)),
    () => (REPONSES_ACTIVES ? modele : 'pret'),
  );
}

export function prechargerMascotte() {
  if (!REPONSES_ACTIVES || enCours) return enCours;
  if (modele === 'pret' && Date.now() - derniereActivite < MODELE_GARDE_MS) return Promise.resolve();
  changerModele('chargement');
  const arret = new AbortController();
  enCours = discuterMascotte([{ de: 'visiteur', texte: 'Le joueur arrive à ta table.' }], {
    evenement: 'arrivée',
    signal: arret.signal,
    onToken: () => arret.abort(), // un token suffit : le modèle répond, il est chargé
  }).then(({ source }) => {
    if (source === 'llm') derniereActivite = Date.now();
    changerModele(source === 'llm' ? 'pret' : 'indisponible');
    enCours = null;
  });
  return enCours;
}
