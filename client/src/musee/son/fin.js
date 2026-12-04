// Sons de la cinématique de fin, synthétisés (la musique du musée est coupée pendant la fin) :
//   const arret = nappeMenace()            tension grave sous la fin de la citation
//   const voyage = voyageTemporel()         portail : moteur temporel qui monte ; voyage.flash() au flash blanc
//   const ferme = musiqueFerme()            ferme à humains : nappe inquiétante, cœur lent, gouttes qui résonnent ;
//                                           ferme.glitch() quand l'image se dérègle
//   const arret = plantage()                écran bleu : son bloqué en boucle, alerte d'erreur, machine qui ronronne
// Chaque son long se coupe en fondu avec la fonction renvoyée (ou .arreter()). Rien ne joue son coupé.
import { bruit, jouer, note, tamponBruit } from './effets.js';
import { bus, contexte, sonActif } from './moteur.js';

const rien = () => {};

// Le point de départ commun : une sortie en fondu, des nœuds à arrêter, des minuteurs à annuler.
function scene(nomBus, volume = 1) {
  const c = sonActif() ? contexte() : null;
  if (!c) return null;
  const sortie = c.createGain();
  sortie.gain.value = volume;
  sortie.connect(bus()[nomBus]);
  const noeuds = [];
  const minuteurs = [];
  return {
    c,
    sortie,
    t: c.currentTime + 0.02,
    garder: (n) => (noeuds.push(n), n),
    plusTard: (ms, f) => minuteurs.push(setTimeout(f, ms)),
    arreter(fondu = 0.6) {
      minuteurs.forEach(clearTimeout);
      const t = c.currentTime;
      sortie.gain.cancelScheduledValues(t);
      sortie.gain.setValueAtTime(sortie.gain.value, t);
      sortie.gain.linearRampToValueAtTime(0, t + fondu);
      noeuds.forEach((n) => {
        try {
          n.stop(t + fondu + 0.05);
        } catch {
          /* déjà arrêté */
        }
      });
      setTimeout(() => sortie.disconnect(), (fondu + 0.2) * 1000);
    },
  };
}

// Oscillateur tenu (drone), démarré tout de suite.
function tenue(sc, vers, { f, type = 'sine', volume = 0.1, attaque = 2 }) {
  const { c, t } = sc;
  const o = sc.garder(c.createOscillator());
  o.type = type;
  o.frequency.value = f;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + attaque);
  o.connect(g).connect(vers);
  o.start(t);
  return o;
}

// Bruit blanc en boucle, filtré.
function souffle(sc, vers, { filtre = 'lowpass', f = 400, q = 0.7, volume = 0.05 }) {
  const { c, t } = sc;
  const s = sc.garder(c.createBufferSource());
  s.buffer = tamponBruit(c);
  s.loop = true;
  const bq = c.createBiquadFilter();
  bq.type = filtre;
  bq.frequency.setValueAtTime(f, t);
  bq.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(volume, t);
  s.connect(bq).connect(g).connect(vers);
  s.start(t);
  return { source: s, filtre: bq, gain: g };
}

// La fin de la citation (en rouge) : une nappe grave et dissonante qui monte doucement.
export function nappeMenace() {
  const sc = scene('musique');
  if (!sc) return rien;
  tenue(sc, sc.sortie, { f: 55, type: 'triangle', volume: 0.18, attaque: 4 });
  tenue(sc, sc.sortie, { f: 58.3, type: 'triangle', volume: 0.12, attaque: 5 }); // un demi-ton au-dessus : ça frotte
  souffle(sc, sc.sortie, { f: 220, volume: 0.04 });
  return (f) => sc.arreter(f ?? 1.5);
}

// Le portail : deux scies qui montent en se désaccordant, un vibrato qui s'emballe, un souffle qui s'éclaircit.
export function voyageTemporel(duree = 9.25) {
  const sc = scene('effets');
  if (!sc) return { flash: () => jouer('impact'), arreter: rien };
  const { c, t } = sc;
  const moteur = c.createBiquadFilter();
  moteur.type = 'lowpass';
  moteur.frequency.setValueAtTime(400, t);
  moteur.frequency.exponentialRampToValueAtTime(6000, t + duree);
  const montee = c.createGain();
  montee.gain.setValueAtTime(0.0001, t);
  montee.gain.exponentialRampToValueAtTime(0.09, t + duree * 0.9);
  moteur.connect(montee).connect(sc.sortie);
  const vibrato = sc.garder(c.createOscillator());
  vibrato.frequency.setValueAtTime(1.5, t);
  vibrato.frequency.exponentialRampToValueAtTime(22, t + duree);
  const profondeur = c.createGain();
  profondeur.gain.setValueAtTime(10, t);
  profondeur.gain.linearRampToValueAtTime(120, t + duree);
  vibrato.connect(profondeur);
  vibrato.start(t);
  [1, 1.012, 0.5].forEach((k) => {
    const o = sc.garder(c.createOscillator());
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(55 * k, t);
    o.frequency.exponentialRampToValueAtTime(520 * k, t + duree);
    profondeur.connect(o.detune);
    o.connect(moteur);
    o.start(t);
  });
  const vent = souffle(sc, sc.sortie, { filtre: 'bandpass', f: 200, q: 1.5, volume: 0.0001 });
  vent.filtre.frequency.exponentialRampToValueAtTime(5000, t + duree);
  vent.gain.gain.exponentialRampToValueAtTime(0.18, t + duree * 0.95);
  return {
    flash() {
      jouer('impact');
      sc.arreter(0.08); // le flash coupe net le moteur
    },
    arreter: () => sc.arreter(0.4),
  };
}

// La ferme à humains : nappe en triton, battement de cœur lent, respiration des machines, gouttes métalliques
// qui résonnent dans un hangar immense, une dissonance aiguë qui s'installe.
export function musiqueFerme() {
  const sc = scene('musique');
  if (!sc) return { glitch: rien, arreter: rien };
  const { c, t } = sc;
  const nappe = c.createGain();
  nappe.connect(sc.sortie);
  const graves = [
    tenue(sc, nappe, { f: 55, type: 'triangle', volume: 0.2, attaque: 3 }),
    tenue(sc, nappe, { f: 77.8, type: 'triangle', volume: 0.12, attaque: 4 }), // triton
    tenue(sc, nappe, { f: 55.6, volume: 0.12, attaque: 3 }), // battement lent avec le la
  ];
  // Dissonance aiguë (seconde mineure) qui arrive à mi-chemin.
  const aigu = c.createGain();
  aigu.gain.setValueAtTime(0.0001, t);
  aigu.gain.setValueAtTime(0.0001, t + 5);
  aigu.gain.exponentialRampToValueAtTime(1, t + 10);
  aigu.connect(sc.sortie);
  tenue(sc, aigu, { f: 880, volume: 0.012, attaque: 0.1 });
  tenue(sc, aigu, { f: 932.3, volume: 0.012, attaque: 0.1 });
  // Les machines respirent : un souffle grave qui enfle et retombe.
  const respiration = souffle(sc, sc.sortie, { f: 380, volume: 0.05 });
  const lfo = sc.garder(c.createOscillator());
  lfo.frequency.value = 0.18;
  const amplitude = c.createGain();
  amplitude.gain.value = 0.045;
  lfo.connect(amplitude).connect(respiration.gain.gain);
  lfo.start(t);
  // Écho du hangar pour les gouttes et le cœur.
  const echo = c.createDelay(1);
  echo.delayTime.value = 0.37;
  const retour = c.createGain();
  retour.gain.value = 0.45;
  const assourdi = c.createBiquadFilter();
  assourdi.type = 'lowpass';
  assourdi.frequency.value = 2200;
  echo.connect(assourdi).connect(retour).connect(echo);
  echo.connect(sc.sortie);
  const salle = c.createGain();
  salle.connect(sc.sortie);
  salle.connect(echo);
  // Cœur lent (52 battements par minute) et gouttes, programmés sur toute la scène.
  for (let x = 1.2; x < 15; x += 1.15) {
    note(c, salle, { t: t + x, f: 58, f2: 42, duree: 0.18, volume: 0.22 });
    note(c, salle, { t: t + x + 0.26, f: 54, f2: 40, duree: 0.2, volume: 0.15 });
  }
  for (let x = 0.8; x < 14.5; x += 1.4 + Math.random() * 2.2) {
    note(c, salle, { t: t + x, f: 1400 + Math.random() * 1400, attaque: 0.003, duree: 1.4, volume: 0.03 });
  }
  return {
    glitch() {
      // L'image se dérègle : la nappe plonge d'une octave, des éclats numériques.
      const g = c.currentTime;
      graves.forEach((o) => {
        o.detune.setValueAtTime(0, g);
        o.detune.linearRampToValueAtTime(-1200, g + 1.2);
      });
      for (let i = 0; i < 9; i++) {
        bruit(c, sc.sortie, { t: g + i * 0.09 + Math.random() * 0.04, duree: 0.03, volume: 0.12, filtre: 'highpass', f: 2500 });
        note(c, sc.sortie, { t: g + i * 0.09, f: 200 + Math.random() * 3000, type: 'square', duree: 0.03, volume: 0.04 });
      }
    },
    arreter: () => sc.arreter(0.15),
  };
}

// Écran bleu : le son reste bloqué (un petit bout répété en boucle, comme un PC qui plante), coupure, une alerte
// d'erreur grave, puis la machine figée qui ronronne, avec de petits accrocs numériques de temps en temps.
export function plantage() {
  const sc = scene('musique');
  if (!sc) return rien;
  const { c, t } = sc;
  // 1. Son bloqué : 45 ms d'accord et de bruit, lus en boucle pendant 1,3 s.
  const n = Math.floor(c.sampleRate * 0.045);
  const bout = c.createBuffer(1, n, c.sampleRate);
  const d = bout.getChannelData(0);
  for (let i = 0; i < n; i++) {
    const x = i / c.sampleRate;
    d[i] =
      0.3 * Math.sign(Math.sin(2 * Math.PI * 440 * x)) +
      0.2 * Math.sign(Math.sin(2 * Math.PI * 587 * x)) +
      0.25 * (Math.random() * 2 - 1);
  }
  const bloque = sc.garder(c.createBufferSource());
  bloque.buffer = bout;
  bloque.loop = true;
  const gBloque = c.createGain();
  gBloque.gain.value = 0.16;
  bloque.connect(gBloque).connect(sc.sortie);
  bloque.start(t);
  bloque.stop(t + 1.3);
  // 2. Alerte d'erreur : deux notes qui descendent, sur un bourdon grave.
  const alerte = t + 1.8;
  note(c, sc.sortie, { t: alerte, f: 783.99, type: 'triangle', duree: 0.3, volume: 0.16 });
  note(c, sc.sortie, { t: alerte + 0.28, f: 587.33, type: 'triangle', duree: 0.55, volume: 0.16 });
  note(c, sc.sortie, { t: alerte, f: 98, type: 'square', attaque: 0.01, duree: 0.8, volume: 0.05 });
  // 3. La machine figée : ventilateur, ronflement du secteur, petits accrocs.
  sc.plusTard(2800, () => {
    const g = c.currentTime;
    const machine = c.createGain();
    machine.gain.setValueAtTime(0.0001, g);
    machine.gain.exponentialRampToValueAtTime(1, g + 2);
    machine.connect(sc.sortie);
    const sousScene = { ...sc, t: g };
    souffle(sousScene, machine, { f: 260, volume: 0.06 });
    tenue(sousScene, machine, { f: 50, volume: 0.035, attaque: 2 });
    tenue(sousScene, machine, { f: 100, volume: 0.015, attaque: 2 });
    const accroc = () => {
      const a = c.currentTime;
      for (let i = 0; i < 3; i++) note(c, machine, { t: a + i * 0.05, f: 300 + Math.random() * 2500, type: 'square', duree: 0.03, volume: 0.035 });
      sc.plusTard(3000 + Math.random() * 5000, accroc);
    };
    sc.plusTard(2500, accroc);
  });
  return (f) => sc.arreter(f ?? 0.5);
}
