// 2036–2040 : le cadre. Le moniteur de 2031, abandonné : caisson terni et poussiéreux, liseré néon mort.
// L'image, elle, est toujours allumée : l'œuvre fait partie de ce qui fonctionne encore.
// Au survol, un liseré prune (la couleur de l'IA) s'allume, avec une lueur sur le mur,
// et le voyant d'état, prune lui aussi, clignote.
// Aucun texte de carte ici : titre et description restent dans la vue 2D du moteur.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';

const IMAGE = [1.6, 1.2];   // toile conseillée par le moteur
const BORD = 0.07;
const PROFONDEUR = 0.06;
const MUR = -0.058;         // le moteur pose l'origine du cadre à 6 cm du mur
const LISERE = 0.012;

// Caisson terni : métal sombre, poussière déposée sur le haut, coulures.
function dessinCaisson(g, w, h) {
  g.fillStyle = '#3a3240';
  g.fillRect(0, 0, w, h);
  const d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, 'rgba(184,169,184,0.35)');
  d.addColorStop(0.25, 'rgba(184,169,184,0.05)');
  d.addColorStop(1, 'rgba(0,0,0,0.15)');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
  for (let i = 0; i < 600; i++) {
    g.fillStyle = 'rgba(184,169,184,0.12)';
    g.fillRect(Math.random() * w, Math.random() * h * 0.5, 2, 2);
  }
}

// Lueur sur le mur (alphaMap lue dans la couleur : noir = transparent).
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
  const texCaisson = useJetable(() => textureCanvas(128, 128, dessinCaisson), []);
  const texLueur = useJetable(() => textureCanvas(256, 200, dessinLueur), []);
  const matCaisson = useJetable(() => new THREE.MeshStandardMaterial({ map: texCaisson, roughness: 0.75, metalness: 0.35 }), [texCaisson]);
  const matLisereMort = useJetable(() => new THREE.MeshStandardMaterial({ color: '#3b3346', roughness: 0.5 }), []);
  const matLisereIA = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurIAVif, toneMapped: false }), [s]);
  const matLueur = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurIA, alphaMap: texLueur, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [s, texLueur]);
  const matVoyant = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurIAVif, toneMapped: false, transparent: true }), [s]);
  const survolRef = useRef(survol);
  survolRef.current = survol;

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    // la lueur monte et descend en douceur au survol
    const cible = survolRef.current ? 0.9 : 0;
    matLueur.opacity += (cible - matLueur.opacity) * Math.min(1, dt * 6);
    // voyant prune : clignote lentement, plus vite au survol
    matVoyant.opacity = 0.45 + 0.55 * Math.max(0, Math.sin(t * (survolRef.current ? 6 : 1.6)));
  });

  const [lw, lh] = [IMAGE[0] + BORD * 2, IMAGE[1] + BORD * 2];
  const zFace = MUR + PROFONDEUR + 0.02;
  const matLisere = survol ? matLisereIA : matLisereMort;

  return (
    <group>
      <mesh position={[0, 0, MUR + 0.003]} material={matLueur} raycast={() => null}>
        <planeGeometry args={[lw * 1.45, lh * 1.6]} />
      </mesh>
      <mesh position-z={zFace - PROFONDEUR / 2} material={matCaisson}>
        <boxGeometry args={[lw, lh, PROFONDEUR]} />
      </mesh>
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
      {/* L'œuvre : toujours allumée, comme tout ce qui sert encore l'IA. */}
      <mesh position-z={zFace + 0.002}>
        <planeGeometry args={IMAGE} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.4} roughness={0.6} />
      </mesh>
      <mesh position={[lw / 2 - BORD / 2, -lh / 2 + BORD / 2, zFace + 0.001]} material={matVoyant}>
        <circleGeometry args={[0.016, 16]} />
      </mesh>
    </group>
  );
}
