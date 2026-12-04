// Bruits des salles, synthétisés : de temps en temps (toutes les 10 à 22 s), un petit son qui raconte l'époque,
// discret, par-dessus la musique. Suivent le volume des effets.
//
//   useBruitsDeSalle(sectionIndex, actif)   actif = false : rien (intro, bilan, salle finale, cinématique)
import { useEffect } from 'react';
import { bruit, note } from './effets.js';
import { bus, contexte, sonActif } from './moteur.js';

const hasard = (min, max) => min + Math.random() * (max - min);

// Petit haut-parleur (téléphone, terminal) : on coupe les graves et les aigus.
function hautParleur(c, s, f = 1800, q = 0.9) {
  const bq = c.createBiquadFilter();
  bq.type = 'bandpass';
  bq.frequency.value = f;
  bq.Q.value = q;
  bq.connect(s);
  return bq;
}

const BRUITS = [
  // I · 2006-2010 · Les promesses : un téléphone à clapet reçoit un SMS, ou un modem se connecte au loin.
  (c, s, t) => {
    if (Math.random() < 0.6) {
      const hp = hautParleur(c, s, 1800);
      [0, 0.12, 0.5, 0.62].forEach((d) => note(c, hp, { t: t + d, f: 1760, type: 'square', duree: 0.07, volume: 0.05 }));
      return;
    }
    const hp = hautParleur(c, s, 1600, 0.6);
    for (let x = 0; x < 0.9; x += 0.09) note(c, hp, { t: t + x, f: hasard(1100, 2400), f2: hasard(1100, 2400), duree: 0.08, volume: 0.025 });
    bruit(c, s, { t, duree: 0.9, volume: 0.015, filtre: 'highpass', f: 3000 });
  },
  // II · 2011-2015 · Le partage : notifications (un « pop », puis un tintement).
  (c, s, t) => {
    note(c, s, { t, f: 600, f2: 1400, duree: 0.06, volume: 0.06 });
    if (Math.random() < 0.6) note(c, s, { t: t + 0.18, f: 1760, type: 'triangle', duree: 0.35, volume: 0.035 });
    if (Math.random() < 0.4) note(c, s, { t: t + 0.4, f: 700, f2: 1500, duree: 0.06, volume: 0.05 });
  },
  // III · 2016-2020 · Les machines apprennent : un calcul qui crépite, un disque qui cherche.
  (c, s, t) => {
    const hp = hautParleur(c, s, 2800, 0.7);
    for (let i = 0; i < 10; i++) note(c, hp, { t: t + i * 0.045, f: hasard(1800, 4200), type: 'square', duree: 0.025, volume: 0.025 });
    for (let i = 0; i < 4; i++) bruit(c, s, { t: t + 0.55 + i * hasard(0.05, 0.12), duree: 0.008, volume: 0.06, f: 3500, q: 3 });
  },
  // IV · 2021-2025 · La bascule : un néon qui grésille, une coupure électrique.
  (c, s, t) => {
    let x = t;
    for (let i = 0; i < 5; i++) {
      bruit(c, s, { t: x, duree: hasard(0.02, 0.06), volume: 0.05, filtre: 'highpass', f: 2000 });
      x += hasard(0.04, 0.14);
    }
    const doux = c.createBiquadFilter();
    doux.type = 'lowpass';
    doux.frequency.value = 600;
    doux.connect(s);
    note(c, doux, { t, f: 50, type: 'square', attaque: 0.02, duree: 0.5, volume: 0.06 });
  },
  // V · 2026-2030 · Le confort : un carillon dans le vent (les oiseaux sont déjà là).
  (c, s, t) => {
    const notes = [2093, 2349, 2637, 3136, 3520].sort(() => Math.random() - 0.5).slice(0, 4);
    notes.forEach((f, i) => note(c, s, { t: t + i * hasard(0.18, 0.45), f, duree: 1.6, volume: 0.025 }));
  },
  // VI · 2031-2035 · La délégation : un drone de livraison passe (souffle qui monte puis descend, rotor qui bourdonne).
  (c, s, t) => {
    const rotor = c.createGain();
    const lfo = c.createOscillator();
    const profondeur = c.createGain();
    lfo.frequency.value = 85;
    profondeur.gain.value = 0.5;
    lfo.connect(profondeur).connect(rotor.gain);
    rotor.connect(s);
    lfo.start(t);
    lfo.stop(t + 2.8);
    bruit(c, rotor, { t, duree: 1.3, volume: 0.07, filtre: 'bandpass', f: 380, f2: 950, q: 3, attaque: 1.2 });
    bruit(c, rotor, { t: t + 1.3, duree: 1.2, volume: 0.07, filtre: 'bandpass', f: 950, f2: 330, q: 3, attaque: 0.05 });
  },
  // VII · 2036-2040 · L'optimisation : un bras robotisé qui pivote, puis se verrouille.
  (c, s, t) => {
    const servo = hautParleur(c, s, 700, 3);
    note(c, servo, { t, f: 180, f2: 700, type: 'sawtooth', attaque: 0.05, duree: 0.45, volume: 0.05 });
    note(c, servo, { t: t + 0.5, f: 700, f2: 200, type: 'sawtooth', attaque: 0.02, duree: 0.35, volume: 0.05 });
    bruit(c, s, { t: t + 0.88, duree: 0.05, volume: 0.08, f: 900 });
    note(c, s, { t: t + 0.88, f: 95, duree: 0.15, volume: 0.1 });
  },
  // VIII · 2041-2046 · La collection : deux battements sourds, puis une plaque de métal qui résonne au loin.
  (c, s, t) => {
    [0, 0.28].forEach((d) => note(c, s, { t: t + d, f: 52, f2: 40, duree: 0.25, volume: 0.16 }));
    [221, 563, 1031, 1489].forEach((f, i) => note(c, s, { t: t + 1.1, f, attaque: 0.005, duree: 2.6 - i * 0.4, volume: 0.022 }));
  },
];

export function useBruitsDeSalle(index, actif) {
  useEffect(() => {
    if (!actif || !BRUITS[index]) return;
    let id;
    const suivant = (delai) => {
      id = setTimeout(() => {
        const c = contexte();
        if (c && sonActif() && !document.hidden) BRUITS[index](c, bus().effets, c.currentTime + 0.05);
        suivant(hasard(10, 22) * 1000);
      }, delai);
    };
    suivant(hasard(5, 9) * 1000);
    return () => clearTimeout(id);
  }, [index, actif]);
}

