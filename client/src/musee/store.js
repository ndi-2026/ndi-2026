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

const CLE = 'musee-2046:v1';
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
    const { jetons, depuis, cartes, doublons, sectionIndex, son, reduireEffets, introVue } = s;
    localStorage.setItem(
      CLE,
      JSON.stringify({ jetons, depuis, cartes, doublons, sectionIndex, son, reduireEffets, introVue }),
    );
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
    doublons: {}, // { idOeuvre: nombre de doublons à revendre }
    sectionIndex: 0,
    son: false, // coupé par défaut (lecture auto bloquée par les navigateurs)
    reduireEffets: !!reduire,
    introVue: false,
    jury: false,
  };
}

let etat = { ...etatInitial(), ...lire(), jury: juryDansUrl() };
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
// Événements : 'carte-gagnee' et 'doublon' { oeuvre, tiree, donnee, doublon }, 'section-changee' { section }, 'tirage'.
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

  // Dépense un jeton (sauf mode jury) et tire une carte.
  // Renvoie { tiree, donnee, oeuvre } ; oeuvre = null si tout est déjà obtenu (jeton remboursé).
  // Le résultat est calculé AVANT l'animation : la roue s'arrête ensuite sur `tiree`,
  // puis appelle actions.validerTirage(resultat) pour débloquer la carte.
  tournerRoue() {
    actions.recharger();
    if (!etat.jury && etat.jetons <= 0) return null;
    const res = tourDeRoue(donnees.oeuvres, etat.cartes, roue.probabilites, { doublons: roue.doublons });
    if (res.oeuvre && !etat.jury) {
      const plein = etat.jetons >= roue.jetonsMax;
      // Le chrono de recharge démarre quand on passe sous le plafond.
      changer({ jetons: etat.jetons - 1, depuis: plein ? Date.now() : etat.depuis });
    }
    emettre('tirage', res);
    return res;
  },

  validerTirage(res) {
    if (!res?.oeuvre) return;
    const id = res.oeuvre.id;
    if (etat.cartes.includes(id)) {
      // Déjà obtenue : la carte part dans les doublons, revendables contre des jetons.
      changer({ doublons: { ...etat.doublons, [id]: (etat.doublons[id] ?? 0) + 1 } });
      emettre('doublon', res);
      return;
    }
    changer({ cartes: [...etat.cartes, id] });
    emettre('carte-gagnee', res);
  },

  // Revend UN doublon contre des jetons (prixRevente dans musee.json). Peut dépasser le plafond de recharge.
  vendreDoublon(id) {
    const n = etat.doublons[id] ?? 0;
    const oeuvre = oeuvres.find((o) => o.id === id);
    if (n <= 0 || !oeuvre) return 0;
    const prix = roue.prixRevente?.[oeuvre.rarete] ?? 1;
    const doublons = { ...etat.doublons, [id]: n - 1 };
    if (doublons[id] === 0) delete doublons[id];
    changer({ doublons, jetons: etat.jetons + prix });
    return prix;
  },

  allerSection(index) {
    const i = Math.max(0, Math.min(sections.length - 1, index));
    if (i === etat.sectionIndex) return;
    changer({ sectionIndex: i });
    emettre('section-changee', { section: sections[i] });
  },

  basculerSon: () => changer({ son: !etat.son }),
  basculerEffets: () => changer({ reduireEffets: !etat.reduireEffets }),
  basculerJury: () => changer({ jury: !etat.jury }),
  marquerIntroVue: () => changer({ introVue: true }),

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
export const reglesRoue = roue;

export function oeuvresDeSection(sectionId) {
  return oeuvres
    .filter((o) => o.sectionId === sectionId)
    .sort((a, b) => (a.mur === b.mur ? a.position - b.position : a.mur === 'gauche' ? -1 : 1));
}
