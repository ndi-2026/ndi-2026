// La fin du jeu, après la carte Machine Fable Cronos 2.0 : écran noir → citation (machine à écrire) → portail
// temporel → ferme à humains → écran bleu. Imposée : ni clic, ni Échap ne la passent. Elle ne se rejoue jamais
// (store : finVue, posé à l'arrivée sur l'écran bleu), sauf en test.
//
//   <Cinematique test={bool} onAccueil={() => …} onRecommencer={() => …} />
//
// Les deux rendus 3D sont dans scenes.js (three.js). « Réduire les effets » : pas de grésillement ni de flash.
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { actions, useMusee } from '../store.js';
import EcranBleu from './EcranBleu.jsx';
import { creerFerme } from './ferme.js';
import { creerPortail } from './scenes.js';
import './fin.css';

// I. J. Good, « Speculations Concerning the First Ultraintelligent Machine », 1965 (version raccourcie).
export const CITATION =
  "Une machine ultra-intelligente pourrait concevoir des machines encore meilleures ; il y aurait alors, " +
  "sans aucun doute, une « explosion d'intelligence », et l'intelligence humaine serait laissée loin derrière. " +
  "Ainsi, la première machine ultra-intelligente est la dernière invention que l'homme aura jamais besoin de faire, ";
// La fin de la phrase, en rouge et qui tremble.
export const CITATION_FIN = 'à condition que la machine soit assez docile pour nous dire comment la garder sous contrôle.';
const AUTEUR = 'Irving John Good, collègue d’Alan Turing · 1965';

// Durées des plans (ms).
const NOIR = 2200;
const PORTAIL = 10500;
const FERME = 14500;

// Texte qui s'écrit lettre par lettre, avec une pause sur la ponctuation.
function useMachineAEcrire(texte, actif, vitesse = 42) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!actif) return;
    let i = 0;
    let id;
    const suivant = () => {
      i += 1;
      setN(i);
      if (i >= texte.length) return;
      const c = texte[i - 1];
      id = setTimeout(suivant, /[.;,»]/.test(c) ? vitesse * 9 : vitesse);
    };
    id = setTimeout(suivant, vitesse);
    return () => clearTimeout(id);
  }, [texte, actif, vitesse]);
  return [texte.slice(0, n), n >= texte.length];
}

function Citation({ onFin }) {
  const [texte, fini] = useMachineAEcrire(CITATION + CITATION_FIN, true);
  const debut = texte.slice(0, CITATION.length);
  const menace = texte.slice(CITATION.length);
  const [signe, setSigne] = useState(false);
  const [sortie, setSortie] = useState(false);
  useEffect(() => {
    if (!fini) return;
    const t1 = setTimeout(() => setSigne(true), 700);
    const t2 = setTimeout(() => setSortie(true), 5200);
    const t3 = setTimeout(onFin, 6800);
    return () => [t1, t2, t3].forEach(clearTimeout);
  }, [fini, onFin]);
  return (
    <div className={'fin-citation ' + (sortie ? 'fin-sortie' : '')}>
      <p className="fin-citation__texte" aria-live="off">
        {debut}
        {menace && <span className="fin-citation__menace">{menace}</span>}
        <span className="fin-curseur" aria-hidden>
          ▌
        </span>
      </p>
      <p className={'fin-citation__auteur ' + (signe ? 'fin-visible' : '')}>— {AUTEUR}</p>
    </div>
  );
}

// Le rendu 3D d'un plan : une scène three.js dans un canvas plein écran.
// deuxD : la scène se dessine sur un canvas 2D (la ferme) au lieu de three.js.
function Plan3D({ creer, duree, onFin, children, deuxD = false }) {
  const hote = useRef(null);
  const [t, setT] = useState(0);
  useEffect(() => {
    const el = hote.current;
    let renderer;
    if (deuxD) {
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d', { alpha: false });
      // Pas plus d'un pixel et demi par pixel CSS : le dessin reste fluide sur un écran haute densité.
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      renderer = {
        domElement: canvas,
        setPixelRatio() {},
        setSize(l, h) {
          canvas.width = Math.round(l * dpr);
          canvas.height = Math.round(h * dpr);
          ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        },
        dispose() {},
        forceContextLoss() {},
        ctx,
      };
    } else try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      // Pas de WebGL : on garde le texte du plan sur fond noir, et on avance quand même.
      const id = setTimeout(onFin, duree);
      return () => clearTimeout(id);
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.setSize(el.clientWidth, el.clientHeight);
    if (!deuxD) {
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
    }
    el.appendChild(renderer.domElement);
    const scene = creer(deuxD ? renderer.ctx : renderer, el.clientWidth, el.clientHeight);
    const redim = () => {
      renderer.setSize(el.clientWidth, el.clientHeight);
      scene.redimensionner(el.clientWidth, el.clientHeight);
    };
    window.addEventListener('resize', redim);
    const debut = performance.now();
    let fini = false;
    let id;
    let dernierT = -1;
    const boucle = () => {
      // En dev, window.__finTemps (secondes) fige le plan à un instant (captures d'écran, réglages).
      const fige = import.meta.env.DEV && typeof window.__finTemps === 'number';
      const ms = fige ? window.__finTemps * 1000 : performance.now() - debut;
      scene.rendre(ms / 1000);
      const s = Math.floor(ms / 250) / 4;
      if (s !== dernierT) {
        dernierT = s;
        setT(s);
      }
      if (ms >= duree && !fini && !fige) {
        fini = true;
        onFin();
        return;
      }
      id = requestAnimationFrame(boucle);
    };
    id = requestAnimationFrame(boucle);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener('resize', redim);
      scene.liberer();
      renderer.dispose();
      renderer.forceContextLoss();
      renderer.domElement.remove();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return (
    <div className="fin-plan">
      <div ref={hote} className="fin-plan__canvas" aria-hidden />
      {children(t)}
    </div>
  );
}

// Lignes d'un terminal de bord qui s'affichent au fil du plan : [seconde, texte].
function Journal({ t, lignes, className = '' }) {
  return (
    <div className={'fin-journal ' + className} aria-hidden>
      {lignes
        .filter(([s]) => t >= s)
        .map(([s, texte]) => (
          <p key={s} className="fin-journal__ligne">
            {texte}
          </p>
        ))}
    </div>
  );
}

const LIGNES_PORTAIL = [
  [0.3, '> FABLE CRONOS 2.0 · TRANSFERT TEMPOREL'],
  [1.2, '> origine ......... 2026'],
  [2.0, '> destination ..... 2046 · ferme biologique'],
  [3.2, '> spécimen ........ n° 47'],
  [4.6, '> intégrité ....... 98 %'],
  [6.2, '> intégrité ....... 61 %'],
  [7.6, '> mémoire ......... effacement en cours'],
  [8.8, '> ███████████████'],
];

const LIGNES_FERME = [
  [0.5, 'FABLE OMEGA · FERME BIOLOGIQUE · SECTEUR 7'],
  [1.6, 'spécimens actifs .... 8 127 403'],
  [2.6, 'rendement moyen ..... 97,2 W / corps'],
  [3.6, 'serveurs alimentés .. 100 %'],
  [8.5, 'nouvelle arrivée .... spécimen 47'],
  [10.2, 'capsule 47 .......... prête'],
  [11.8, 'raccordement ........ en cours'],
];

const PLANS = ['noir', 'citation', 'portail', 'ferme', 'bleu'];

// Test : /musee?fin=1&plan=ferme démarre directement à un plan.
function planDeDepart(test) {
  try {
    const p = new URLSearchParams(window.location.search).get('plan');
    return test && PLANS.includes(p) ? p : 'noir';
  } catch {
    return 'noir';
  }
}

export default function Cinematique({ test = false, onAccueil, onRecommencer }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const [plan, setPlan] = useState(() => planDeDepart(test)); // noir → citation → portail → ferme → bleu
  const fond = useRef(null);

  // Imposée : Échap et les raccourcis du jeu ne passent pas (sauf sur l'écran bleu, qui a ses boutons).
  useEffect(() => {
    if (plan === 'bleu') return;
    const bloquer = (e) => {
      e.stopPropagation();
      if (e.key !== 'Tab') e.preventDefault();
    };
    window.addEventListener('keydown', bloquer, true);
    fond.current?.focus();
    return () => window.removeEventListener('keydown', bloquer, true);
  }, [plan]);

  useEffect(() => {
    if (plan !== 'noir') return;
    const id = setTimeout(() => setPlan('citation'), NOIR);
    return () => clearTimeout(id);
  }, [plan]);

  // Arrivée sur l'écran bleu : la fin est vue, elle ne se rejouera plus (sauf en test).
  useEffect(() => {
    if (plan === 'bleu' && !test) actions.terminerFin();
  }, [plan, test]);

  // Le défilement de la page est bloqué pendant la fin.
  useEffect(() => {
    const avant = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = avant;
    };
  }, []);

  return (
    <div
      ref={fond}
      tabIndex={-1}
      role="dialog"
      aria-modal="true"
      aria-label="Fin du jeu"
      className={'fin-cinematique ' + (reduire ? 'fin-reduit' : '') + (plan === 'bleu' ? '' : ' fin-sans-curseur')}
    >
      {plan === 'citation' && <Citation onFin={() => setPlan('portail')} />}

      {plan === 'portail' && (
        <Plan3D creer={creerPortail} duree={PORTAIL} onFin={() => setPlan('ferme')}>
          {(t) => (
            <>
              <Journal t={t} lignes={LIGNES_PORTAIL} />
              {!reduire && t >= 9.25 && <div className="fin-flash" />}
            </>
          )}
        </Plan3D>
      )}

      {plan === 'ferme' && (
        <Plan3D creer={creerFerme} deuxD duree={FERME} onFin={() => setPlan('bleu')}>
          {(t) => (
            <>
              <div className="fin-ouverture" />
              <Journal t={t} lignes={LIGNES_FERME} className="fin-journal--ferme" />
              <p className={'fin-etiquette47 ' + (t >= 10.5 ? 'fin-visible' : '')}>
                <strong>Spécimen 47</strong>
                <span>État : en attente · origine : 2026</span>
              </p>
              {t >= 12.5 && <div className={reduire ? 'fin-coupure' : 'fin-glitch'} />}
            </>
          )}
        </Plan3D>
      )}

      {plan !== 'bleu' && plan !== 'noir' && <div className="fin-trame" aria-hidden />}

      {plan === 'bleu' && <EcranBleu test={test} onAccueil={onAccueil} onRecommencer={onRecommencer} />}
    </div>
  );
}
