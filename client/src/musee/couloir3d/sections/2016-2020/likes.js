// 2016–2020 : compteurs de likes qui montent tout seuls (décor et cadres).
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useJetable } from '../../moteur/outils';

// Hasard reproductible : même décor à chaque chargement.
export function hasard(graine) {
  let s = Math.max(1, Math.floor(graine)) % 2147483647;
  return () => ((s = (s * 16807) % 2147483647) / 2147483647);
}

// Graine numérique à partir d'un texte (ex. id d'une œuvre).
export function graineDe(texte) {
  let h = 7;
  for (const c of String(texte)) h = (h * 31 + c.charCodeAt(0)) % 2147483647;
  return h || 1;
}

/**
 * Texture canvas d'un compteur qui augmente toutes les 0,7 à 2,5 s.
 * `dessin(ctx, largeur, hauteur, nombre)` redessine le compteur.
 */
export function useCompteurLikes({ graine, largeur, hauteur, dessin, depart = [800, 2300] }) {
  const tirage = useMemo(() => hasard(graine), [graine]);
  const nombre = useRef(depart[0] + Math.floor(tirage() * (depart[1] - depart[0])));
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = largeur;
    c.height = hauteur;
    return c;
  }, [largeur, hauteur]);
  const tex = useJetable(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [canvas]);
  useEffect(() => {
    const dessiner = () => {
      const g = canvas.getContext('2d');
      g.clearRect(0, 0, canvas.width, canvas.height);
      dessin(g, canvas.width, canvas.height, nombre.current);
      tex.needsUpdate = true;
    };
    dessiner();
    let minuteur;
    const suivant = () => {
      minuteur = setTimeout(() => {
        nombre.current += 1 + Math.floor(tirage() * 4);
        dessiner();
        suivant();
      }, 700 + tirage() * 1800);
    };
    suivant();
    return () => clearTimeout(minuteur);
    // `dessin` est une fonction stable du module : on ne la met pas en dépendance.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tex, canvas, tirage]);
  return tex;
}
