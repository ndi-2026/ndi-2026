// Outils partagés, utilisables par toutes les sections.
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';

/** Texture dessinée dans un <canvas>. `dessin(ctx, largeur, hauteur)` fait le rendu. */
export function textureCanvas(largeur, hauteur, dessin, { pixel = false, repetition } = {}) {
  const c = document.createElement('canvas');
  c.width = largeur;
  c.height = hauteur;
  dessin(c.getContext('2d'), largeur, hauteur);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (pixel) pixeliser(t);
  if (repetition) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(...repetition);
  }
  return t;
}

/** Texture « basse résolution » : pas de lissage, pas de mipmaps (look PS1). */
export function pixeliser(texture) {
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  return texture;
}

/** Panneau de texte (enseigne, cartel…). */
export function texteTexture(texte, {
  largeur = 512, hauteur = 96, couleur = '#d8b26a', fond = '#15110c', bordure = true,
  police = '600 40px system-ui, sans-serif',
} = {}) {
  return textureCanvas(largeur, hauteur, (g, w, h) => {
    if (fond) { g.fillStyle = fond; g.fillRect(0, 0, w, h); }
    if (bordure) { g.strokeStyle = couleur; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12); }
    g.fillStyle = couleur;
    g.font = police;
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.fillText(texte, w / 2, h / 2 + 2);
  });
}

/**
 * Effet PS1 : « tremblement » des sommets, qui se calent sur une grille à l'écran.
 * `grille` : plus c'est petit, plus ça tremble (60 = très fort, 200 = léger).
 * Marche avec tous les matériaux standards de Three.js (Basic, Lambert, Standard…).
 */
export function appliquerPS1(materiau, { grille = 120 } = {}) {
  materiau.onBeforeCompile = (shader) => {
    shader.uniforms.uGrille = { value: grille };
    shader.vertexShader = 'uniform float uGrille;\n' + shader.vertexShader.replace(
      '#include <project_vertex>',
      `#include <project_vertex>
       vec4 ps1 = gl_Position;
       ps1.xyz /= ps1.w;
       ps1.xy = floor(ps1.xy * uGrille) / uGrille;
       ps1.xyz *= ps1.w;
       gl_Position = ps1;`,
    );
  };
  materiau.customProgramCacheKey = () => 'ps1-' + grille;
  return materiau;
}

/** Libère un objet Three.js (texture, matériau, géométrie) quand le composant disparaît. */
export function useJetable(fabrique, deps = []) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const objet = useMemo(fabrique, deps);
  useEffect(() => () => objet?.dispose?.(), [objet]);
  return objet;
}

/* ------------------------------------------------------------------ images des œuvres */

const cacheProvisoire = new Map();

/** Image de remplacement tant qu'une œuvre n'a pas encore son image (canvas réutilisé). */
export function imageProvisoire(oeuvre) {
  if (cacheProvisoire.has(oeuvre.id)) return cacheProvisoire.get(oeuvre.id);
  const c = document.createElement('canvas');
  c.width = 640;
  c.height = 480;
  const g = c.getContext('2d');
  let teinte = 0;
  for (const ch of `${oeuvre.id}${oeuvre.titre}`) teinte = (teinte * 31 + ch.charCodeAt(0)) % 360;
  const fond = g.createLinearGradient(0, 0, 640, 480);
  fond.addColorStop(0, `hsl(${teinte} 45% 38%)`);
  fond.addColorStop(1, `hsl(${(teinte + 60) % 360} 50% 16%)`);
  g.fillStyle = fond;
  g.fillRect(0, 0, 640, 480);
  g.strokeStyle = 'rgba(255,255,255,.12)';
  g.lineWidth = 2;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.arc(320, 240, 30 + i * 30, 0, Math.PI * 2); g.stroke(); }
  g.fillStyle = '#fff';
  g.textAlign = 'center';
  let taille = 44;
  do { g.font = `bold ${taille}px system-ui, sans-serif`; taille -= 2; } while (g.measureText(oeuvre.titre).width > 580);
  g.fillText(oeuvre.titre, 320, 235);
  g.globalAlpha = 0.7;
  g.font = '28px system-ui, sans-serif';
  g.fillText(String(oeuvre.annee), 320, 285);
  cacheProvisoire.set(oeuvre.id, c);
  return c;
}

/** URL affichable dans la vue 2D (vraie image ou image de remplacement). */
export function urlImage(oeuvre) {
  return oeuvre.image ?? imageProvisoire(oeuvre).toDataURL();
}

/** Les toiles font 1,6 × 1,2 m (4:3) : une image d'un autre format est recadrée au centre, sans être déformée. */
function recadrer43(t, l, h) {
  const r = l / h / (4 / 3);
  if (r > 1) { t.repeat.set(1 / r, 1); t.offset.set((1 - 1 / r) / 2, 0); }
  else { t.repeat.set(1, r); t.offset.set(0, (1 - r) / 2); }
}

/** Texture de l'œuvre pour le cadre 3D. Chaque cadre a sa propre texture : une section peut la modifier. */
export function useTextureOeuvre(oeuvre) {
  return useJetable(() => {
    const t = new THREE.Texture(imageProvisoire(oeuvre));
    t.needsUpdate = true;
    if (oeuvre.image) {
      // L'image de remplacement reste affichée tant que la vraie n'est pas chargée, ou si elle est introuvable.
      new THREE.ImageLoader().load(
        oeuvre.image,
        (img) => {
          // La texture a déjà été envoyée au GPU avec l'image provisoire (640 × 480) : à une autre taille,
          // three.js ne peut pas la remplacer sur place (stockage immuable) et l'image provisoire restait
          // affichée. On libère la version GPU pour qu'elle soit recréée à la bonne taille.
          t.dispose();
          t.image = img;
          recadrer43(t, img.width, img.height);
          t.needsUpdate = true;
        },
        undefined,
        () => console.warn(`[cartes] image introuvable pour « ${oeuvre.titre} » : ${oeuvre.image}`),
      );
    }
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [oeuvre]);
}
