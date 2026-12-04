// 2006–2010 : style PS1. EXEMPLE COMPLET : montre comment remplacer des morceaux du moteur.
// - résolution de rendu basse (gros pixels)
// - textures 32 px sans lissage
// - sommets qui « tremblent » (appliquerPS1)
// - éclairage par sommet (Lambert) et brouillard
import { useMemo } from 'react';
import * as THREE from 'three';
import { Cadre as CadreDefaut } from '../../moteur/defauts';
import { appliquerPS1, pixeliser, textureCanvas, useJetable } from '../../moteur/outils';

const style = {
  resolution: 0.3,
  longueur: 16,          // un peu plus long que le défaut (14 m) : jusqu'à 6 cartes sans serrer
  couleurFond: '#1b1230',
  couleurCadre: '#5b3b1c',
  lumiere: 0.9,
};

const GRILLE = 90; // intensité du tremblement

function briques(g, w, h) {
  g.fillStyle = '#7d6a9c'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#5e4f7a';
  for (let y = 0; y < h; y += 8) {
    g.fillRect(0, y + 7, w, 1);
    for (let x = (y / 8) % 2 ? 4 : 0; x < w; x += 16) g.fillRect(x, y, 1, 8);
  }
}

function damier(g, w, h) {
  for (let y = 0; y < h; y += 8) for (let x = 0; x < w; x += 8) {
    g.fillStyle = (x + y) % 16 ? '#3c6e71' : '#284b4d';
    g.fillRect(x, y, 8, 8);
  }
}

function usePS1(fabrique, deps) {
  return useJetable(() => appliquerPS1(fabrique(), { grille: GRILLE }), deps);
}

function Murs({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const tex = useJetable(() => textureCanvas(32, 32, briques, { pixel: true, repetition: [L / 2, H / 2] }), [L, H]);
  const texFond = useJetable(() => textureCanvas(32, 32, briques, { pixel: true, repetition: [W / 2, H / 2] }), [W, H]);
  const mat = usePS1(() => new THREE.MeshLambertMaterial({ map: tex }), [tex]);
  const matFond = usePS1(() => new THREE.MeshLambertMaterial({ map: texFond }), [texFond]);
  // Beaucoup de segments : le tremblement des sommets se voit davantage.
  return (
    <group>
      <mesh position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2} material={mat}>
        <planeGeometry args={[L, H, Math.round(L), 4]} />
      </mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2} material={mat}>
        <planeGeometry args={[L, H, Math.round(L), 4]} />
      </mesh>
      <mesh position={[0, H / 2, -L / 2]} material={matFond}>
        <planeGeometry args={[W, H, 6, 4]} />
      </mesh>
    </group>
  );
}

function Sol({ dims }) {
  const tex = useJetable(() => textureCanvas(32, 32, damier, { pixel: true, repetition: [dims.largeur / 2, dims.longueur / 2] }), [dims.longueur]);
  const mat = usePS1(() => new THREE.MeshLambertMaterial({ map: tex }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur, 6, Math.round(dims.longueur)]} />
    </mesh>
  );
}

function Plafond({ dims }) {
  const mat = usePS1(() => new THREE.MeshLambertMaterial({ color: '#2a2140' }), []);
  return (
    <mesh position-y={dims.hauteur} rotation-x={Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur, 6, Math.round(dims.longueur)]} />
    </mesh>
  );
}

// On réutilise le cadre par défaut, mais avec la texture de l'œuvre pixelisée.
function Cadre(props) {
  useMemo(() => pixeliser(props.texture), [props.texture]);
  return <CadreDefaut {...props} />;
}

// Plantes « low poly » : 20 faces, ombrage plat.
function Plante({ position }) {
  return (
    <group position={position}>
      <mesh position-y={0.25}>
        <cylinderGeometry args={[0.25, 0.2, 0.5, 6]} />
        <meshLambertMaterial color="#8a4b2a" flatShading />
      </mesh>
      <mesh position-y={0.95}>
        <icosahedronGeometry args={[0.45, 0]} />
        <meshLambertMaterial color="#3f8f3a" flatShading />
      </mesh>
    </group>
  );
}

function Decor({ dims, style: s }) {
  const z = -dims.longueur / 2 + 0.8;
  return (
    <>
      <fog attach="fog" args={[s.couleurFond, 6, dims.longueur + 4]} />
      <Plante position={[-dims.largeur / 2 + 0.6, 0, z]} />
      <Plante position={[dims.largeur / 2 - 0.6, 0, z]} />
    </>
  );
}

export default { style, Murs, Sol, Plafond, Cadre, Decor };
