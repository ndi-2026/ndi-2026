// Effets sonores, synthétisés à la volée (Web Audio) : pas de fichier à charger, pas de droits à vérifier.
// Courts, doux, légèrement variés d'une fois à l'autre pour ne pas lasser. Seul « heehee » est un fichier.
//
//   jouer('clic')                 renvoie la durée (s), 0 si rien n'a joué (son coupé, pas encore de geste)
//   jouer('tic', 0.4)             programmé dans 0,4 s sur l'horloge audio (précis, même si l'affichage rame)
//   await jouerEchantillon('heehee')
//
// Boutons : un clic joue « clic » tout seul (installerClics). Un bouton choisit son son avec data-son="valider",
// ou se tait avec data-son="aucun" quand son code joue déjà le sien (roue, rouleaux, tablette…).
import { bus, contexte, sonActif } from './moteur.js';
import { ECHANTILLONS } from './pistes.js';

let bruitBlanc = null;
const varie = (ecart = 0.04) => 1 + (Math.random() - 0.5) * ecart;

// Une note (exportée pour fin.js et salles.js) : oscillateur, glissando facultatif, enveloppe exponentielle (pas de clic au début ni à la fin).
export function note(c, sortie, { t, f, f2, type = 'sine', attaque = 0.004, duree = 0.1, volume = 0.1 }) {
  const o = c.createOscillator();
  o.type = type;
  o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + attaque + duree);
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attaque + duree);
  o.connect(g).connect(sortie);
  o.start(t);
  o.stop(t + attaque + duree + 0.05);
  return attaque + duree;
}

// Un souffle filtré : clics mécaniques, cartes, portes.
// Une seconde de bruit blanc, créée une fois (aussi lue en boucle par fin.js).
export function tamponBruit(c) {
  if (!bruitBlanc) {
    bruitBlanc = c.createBuffer(1, c.sampleRate, c.sampleRate);
    const d = bruitBlanc.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  return bruitBlanc;
}

export function bruit(c, sortie, { t, duree = 0.05, volume = 0.1, filtre = 'bandpass', f = 2000, f2, q = 1, attaque = 0.002 }) {
  const s = c.createBufferSource();
  s.buffer = tamponBruit(c);
  const bq = c.createBiquadFilter();
  bq.type = filtre;
  bq.frequency.setValueAtTime(f, t);
  if (f2) bq.frequency.exponentialRampToValueAtTime(f2, t + attaque + duree);
  bq.Q.value = q;
  const g = c.createGain();
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(volume, t + attaque);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attaque + duree);
  s.connect(bq).connect(g).connect(sortie);
  s.start(t, Math.random() * 0.5);
  s.stop(t + attaque + duree + 0.05);
  return attaque + duree;
}

// Arpège : les notes l'une après l'autre (pas en s), chacune tenue duree.
function arpege(c, sortie, t, notes, { pas = 0.06, duree = 0.35, volume = 0.07, type = 'triangle' } = {}) {
  notes.forEach((f, i) => note(c, sortie, { t: t + i * pas, f, type, duree, volume }));
  return notes.length * pas + duree;
}

// Bavardage de robot : 5 à 8 bips glissés sur une gamme, filtrés comme un petit haut-parleur.
function robot(c, sortie, t) {
  const gamme = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7];
  const hautParleur = c.createBiquadFilter();
  hautParleur.type = 'bandpass';
  hautParleur.frequency.value = 1500;
  hautParleur.Q.value = 0.7;
  hautParleur.connect(sortie);
  let x = t;
  const n = 5 + Math.floor(Math.random() * 4);
  for (let i = 0; i < n; i++) {
    const f = gamme[Math.floor(Math.random() * gamme.length)] * (Math.random() < 0.25 ? 2 : 1);
    const duree = 0.035 + Math.random() * 0.06;
    note(c, hautParleur, {
      t: x,
      f,
      f2: f * (Math.random() < 0.5 ? 0.72 : 1.45),
      type: i % 2 ? 'square' : 'triangle',
      attaque: 0.003,
      duree,
      volume: 0.11,
    });
    x += duree + 0.012 + Math.random() * 0.03;
  }
  return x - t;
}

// Fanfare de carte : plus la carte est rare, plus le son est riche et long.
function carteLegendaire(c, sortie, t, grave = 1) {
  const nappe = c.createBiquadFilter();
  nappe.type = 'lowpass';
  nappe.frequency.setValueAtTime(500, t);
  nappe.frequency.exponentialRampToValueAtTime(3200, t + 0.9);
  nappe.connect(sortie);
  [261.6, 329.6, 392, 493.9, 587.3].forEach((f) =>
    note(c, nappe, { t, f: f * grave, type: 'sawtooth', attaque: 0.28, duree: 1.5, volume: 0.022 }),
  );
  [2093, 2637, 3136, 4186].forEach((f, i) =>
    note(c, sortie, { t: t + 0.25 + i * 0.09, f: f * grave, duree: 0.5, volume: 0.03 }),
  );
  note(c, sortie, { t: t + 0.7, f: 1046.5 * grave, type: 'triangle', duree: 1.1, volume: 0.06 });
  if (grave < 1) note(c, sortie, { t, f: 65.4, attaque: 0.4, duree: 1.6, volume: 0.12 });
  return 1.9;
}

// Bip rétro de menu : onde carrée adoucie (les menus de l'écran titre sont en style console).
function blip(c, sortie, t, notes, { pas = 0.045, duree = 0.05, volume = 0.08 } = {}) {
  const doux = c.createBiquadFilter();
  doux.type = 'lowpass';
  doux.frequency.value = 3800;
  doux.connect(sortie);
  notes.forEach((f, i) => note(c, doux, { t: t + i * pas, f, type: 'square', attaque: 0.002, duree, volume }));
  return notes.length * pas + duree;
}

const SONS = {
  // Interface
  clic: (c, s, t) => {
    bruit(c, s, { t, duree: 0.012, volume: 0.06, f: 3500, q: 2 });
    return note(c, s, { t, f: 1400 * varie(), f2: 1000, type: 'triangle', duree: 0.045, volume: 0.1 });
  },
  survol: (c, s, t) => note(c, s, { t, f: 1900 * varie(0.02), duree: 0.03, volume: 0.05 }),
  menu: (c, s, t) => blip(c, s, t, [1046.5 * varie(0.01)], { duree: 0.04, volume: 0.07 }),
  'menu-valider': (c, s, t) => blip(c, s, t, [1046.5, 1318.5, 1568, 2093], { pas: 0.04, duree: 0.06, volume: 0.07 }),
  'menu-retour': (c, s, t) => blip(c, s, t, [784, 523.3], { pas: 0.05, duree: 0.06, volume: 0.06 }),
  valider: (c, s, t) => {
    note(c, s, { t, f: 660, type: 'triangle', duree: 0.07, volume: 0.1 });
    return 0.07 + note(c, s, { t: t + 0.07, f: 990, type: 'triangle', duree: 0.12, volume: 0.1 });
  },
  retour: (c, s, t) => {
    note(c, s, { t, f: 880, type: 'triangle', duree: 0.06, volume: 0.09 });
    return 0.06 + note(c, s, { t: t + 0.06, f: 587.3, type: 'triangle', duree: 0.1, volume: 0.09 });
  },
  activer: (c, s, t) => {
    note(c, s, { t, f: 880, duree: 0.05, volume: 0.1 });
    return 0.05 + note(c, s, { t: t + 0.05, f: 1318.5, duree: 0.07, volume: 0.1 });
  },
  desactiver: (c, s, t) => {
    note(c, s, { t, f: 1318.5, duree: 0.05, volume: 0.09 });
    return 0.05 + note(c, s, { t: t + 0.05, f: 880, duree: 0.07, volume: 0.09 });
  },
  allumage: (c, s, t) => {
    bruit(c, s, { t, duree: 0.25, volume: 0.08, filtre: 'lowpass', f: 200, f2: 3000 });
    return note(c, s, { t, f: 55, f2: 110, attaque: 0.05, duree: 0.4, volume: 0.16 });
  },
  extinction: (c, s, t) => {
    bruit(c, s, { t: t + 0.42, duree: 0.04, volume: 0.08, f: 4000 });
    return note(c, s, { t, f: 900, f2: 40, duree: 0.45, volume: 0.1 });
  },

  // Jeux (un cran au-dessus : on joue en musique)
  jeton: (c, s, t) => {
    [2093, 3136, 4400].forEach((f, i) => note(c, s, { t, f: f * varie(0.02), duree: 0.25 - i * 0.05, volume: 0.1 - i * 0.02 }));
    [2349, 3520].forEach((f) => note(c, s, { t: t + 0.07, f, duree: 0.16, volume: 0.06 }));
    return 0.27;
  },
  tic: (c, s, t) => {
    note(c, s, { t, f: 620 * varie(0.1), type: 'square', duree: 0.014, volume: 0.05 });
    return bruit(c, s, { t, duree: 0.012, volume: 0.24, f: 2400 * varie(0.15), q: 4 });
  },
  levier: (c, s, t) => {
    bruit(c, s, { t, duree: 0.2, volume: 0.1, filtre: 'lowpass', f: 400, f2: 1600, attaque: 0.08 });
    note(c, s, { t: t + 0.2, f: 180, f2: 90, type: 'square', duree: 0.1, volume: 0.1 });
    return 0.2 + bruit(c, s, { t: t + 0.2, duree: 0.04, volume: 0.2, f: 1200 });
  },
  rouleau: (c, s, t) => bruit(c, s, { t, duree: 0.01, volume: 0.12, f: 1800 * varie(0.2), q: 3 }),
  arret: (c, s, t) => {
    bruit(c, s, { t, duree: 0.035, volume: 0.18, f: 900 });
    return note(c, s, { t, f: 140, f2: 70, duree: 0.1, volume: 0.3 });
  },
  'carte-jeu': (c, s, t) =>
    bruit(c, s, { t, duree: 0.08, volume: 0.2, f: 3000 * varie(0.1), f2: 1200, q: 0.8 }),
  retourner: (c, s, t) => bruit(c, s, { t, duree: 0.14, volume: 0.15, f: 700, f2: 2600, q: 0.9 }),
  perdu: (c, s, t) => {
    note(c, s, { t, f: 392, type: 'triangle', duree: 0.14, volume: 0.12 });
    return 0.15 + note(c, s, { t: t + 0.15, f: 330, f2: 311, type: 'triangle', duree: 0.3, volume: 0.12 });
  },
  egalite: (c, s, t) => {
    note(c, s, { t, f: 523.3, type: 'triangle', duree: 0.1, volume: 0.11 });
    return 0.1 + note(c, s, { t: t + 0.1, f: 523.3, type: 'triangle', duree: 0.15, volume: 0.1 });
  },
  'carte-commune': (c, s, t) => arpege(c, s, t, [1046.5, 1568], { pas: 0.07, duree: 0.4, volume: 0.11 }),
  'carte-rare': (c, s, t) => arpege(c, s, t, [659.3, 830.6, 987.8, 1318.5], { pas: 0.06, duree: 0.45, volume: 0.1 }),
  'carte-epique': (c, s, t) => {
    arpege(c, s, t, [523.3, 659.3, 784, 1046.5, 1318.5], { pas: 0.055, duree: 0.5, volume: 0.1 });
    // Scintillement : une note aiguë qui tremble.
    const tremolo = c.createGain();
    const lfo = c.createOscillator();
    const profondeur = c.createGain();
    lfo.frequency.value = 11;
    profondeur.gain.value = 0.5;
    lfo.connect(profondeur).connect(tremolo.gain);
    tremolo.connect(s);
    lfo.start(t);
    lfo.stop(t + 1.1);
    note(c, tremolo, { t: t + 0.25, f: 2637, attaque: 0.1, duree: 0.8, volume: 0.05 });
    return 1.1;
  },
  'carte-legendaire': (c, s, t) => carteLegendaire(c, s, t),
  'carte-mythique': (c, s, t) => carteLegendaire(c, s, t, 0.75),

  // Musée
  porte: (c, s, t) => {
    bruit(c, s, { t, duree: 0.45, volume: 0.12, filtre: 'lowpass', f: 250, f2: 1600, q: 0.7, attaque: 0.25 });
    bruit(c, s, { t: t + 0.5, duree: 0.6, volume: 0.08, filtre: 'lowpass', f: 1600, f2: 200, q: 0.7 });
    return 0.55 + note(c, s, { t: t + 0.55, f: 90, f2: 50, duree: 0.35, volume: 0.2 });
  },
  // Quatre pas feutrés sur le parquet du couloir (on marche vers la porte).
  pas: (c, s, t) => {
    for (let i = 0; i < 4; i++) {
      const x = t + i * 0.32 * varie(0.08);
      bruit(c, s, { t: x, duree: 0.07, volume: 0.12, filtre: 'lowpass', f: 420 * varie(0.2), q: 1.2 });
      note(c, s, { t: x, f: 75 * varie(0.1), duree: 0.06, volume: 0.1 });
    }
    return 1.3;
  },
  // La caméra glisse vers un tableau (souffle qui s'éclaircit), puis en revient.
  approche: (c, s, t) => {
    bruit(c, s, { t, duree: 0.4, volume: 0.07, filtre: 'bandpass', f: 300, f2: 1400, q: 0.8, attaque: 0.15 });
    return 0.15 + note(c, s, { t: t + 0.35, f: 784, duree: 0.25, volume: 0.04 });
  },
  recul: (c, s, t) => bruit(c, s, { t, duree: 0.35, volume: 0.06, filtre: 'bandpass', f: 1400, f2: 300, q: 0.8, attaque: 0.1 }),
  'survol-3d': (c, s, t) => note(c, s, { t, f: 2349, duree: 0.05, volume: 0.025 }),
  'tablette-ouvre': (c, s, t) => {
    note(c, s, { t, f: 500, f2: 1000, duree: 0.08, volume: 0.08 });
    return 0.09 + note(c, s, { t: t + 0.09, f: 1568, duree: 0.06, volume: 0.06 });
  },
  'tablette-ferme': (c, s, t) => note(c, s, { t, f: 1000, f2: 480, duree: 0.09, volume: 0.08 }),
  oeuvre: (c, s, t) => {
    bruit(c, s, { t, duree: 0.08, volume: 0.05, filtre: 'highpass', f: 2500 });
    return note(c, s, { t, f: 523.3, duree: 0.14, volume: 0.06 });
  },
  message: (c, s, t) => {
    note(c, s, { t, f: 1318.5, type: 'square', duree: 0.025, volume: 0.025 });
    return 0.05 + note(c, s, { t: t + 0.05, f: 1760, type: 'square', duree: 0.03, volume: 0.025 });
  },

  // Fin du jeu
  // Machine à écrire : le marteau qui frappe (un claquement sec, un peu de corps), varié à chaque lettre.
  frappe: (c, s, t) => {
    bruit(c, s, { t, duree: 0.012, volume: 0.22 * varie(0.3), f: 2200 * varie(0.25), q: 2.5 });
    return note(c, s, { t, f: 160 * varie(0.15), duree: 0.03, volume: 0.1 });
  },
  'frappe-espace': (c, s, t) => {
    bruit(c, s, { t, duree: 0.02, volume: 0.12, filtre: 'lowpass', f: 900, q: 1 });
    return note(c, s, { t, f: 110, duree: 0.04, volume: 0.1 });
  },
  // Fin de ligne : le cliquet du chariot, puis la sonnette.
  sonnette: (c, s, t) => {
    for (let i = 0; i < 6; i++) bruit(c, s, { t: t + i * 0.035, duree: 0.008, volume: 0.1, f: 3000, q: 3 });
    note(c, s, { t: t + 0.25, f: 2093, duree: 1.2, volume: 0.09 });
    return 0.25 + note(c, s, { t: t + 0.25, f: 4186, duree: 0.8, volume: 0.04 });
  },
  // Ligne qui s'affiche sur le terminal de bord.
  ligne: (c, s, t) => blip(c, s, t, [1760 * varie(0.03)], { duree: 0.03, volume: 0.04 }),
  // Flash du portail : choc grave et souffle blanc.
  impact: (c, s, t) => {
    bruit(c, s, { t, duree: 0.9, volume: 0.35, filtre: 'lowpass', f: 6000, f2: 300, q: 0.5, attaque: 0.005 });
    return note(c, s, { t, f: 70, f2: 28, duree: 1.2, volume: 0.6 });
  },
  robot,
};

// Anti-mitraillage : le même son ne repart pas avant ce délai (survol au clavier, tics de la roue…).
const dernierePlay = new Map();
const ECART_MIN = { tic: 0.028, rouleau: 0.03, survol: 0.04, menu: 0.03, 'survol-3d': 0.15, message: 0.3, frappe: 0.012 };

export function jouer(nom, dans = 0) {
  const c = contexte();
  const s = bus()?.effets;
  if (!c || !s || !sonActif() || !SONS[nom]) return 0;
  const t = c.currentTime;
  // Un son programmé à l'avance (série de tics) est espacé par son appelant.
  if (!dans) {
    if (t - (dernierePlay.get(nom) ?? -1) < (ECART_MIN[nom] ?? 0.015)) return 0;
    dernierePlay.set(nom, t);
  }
  return SONS[nom](c, s, t + 0.005 + dans);
}

// Sons en fichier (le « hee-hee ») : chargés une fois, au premier usage.
const tampons = new Map();
export async function jouerEchantillon(nom, volume = 0.9) {
  const c = contexte();
  if (!c || !sonActif() || !ECHANTILLONS[nom]) return 0;
  if (!tampons.has(nom)) {
    tampons.set(
      nom,
      fetch(ECHANTILLONS[nom])
        .then((r) => r.arrayBuffer())
        .then((b) => c.decodeAudioData(b))
        .catch(() => null),
    );
  }
  const tampon = await tampons.get(nom);
  if (!tampon) return 0;
  const source = c.createBufferSource();
  source.buffer = tampon;
  const g = c.createGain();
  g.gain.value = volume;
  source.connect(g).connect(bus().effets);
  source.start();
  return tampon.duration;
}

// Clics : tout bouton, lien, onglet, élément de menu ou interrupteur fait un petit bruit.
// Interrupteurs et cases à cocher : « activer » ou « desactiver » selon ce qu'ils vont devenir.
const CLIQUABLES =
  'button, a[href], [role="menuitem"], [role="menuitemcheckbox"], [role="menuitemradio"], [role="tab"], [role="switch"], [role="option"], summary';

export function installerClics() {
  const surClic = (e) => {
    const el = e.target.closest?.(CLIQUABLES);
    if (!el || el.matches(':disabled, [aria-disabled="true"], [data-disabled]')) return;
    const choisi = el.closest('[data-son]')?.dataset.son;
    if (choisi === 'aucun') return;
    const coche = el.getAttribute('aria-checked') ?? (el.getAttribute('role') === 'switch' ? 'false' : null);
    jouer(choisi ?? (coche === 'true' ? 'desactiver' : coche === 'false' ? 'activer' : 'clic'));
  };
  document.addEventListener('click', surClic, true);
  return () => document.removeEventListener('click', surClic, true);
}
