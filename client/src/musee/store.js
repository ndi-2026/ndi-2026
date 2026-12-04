// État partagé du jeu (jetons, cartes, section, options) + sauvegarde localStorage.
// Petit store maison (pas de dépendance) : n'importe quel composant le lit avec useMusee(),
// la 3D, la roue, la vue 2D et la mascotte parlent tous au même état.
//
//   const jetons = useMusee((s) => s.jetons);
//   actions.tournerRoue();             // dépense un jeton, renvoie le résultat
//   onEvenement('carte-gagnee', fn);   // la mascotte et la vue 2D écoutent
import { useSyncExternalStore } from 'react';
import donnees from './data/musee.json';
import { recharger, tourDeRoue } from './regles.js';

// v2 : ids des œuvres devenus des numéros (les sauvegardes v1 sont abandonnées).
const CLE = 'musee-2046:v2';
const { roue } = donnees;

function lire() {
  try {
    return JSON.parse(localStorage.getItem(CLE)) ?? {};
  } catch {
    return {}; // stockage bloqué ou corrompu : on démarre quand même
  }
}

function ecrire(s) {
  try {
    const { jury, sectionIndex, ...aSauver } = s; // ni le mode jury, ni la salle (on repart toujours de la salle I)
    localStorage.setItem(CLE, JSON.stringify(aSauver));
  } catch {
    /* pas de sauvegarde possible : le jeu continue en mémoire */
  }
}

function juryDansUrl() {
  try {
    return new URLSearchParams(window.location.search).get('jury') === '1';
  } catch {
    return false;
  }
}

function etatInitial() {
  const reduire = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return {
    jetons: roue.jetonsDepart,
    depuis: Date.now(),
    cartes: [], // ids des œuvres débloquées
    sectionIndex: 0,
    son: false, // coupé par défaut (lecture auto bloquée par les navigateurs)
    reduireEffets: !!reduire,
    introVue: false,
    sectionMax: 0, // plus loin atteint dans le couloir (pour le plan)
    vues: [], // œuvres regardées de près
    tours: 0, // tours de roue joués
    jetonsDepenses: 0,
    debutVisite: null, // date d'entrée dans le couloir
    finVisite: null, // date de sortie (null = visite en cours)
    jury: false,
    chat: [], // historique du chat avec Unit-46 : { de: 'unit46' | 'visiteur', texte, date, role? }
    enAttente: null, // œuvre tirée dont la roue tourne encore (jeton déjà dépensé)
  };
}

let etat = { ...etatInitial(), ...lire(), sectionIndex: 0, jury: juryDansUrl() };
// Page fermée pendant que la roue tournait : le jeton est parti, la carte est donnée quand même.
if (etat.enAttente != null) {
  if (!etat.cartes.includes(etat.enAttente)) etat.cartes = [...etat.cartes, etat.enAttente];
  etat.enAttente = null;
}
const abonnes = new Set();
const ecouteurs = new Map();

function changer(partiel) {
  etat = { ...etat, ...partiel };
  ecrire(etat);
  abonnes.forEach((f) => f());
}

function emettre(type, detail) {
  ecouteurs.get(type)?.forEach((f) => f(detail));
}

// S'abonner à un événement du jeu. Renvoie la fonction de désabonnement (pratique dans useEffect).
// Événements : 'carte-gagnee' et 'tirage' { rarete, oeuvre }, 'section-changee' { section }.
export function onEvenement(type, f) {
  if (!ecouteurs.has(type)) ecouteurs.set(type, new Set());
  ecouteurs.get(type).add(f);
  return () => ecouteurs.get(type).delete(f);
}

export function getEtat() {
  return etat;
}

function abonner(f) {
  abonnes.add(f);
  return () => abonnes.delete(f);
}

// Hook : useMusee() renvoie tout l'état, useMusee((s) => s.jetons) une partie seulement.
export function useMusee(selecteur = (s) => s) {
  return useSyncExternalStore(abonner, () => selecteur(etat));
}

export const actions = {
  // Ajoute les jetons regagnés depuis la dernière fois (à appeler régulièrement).
  recharger(maintenant = Date.now()) {
    const r = recharger(etat, roue, maintenant);
    if (r.jetons !== etat.jetons || r.depuis !== etat.depuis) changer(r);
  },

  // Dépense un jeton (sauf mode jury) et tire une carte (jamais un doublon).
  // Renvoie { rarete, oeuvre } ; oeuvre = null si tout est déjà obtenu (aucun jeton dépensé).
  // Le résultat est calculé AVANT l'animation : la roue s'arrête ensuite sur `rarete`,
  // puis appelle actions.validerTirage(resultat) pour débloquer la carte.
  tournerRoue() {
    actions.recharger();
    if (!etat.jury && etat.jetons <= 0) return null;
    const res = tourDeRoue(donnees.oeuvres, etat.cartes, roue.probabilites);
    if (res.oeuvre) {
      const plein = etat.jetons >= roue.jetonsMax;
      // Le chrono de recharge démarre quand on passe sous le plafond.
      changer(
        etat.jury
          ? { tours: etat.tours + 1, enAttente: res.oeuvre.id }
          : {
              jetons: etat.jetons - 1,
              depuis: plein ? Date.now() : etat.depuis,
              tours: etat.tours + 1,
              jetonsDepenses: etat.jetonsDepenses + 1,
              enAttente: res.oeuvre.id,
            },
      );
    }
    emettre('tirage', res);
    return res;
  },

  validerTirage(res) {
    if (!res?.oeuvre || etat.cartes.includes(res.oeuvre.id)) return;
    changer({ cartes: [...etat.cartes, res.oeuvre.id], enAttente: null });
    emettre('carte-gagnee', res);
  },

  allerSection(index) {
    const i = Math.max(0, Math.min(sections.length - 1, index));
    if (i === etat.sectionIndex) return;
    changer({ sectionIndex: i, sectionMax: Math.max(etat.sectionMax, i) });
    emettre('section-changee', { section: sections[i] });
  },

  basculerSon: () => changer({ son: !etat.son }),
  basculerEffets: () => changer({ reduireEffets: !etat.reduireEffets }),
  basculerJury: () => changer({ jury: !etat.jury }),
  // Entrée dans le couloir (après l'intro) et sortie (bilan de visite).
  entrer: () => changer({ introVue: true, debutVisite: etat.debutVisite ?? Date.now(), finVisite: null }),
  // Chaque entrée dans le musée repart de la salle I (la position n'est pas gardée ; cartes et jetons, si).
  revenirAuDebut: () => etat.sectionIndex !== 0 && changer({ sectionIndex: 0 }),
  sortir: () => changer({ finVisite: Date.now() }),
  reprendre: () => changer({ finVisite: null }),

  regarder(id) {
    if (!etat.vues.includes(id)) changer({ vues: [...etat.vues, id] });
  },

  // Chat avec Unit-46 (historique sauvegardé, 100 derniers messages).
  // Unit-46 écrit quand on arrive (écran de la roue, nouvelle salle) et quand on lance la roue ; il répond au visiteur
  // via le LLM (mascotteApi.js). role : 'croupier' (la roue) ou 'guide' (le couloir).
  // Renvoie la date du message (sert d'identifiant).
  messageMascotte(texte, role = 'guide') {
    const dernier = etat.chat.at(-1);
    if (!texte || (dernier?.de === 'unit46' && dernier.texte === texte)) return dernier?.date;
    const date = Date.now();
    changer({ chat: [...etat.chat.slice(-99), { de: 'unit46', texte, date, role }] });
    return date;
  },
  messageVisiteur(texte) {
    if (!texte.trim()) return;
    changer({ chat: [...etat.chat.slice(-99), { de: 'visiteur', texte: texte.trim(), date: Date.now() }] });
  },

  // Options : toute la collection d'un coup (démo), ou plus aucune carte (jetons, salles et chat restent).
  debloquerCartes: () => changer({ cartes: donnees.oeuvres.map((o) => o.id), enAttente: null }),
  effacerCartes: () => changer({ cartes: [], enAttente: null }),

  // Bouton « recommencer » : efface la progression (garde les options d'accessibilité).
  recommencer() {
    const { son, reduireEffets, jury } = etat;
    changer({ ...etatInitial(), son, reduireEffets, jury });
  },
};

// --- Accès aux données (fichier musee.json) ---
export const sections = [...donnees.sections].sort((a, b) => a.ordre - b.ordre);
export const oeuvres = donnees.oeuvres;
export const mascotte = donnees.mascotte;
export const fin = donnees.fin; // citation de l'écran de fin
export const reglesRoue = roue;

// salleFinale : œuvre gardée pour la toute dernière salle (pas encore construite), montrée sur l'écran de fin.
export const oeuvreFinale = oeuvres.find((o) => o.salleFinale) ?? null;

export function oeuvresDeSection(sectionId) {
  return oeuvres
    .filter((o) => o.sectionId === sectionId && !o.salleFinale)
    .sort((a, b) => (a.mur === b.mur ? a.position - b.position : a.mur === 'gauche' ? -1 : 1));
}
