// 2031–2035 : petits outils canvas (copiés de 2021-2025 pour garder les scènes indépendantes).
import { useMemo } from 'react';
import * as THREE from 'three';
import { useJetable } from '../../moteur/outils';

export const POLICE = 'system-ui, -apple-system, "Segoe UI", sans-serif';

// Texture canvas qu'on redessine pendant l'animation.
export function useCanvasAnime(largeur, hauteur) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = largeur;
    c.height = hauteur;
    return c;
  }, [largeur, hauteur]);
  const texture = useJetable(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  return [canvas, texture];
}
