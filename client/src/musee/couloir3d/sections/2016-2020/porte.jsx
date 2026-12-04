// Porte de 2016–2020 : une porte laquée menthe, façon mur à selfie, dans l'arche corail du fond.
// Moulures blanches, chambranle blanc laqué, poignée ronde dorée. Au-dessus, un petit néon cursif
// « next post → » à la place de l'enseigne. Au survol, le néon s'intensifie et la porte s'entrouvre
// sur une lueur rose.
// Posée au sol, face à +z (contrat du moteur) ; le moteur gère le clic.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { useNeon } from './decor';

const L = 1.5;          // largeur du battant (m)
const H = 2.5;          // hauteur du battant
const EP = 0.06;        // épaisseur
const CHAMBRANLE = 0.1;
const OUVERTURE = 0.42; // angle d'entrebâillement au survol (rad)
// Menthe plus soutenue que celle des confettis : sous la brume et les lumières roses, elle tournait au gris.
const MENTHE = '#6fd6b4';

// Laque menthe, deux panneaux moulurés soulignés de blanc, léger reflet vertical.
function dessinBattant(couleur) {
  return (g, w, h) => {
    g.fillStyle = couleur;
    g.fillRect(0, 0, w, h);
    // Reflet de laque : une bande claire diffuse.
    const reflet = g.createLinearGradient(0, 0, w, 0);
    reflet.addColorStop(0, 'rgba(255,255,255,0)');
    reflet.addColorStop(0.32, 'rgba(255,255,255,0.16)');
    reflet.addColorStop(0.45, 'rgba(255,255,255,0)');
    g.fillStyle = reflet;
    g.fillRect(0, 0, w, h);
    // Moulures : deux panneaux (haut plus grand), filet blanc et ombre douce à l'intérieur.
    const m = w * 0.14;
    const panneaux = [[m, h * 0.07, w - 2 * m, h * 0.5], [m, h * 0.63, w - 2 * m, h * 0.3]];
    for (const [x, y, pw, ph] of panneaux) {
      g.strokeStyle = 'rgba(0, 0, 0, 0.12)';
      g.lineWidth = 10;
      g.strokeRect(x + 4, y + 4, pw, ph);
      g.strokeStyle = '#ffffff';
      g.lineWidth = 7;
      g.strokeRect(x, y, pw, ph);
    }
  };
}

export function Porte({ survol, style: s }) {
  const battant = useRef();
  const lueur = useRef();
  const k = useRef(0); // 0 fermée → 1 entrouverte, lissé
  const tex = useJetable(() => textureCanvas(240, 400, dessinBattant(MENTHE)), []);
  const neon = useNeon('next post →', s.couleurNeon);
  const laque = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.22, metalness: 0 }), [tex]);
  const blanc = useJetable(() => new THREE.MeshStandardMaterial({ color: '#fbf6f4', roughness: 0.25 }), []);
  const or = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurOr, metalness: 0.85, roughness: 0.3 }), [s.couleurOr]);

  useFrame((_, dt) => {
    k.current += ((survol ? 1 : 0) - k.current) * Math.min(1, dt * 6);
    battant.current.rotation.y = -OUVERTURE * k.current;
    lueur.current.opacity = k.current * 0.9;
    neon.opacity = 0.75 + 0.25 * k.current;
  });

  return (
    <group>
      {/* Lueur rose derrière la porte, visible quand elle s'entrouvre. */}
      <mesh position={[0, H / 2, -0.01]}>
        <planeGeometry args={[L, H]} />
        <meshBasicMaterial ref={lueur} color="#ffd1e6" transparent opacity={0} toneMapped={false} />
      </mesh>
      {/* Battant : pivote autour de ses gonds, à gauche. */}
      <group ref={battant} position={[-L / 2, 0, EP / 2]}>
        <mesh position={[L / 2, H / 2, 0]}>
          <boxGeometry args={[L, H, EP]} />
          <meshStandardMaterial attach="material-0" color={MENTHE} roughness={0.3} />
          <meshStandardMaterial attach="material-1" color={MENTHE} roughness={0.3} />
          <meshStandardMaterial attach="material-2" color={MENTHE} roughness={0.3} />
          <meshStandardMaterial attach="material-3" color={MENTHE} roughness={0.3} />
          <primitive object={laque} attach="material-4" />
          <meshStandardMaterial attach="material-5" color={MENTHE} roughness={0.3} />
        </mesh>
        {/* Poignée ronde dorée, sur sa rosace. */}
        <mesh position={[L - 0.14, 1.05, EP / 2 + 0.01]} rotation-x={Math.PI / 2} material={or}>
          <cylinderGeometry args={[0.035, 0.035, 0.012, 24]} />
        </mesh>
        <mesh position={[L - 0.14, 1.05, EP / 2 + 0.05]} material={or}>
          <sphereGeometry args={[0.045, 24, 16]} />
        </mesh>
      </group>
      {/* Chambranle blanc laqué. */}
      <mesh position={[-L / 2 - CHAMBRANLE / 2, H / 2, 0.03]} material={blanc}>
        <boxGeometry args={[CHAMBRANLE, H + CHAMBRANLE, 0.1]} />
      </mesh>
      <mesh position={[L / 2 + CHAMBRANLE / 2, H / 2, 0.03]} material={blanc}>
        <boxGeometry args={[CHAMBRANLE, H + CHAMBRANLE, 0.1]} />
      </mesh>
      <mesh position={[0, H + CHAMBRANLE / 2, 0.03]} material={blanc}>
        <boxGeometry args={[L + CHAMBRANLE * 2, CHAMBRANLE, 0.1]} />
      </mesh>
      {/* Néon « next post → » au-dessus, dans l'arche. */}
      <mesh position={[0, H + 0.48, 0.04]} material={neon}>
        <planeGeometry args={[1.7, 1.7 / 4]} />
      </mesh>
    </group>
  );
}
