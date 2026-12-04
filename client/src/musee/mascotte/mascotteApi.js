// Point d'intégration du LLM de la mascotte (API de l'équipe, route /mascotte).
// Le front appelle /api/mascotte (proxy Express → MASCOT_API_URL, voir server/routes/mascotte.js) avec un message
// et le contexte du joueur. Deux rôles, un modèle chacun côté serveur : « croupier » à la roue, « guide » dans le couloir.
// La réponse arrive d'un bloc ; le chat l'affiche au fil des mots (flux.js), comme les répliques écrites.
// Si le LLM est absent, lent ou en erreur : une réplique écrite à l'avance (musee.json > mascotte.repliques).
import { useSyncExternalStore } from 'react';
import { croupierEnerve, raretesEnJeu } from '../regles.js';
import { actions, getEtat, mascotte, oeuvres, sections } from '../store.js';
import { reagir } from './reactions.js';

const DELAI_MS = 35000; // un modèle pas encore en mémoire met une quinzaine de secondes
// Le croupier parle de lui-même à l'arrivée et au lancer : sa phrase doit tomber pendant que la roue tourne (4,2 s).
const DELAIS_ANNONCE = { arrivee: 8000, tour: 3500 };
const SECOURS_ANNONCE = { arrivee: 'attente', tour: 'lance' };
export const MAX_CARACTERES = 500;

// false : Unit-46 lit les messages sans répondre (si le LLM tombe pendant la Nuit, repasser à false).
export const REPONSES_ACTIVES = true;

// Jeux de la salle de jeu (Jeux.jsx). Le contexte du croupier dit à quelle table il se trouve (champ « jeu »).
// Tant que l'API (dépôt ndi-2026/llm) ne lit pas ce champ, son croupier ne connaît que la roue : à la machine à sous
// et au blackjack, ses annonces sont donc les répliques écrites de musee.json. Passer à true quand l'API le lit.
export const JEUX = ['roue', 'machine', 'blackjack'];
export const LLM_CONNAIT_LES_JEUX = false;
let jeuActuel = 'roue';
export function definirJeu(jeu) {
  if (JEUX.includes(jeu)) jeuActuel = jeu;
}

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
// Une table peut avoir ses propres répliques (repliques.croupier.blackjack.lance), sinon celles de la roue.
export function repliqueCroupier(cle, jeu = jeuActuel) {
  const humeur = croupierEnerve(getEtat().cartes, oeuvres) ? 'croupierEnerve' : 'croupier';
  return replique(mascotte.repliques[humeur]?.[jeu]?.[cle] ? `${humeur}.${jeu}.${cle}` : `${humeur}.${cle}`);
}

// Contexte envoyé avec chaque demande : l'état du joueur pour le croupier, la période de la salle pour le guide.
// evenement (croupier) : 'arrivee' | 'tour' | 'chat'. enerve : plus de la moitié des cartes (modèle énervé).
export function contexte(role, evenement = 'chat') {
  // Les jetons regagnés ne sont comptés que quand on appelle recharger() (le compteur affiché le fait chaque seconde).
  // Sans ça, en revenant après une pause, le croupier voyait le vieux nombre (0 au lieu de 10, par exemple).
  actions.recharger();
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
    jeu: jeuActuel,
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

// Messages automatiques : un seul par table et par salle, pour ne pas noyer le chat. Revenir sur un jeu ou dans une
// salle déjà vue ne répète rien (mémoire de l'onglet, sessionStorage). Le robot réagit quand même (salut, sursaut).
const CLE_DEJA_DIT = 'unit46-deja-dit';
const dejaDit = new Set(lireDejaDit());
function lireDejaDit() {
  try {
    return JSON.parse(sessionStorage.getItem(CLE_DEJA_DIT)) ?? [];
  } catch {
    return [];
  }
}
// true la première fois qu'on demande ce moment (et le note), false ensuite.
function premiereFois(moment) {
  if (dejaDit.has(moment)) return false;
  dejaDit.add(moment);
  try {
    sessionStorage.setItem(CLE_DEJA_DIT, JSON.stringify([...dejaDit]));
  } catch {
    // stockage indisponible : la mémoire dure le temps de la page
  }
  return true;
}

// Le guide annonce une salle la première fois qu'on y entre.
export function annonceSalle(index) {
  if (!premiereFois(`salle:${index}`)) return;
  actions.messageMascotte(replique('nouvelleSection', { periode: sections[index].periode }));
}

// Le croupier parle de lui-même, à chaque table : à l'arrivée et au premier lancer (tour, rouleaux, donne).
// Jamais au résultat : la carte gagnée parle d'elle-même.
export async function annonceCroupier(evenement, jeu = jeuActuel) {
  definirJeu(jeu);
  reagir(evenement === 'tour' ? 'lance' : 'salut');
  if (!premiereFois(`${evenement}:${jeu}`)) return;
  const llm = REPONSES_ACTIVES && (jeu === 'roue' || LLM_CONNAIT_LES_JEUX);
  const reponse = llm ? await demander('', contexte('croupier', evenement), DELAIS_ANNONCE[evenement]) : null;
  actions.messageMascotte(reponse ?? repliqueCroupier(SECOURS_ANNONCE[evenement], jeu), 'croupier');
}
