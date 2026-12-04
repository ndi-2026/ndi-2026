// Le son du musée : un seul AudioContext, trois bus (musique, ambiance, effets) sous un bus général.
// Les navigateurs interdisent le son avant un geste du visiteur : le contexte naît au premier clic ou à la première
// touche, puis tout suit les réglages du store (sonActif, volumeMusique, volumeEffets).
//
//   const c = contexte();      // null tant que le visiteur n'a rien touché
//   bus().effets               // où brancher un effet
//   surDeverrouillage(fn)      // fn() dès que le son peut jouer
import { getEtat, onChangement } from '../store.js';

let ctx = null;
let busses = null;
const quandPret = new Set();

// Courbe perceptive : un curseur à 50 % s'entend comme « moitié moins fort », pas comme presque rien.
const gainDe = (v) => v * v;
// Équilibre entre les bus, à curseurs égaux : les effets (courts) doivent passer au-dessus de la musique.
const NIVEAU = { musique: 0.85, ambiance: 0.85, effets: 2.6 };

// Baisse momentanée de la musique (cartel ouvert, « hee-hee »…) : le plus fort l'emporte.
const attenuations = new Map();

export const contexte = () => (ctx?.state === 'running' ? ctx : null);
export const bus = () => busses;
export const sonActif = () => getEtat().sonActif;

export function surDeverrouillage(f) {
  quandPret.add(f);
  return () => quandPret.delete(f);
}

function creer() {
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC({ latencyHint: 'interactive' });
  // Filet de sécurité : plusieurs effets en même temps ne saturent jamais.
  const limiteur = ctx.createDynamicsCompressor();
  limiteur.threshold.value = -10;
  limiteur.knee.value = 6;
  limiteur.ratio.value = 8;
  limiteur.attack.value = 0.003;
  limiteur.release.value = 0.2;
  limiteur.connect(ctx.destination);
  const gain = (vers) => {
    const n = ctx.createGain();
    n.gain.value = 0;
    n.connect(vers);
    return n;
  };
  const general = gain(limiteur);
  busses = { general, musique: gain(general), ambiance: gain(general), effets: gain(general) };
  ctx.addEventListener('statechange', () => {
    if (ctx.state === 'running') {
      appliquerReglages(true);
      quandPret.forEach((f) => f());
    }
  });
}

function deverrouiller() {
  if (!ctx) creer();
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {});
}

// Volumes des bus, en fondu court (pas de saut quand on bouge un curseur). immediat : au déverrouillage.
export function appliquerReglages(immediat = false) {
  if (!busses || !ctx) return;
  const { sonActif: actif, volumeMusique, volumeEffets } = getEtat();
  const baisse = Math.min(1, ...attenuations.values());
  const regler = (noeud, valeur, duree = 0.25) => {
    const p = noeud.gain;
    const t = ctx.currentTime;
    p.cancelScheduledValues(t);
    if (immediat) p.setValueAtTime(valeur, t);
    else p.setTargetAtTime(valeur, t, duree / 3);
  };
  regler(busses.general, actif ? 1 : 0);
  regler(busses.musique, gainDe(volumeMusique) * NIVEAU.musique * baisse, 0.6);
  regler(busses.ambiance, gainDe(volumeMusique) * NIVEAU.ambiance * baisse, 0.6);
  regler(busses.effets, gainDe(volumeEffets) * NIVEAU.effets);
}

// Baisse la musique (facteur entre 0 et 1) jusqu'à l'appel de la fonction renvoyée, ou pendant dureeMs.
export function attenuer(facteur, dureeMs) {
  const cle = Symbol('attenuation');
  attenuations.set(cle, facteur);
  appliquerReglages();
  const lever = () => {
    if (attenuations.delete(cle)) appliquerReglages();
  };
  if (dureeMs) setTimeout(lever, dureeMs);
  return lever;
}

// À appeler une fois (App) : premiers gestes du visiteur, réglages suivis, onglet caché.
export function installerMoteur() {
  const gestes = ['pointerdown', 'keydown', 'touchend'];
  gestes.forEach((g) => window.addEventListener(g, deverrouiller, { capture: true, passive: true }));
  let precedent = getEtat();
  const off = onChangement(() => {
    const e = getEtat();
    if (
      e.sonActif !== precedent.sonActif ||
      e.volumeMusique !== precedent.volumeMusique ||
      e.volumeEffets !== precedent.volumeEffets
    )
      appliquerReglages();
    precedent = e;
  });
  return () => {
    gestes.forEach((g) => window.removeEventListener(g, deverrouiller, { capture: true }));
    off();
  };
}
