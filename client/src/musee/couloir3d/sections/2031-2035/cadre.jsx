// 2031–2035 : le cadre. Un moniteur de salle de contrôle : caisson en métal anodisé sombre,
// liseré néon violet autour de l'image, lueur sur le mur derrière, et un voyant vert « ✓ » :
// l'œuvre aussi est « optimisée ». Au survol, le liseré et la lueur s'intensifient.
// Aucun texte de carte ici : titre et description restent dans la vue 2D du moteur.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';

const IMAGE = [1.6, 1.2];   // toile conseillée par le moteur
const BORD = 0.07;          // largeur visible du caisson autour de l'image
const PROFONDEUR = 0.06;
const MUR = -0.058;         // le moteur pose l'origine du cadre à 6 cm du mur
const LISERE = 0.012;

// Lueur sur le mur : contour flou d'un rectangle. Sert d'alphaMap (lue dans la couleur) :
// fond noir = transparent, blanc = lumière.
function dessinLueur(g, w, h) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(16px)';
  g.strokeStyle = '#fff';
  g.lineWidth = 26;
  g.strokeRect(w * 0.15, h * 0.15, w * 0.7, h * 0.7);
  g.filter = 'none';
}

export function Cadre({ texture, survol, style: s }) {
  const texLueur = useJetable(() => textureCanvas(256, 200, dessinLueur), []);
  const matCaisson = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.35, metalness: 0.7 }), [s]);
  const matLisere = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurNeonVif, toneMapped: false }), [s]);
  const matLueur = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurNeon, alphaMap: texLueur, transparent: true, opacity: 0.5,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [s, texLueur]);
  const matVoyant = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurOk, toneMapped: false, transparent: true }), [s]);
  const vif = useJetable(() => new THREE.Color(s.couleurNeonVif), [s]);
  const survolRef = useRef(survol);
  survolRef.current = survol;

  // Liseré et lueur suivent la respiration des néons du couloir ; plus forts au survol.
  // Le voyant vert clignote doucement, comme une diode d'état.
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const r = 0.5 + 0.5 * Math.sin(t * 1.05);
    const fort = survolRef.current;
    matLisere.color.copy(vif).multiplyScalar(fort ? 1.6 : 0.8 + 0.3 * r);
    matLueur.opacity = fort ? 0.95 : 0.35 + 0.2 * r;
    matVoyant.opacity = 0.55 + 0.45 * Math.sin(t * 2.2);
  });

  const [lw, lh] = [IMAGE[0] + BORD * 2, IMAGE[1] + BORD * 2];
  const zFace = MUR + PROFONDEUR + 0.02;

  return (
    <group>
      {/* Lueur violette sur le mur, autour du cadre. */}
      <mesh position={[0, 0, MUR + 0.003]} material={matLueur} raycast={() => null}>
        <planeGeometry args={[lw * 1.45, lh * 1.6]} />
      </mesh>
      {/* Caisson. */}
      <mesh position-z={zFace - PROFONDEUR / 2} material={matCaisson}>
        <boxGeometry args={[lw, lh, PROFONDEUR]} />
      </mesh>
      {/* Liseré néon : quatre filets autour de l'image. */}
      {[
        [0, (IMAGE[1] + LISERE) / 2, IMAGE[0] + LISERE * 2, LISERE],
        [0, -(IMAGE[1] + LISERE) / 2, IMAGE[0] + LISERE * 2, LISERE],
        [-(IMAGE[0] + LISERE) / 2, 0, LISERE, IMAGE[1]],
        [(IMAGE[0] + LISERE) / 2, 0, LISERE, IMAGE[1]],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, zFace + 0.001]} material={matLisere}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ))}
      {/* L'œuvre, lumineuse comme un écran dans la pénombre. */}
      <mesh position-z={zFace + 0.002}>
        <planeGeometry args={IMAGE} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.45} roughness={0.6} />
      </mesh>
      {/* Voyant d'état, en bas à droite du caisson. */}
      <mesh position={[lw / 2 - BORD / 2, -lh / 2 + BORD / 2, zFace + 0.001]} material={matVoyant}>
        <circleGeometry args={[0.014, 16]} />
      </mesh>
    </group>
  );
}
