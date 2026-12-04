// Point d'intégration du LLM de la mascotte (API de l'équipe, route /mascotte).
// Le front appelle /api/mascotte (proxy Express → MASCOT_API_URL, voir server/routes/mascotte.js) avec un message
// et le contexte du joueur. Deux rôles, un modèle chacun côté serveur : « croupier » à la roue, « guide » dans le couloir.
// La réponse arrive d'un bloc ; le chat l'affiche au fil des mots (flux.js), comme les répliques écrites.
// Si le LLM est absent, lent ou en erreur : une réplique écrite à l'avance (musee.json > mascotte.repliques).
import { useSyncExternalStore } from 'react';
import { croupierEnerve, raretesEnJeu } from '../regles.js';
import { actions, getEtat, mascotte, oeuvres, sections } from '../store.js';

const DELAI_MS = 35000; // un modèle pas encore en mémoire met une quinzaine de secondes
// Le croupier parle de lui-même à l'arrivée et au lancer : sa phrase doit tomber pendant que la roue tourne (4,2 s).
const DELAIS_ANNONCE = { arrivee: 8000, tour: 3500 };
const SECOURS_ANNONCE = { arrivee: 'attente', tour: 'lance' };
export const MAX_CARACTERES = 500;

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

// Réplique écrite du croupier, bougonne au-delà de la moitié des cartes : 'attente' | 'lance' | 'vide'.
export function repliqueCroupier(cle) {
  return replique(`${croupierEnerve(getEtat().cartes, oeuvres) ? 'croupierEnerve' : 'croupier'}.${cle}`);
}

// Contexte envoyé avec chaque demande : l'état du joueur pour le croupier, la période de la salle pour le guide.
// evenement (croupier) : 'arrivee' | 'tour' | 'chat'. enerve : plus de la moitié des cartes (modèle énervé).
export function contexte(role, evenement = 'chat') {
  const e = getEtat();
  // cartes : ids obtenus. Le serveur s'en sert pour la fiche d'une carte que le joueur cite (description si obtenue).
  // enerve (guide) : dans la seconde moitié du couloir, comme le dessin du robot (Robot.jsx, alerte > 0,5).
  if (role === 'guide') {
    const enerve = e.sectionIndex / (sections.length - 1) > 0.5;
    return { role, periode: sections[e.sectionIndex].periode, enerve, cartes: e.cartes };
  }
  return {
    role,
    evenement,
    enerve: croupierEnerve(e.cartes, oeuvres),
    jetons: e.jetons,
    jury: e.jury,
    obtenues: e.cartes.length,
    total: oeuvres.length,
    raretes: raretesEnJeu(oeuvres, e.cartes),
    cartes: e.cartes,
  };
}

// État de la mascotte pour l'interface : en ligne ou non, et nombre de réponses en route (« écrit… »).
let statut = { enLigne: true, ecrit: 0 };
const abonnes = new Set();

function changerStatut(partiel) {
  statut = { ...statut, ...partiel };
  abonnes.forEach((f) => f());
}

export function useStatutMascotte() {
  return useSyncExternalStore(
    (f) => (abonnes.add(f), () => abonnes.delete(f)),
    () => statut,
  );
}

// Une demande au LLM. Ne lève jamais d'erreur : renvoie le texte, ou null (LLM muet, trop lent ou en erreur).
async function demander(message, ctx, delai = DELAI_MS) {
  changerStatut({ ecrit: statut.ecrit + 1 });
  try {
    const res = await fetch('/api/mascotte', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: message.slice(0, MAX_CARACTERES), contexte: ctx }),
      signal: AbortSignal.timeout(delai),
    });
    const data = await res.json().catch(() => null);
    // 429 : on a trop parlé, le LLM est là quand même.
    changerStatut({ enLigne: res.ok || res.status === 429 });
    return (res.ok && data?.reponse?.trim()) || null;
  } catch (e) {
    // Trop lent pour une annonce : pas de quoi le dire hors ligne.
    if (e.name !== 'TimeoutError') changerStatut({ enLigne: false });
    return null;
  } finally {
    changerStatut({ ecrit: statut.ecrit - 1 });
  }
}

// Réponse au visiteur dans le chat. Elle est rangée dans l'historique même si le chat a été fermé entre-temps.
export async function repondre(texte, role) {
  const reponse = await demander(texte, contexte(role));
  actions.messageMascotte(reponse ?? replique('erreur'), role);
}

// Le croupier parle de lui-même : à l'arrivée à la roue et quand le joueur lance un tour.
export async function annonceCroupier(evenement) {
  const reponse = REPONSES_ACTIVES
    ? await demander('', contexte('croupier', evenement), DELAIS_ANNONCE[evenement])
    : null;
  actions.messageMascotte(reponse ?? repliqueCroupier(SECOURS_ANNONCE[evenement]), 'croupier');
}
