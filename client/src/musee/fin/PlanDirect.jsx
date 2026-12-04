// Rendu en direct d'un plan (three.js pour le portail, canvas 2D pour la ferme). Le jeu ne s'en sert plus : il lit
// les vidéos pré-calculées (public/musee/fin/). Ce rendu sert à les fabriquer : scripts/rendre-cinematique.mjs
// ouvre /musee?fin=1&plan=…&direct=1 et capture chaque image (window.__finTemps fige le temps).
import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { creerFerme } from './ferme.js';
import { creerPortail } from './scenes.js';

const SCENES = { portail: { creer: creerPortail }, ferme: { creer: creerFerme, deuxD: true } };

// Le rendu 3D d'un plan : une scène three.js dans un canvas plein écran.
// deuxD : la scène se dessine sur un canvas 2D (la ferme) au lieu de three.js.
export default function PlanDirect({ scene: nom, duree, onFin, children }) {
  const { creer, deuxD = false } = SCENES[nom];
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

