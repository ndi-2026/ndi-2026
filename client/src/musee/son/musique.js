// Musique de fond et ambiances. Une piste à la fois par canal, en fondu enchaîné ; une piste quittée reprend
// là où elle s'était arrêtée (revenir dans une salle ne relance pas sa musique au début).
//
//   useMusique('salle3')      tant que le composant est affiché (le dernier monté l'emporte, null = silence)
//   useAmbiance('oiseaux')    pareil, par-dessus la musique
//   useAttenuation(true)      baisse la musique pendant que c'est vrai (cartel ouvert…)
//
// Rien ne joue (ni ne se télécharge) son coupé, onglet caché ou avant le premier geste du visiteur.
import { useEffect } from 'react';
import { getEtat, onChangement } from '../store.js';
import { attenuer, bus, contexte, surDeverrouillage } from './moteur.js';
import { AMBIANCES, PISTES, VOLUMES } from './pistes.js';

const FONDU = 1.8; // secondes

function canal(nomBus, sources) {
  const lecteurs = new Map(); // cle → { audio, gain, arret }
  let demandes = [];
  let attente = null;

  function lecteur(cle) {
    if (lecteurs.has(cle)) return lecteurs.get(cle);
    const c = contexte();
    const audio = new Audio(sources[cle]);
    audio.loop = true;
    audio.preload = 'auto';
    const gain = c.createGain();
    gain.gain.value = 0;
    c.createMediaElementSource(audio).connect(gain).connect(bus()[nomBus]);
    const l = { audio, gain, arret: null };
    lecteurs.set(cle, l);
    return l;
  }

  function fondu(l, vers) {
    const c = contexte();
    const p = l.gain.gain;
    p.cancelScheduledValues(c.currentTime);
    p.setValueAtTime(p.value, c.currentTime);
    p.linearRampToValueAtTime(vers, c.currentTime + FONDU);
  }

  function appliquer() {
    const c = contexte();
    if (!c) return;
    const actif = getEtat().sonActif && !document.hidden;
    const voulue = actif ? (demandes.at(-1)?.cle ?? null) : null;
    for (const [cle, l] of lecteurs) {
      if (cle === voulue || l.audio.paused) continue;
      fondu(l, 0);
      clearTimeout(l.arret);
      l.arret = setTimeout(() => l.audio.pause(), FONDU * 1000 + 100);
    }
    if (!voulue || !sources[voulue]) return;
    const l = lecteur(voulue);
    clearTimeout(l.arret);
    l.audio.play().catch(() => {});
    fondu(l, VOLUMES[voulue] ?? 1);
  }

  // Quand un composant part et qu'un autre arrive (changement de page), on attend un peu : la même musique continue.
  const planifier = () => {
    clearTimeout(attente);
    attente = setTimeout(appliquer, 150);
  };

  return {
    appliquer,
    demander(cle) {
      const d = { cle };
      demandes.push(d);
      planifier();
      return () => {
        demandes = demandes.filter((x) => x !== d);
        planifier();
      };
    },
  };
}

const musique = canal('musique', PISTES);
const ambiance = canal('ambiance', AMBIANCES);

export function useMusique(cle) {
  useEffect(() => musique.demander(cle), [cle]);
}

export function useAmbiance(cle) {
  useEffect(() => ambiance.demander(cle), [cle]);
}

export function useAttenuation(actif, facteur = 0.45) {
  useEffect(() => (actif ? attenuer(facteur) : undefined), [actif, facteur]);
}

// À appeler une fois (App) : relance quand le son se débloque, se coupe, ou que l'onglet change de visibilité.
export function installerMusique() {
  const tout = () => {
    musique.appliquer();
    ambiance.appliquer();
  };
  let actif = getEtat().sonActif;
  const offEtat = onChangement(() => {
    if (getEtat().sonActif === actif) return;
    actif = getEtat().sonActif;
    tout();
  });
  const offPret = surDeverrouillage(tout);
  document.addEventListener('visibilitychange', tout);
  return () => {
    offEtat();
    offPret();
    document.removeEventListener('visibilitychange', tout);
  };
}
