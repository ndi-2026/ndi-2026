// Décor de la salle IX : un pupitre sous le projecteur, une poussière lente dans le faisceau, et rien d'autre.
// Pas de porte ni de sortie : il n'y a plus rien après cette salle. Aucun texte, aucune inscription.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils.js';
import { PUPITRE_Z, PROJECTEUR } from './mesures.js';

/* ------------------------------------------------------------------ pupitre */

// Dimensions du pupitre (m) : un lutrin sobre, pied fin, plateau incliné vers le visiteur.
export const PUPITRE = {
  hauteurPlateau: 1.05,   // centre du plateau
  largeur: 0.9,
  profondeur: 0.68,
  inclinaison: 0.42,      // ~24°, vers l'entrée (+z)
  epaisseur: 0.03,
};

export function Pupitre({ style }) {
  const { hauteurPlateau: h, largeur: l, profondeur: p, inclinaison: a, epaisseur: e } = PUPITRE;
  const metal = { color: style.couleurPupitre, metalness: 0.35, roughness: 0.38 };
  return (
    <group position-z={PUPITRE_Z}>
      {/* Socle : disque bas et lourd. */}
      <mesh position-y={0.015}>
        <cylinderGeometry args={[0.24, 0.26, 0.03, 48]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* Pied : une tige fine. */}
      <mesh position-y={(h - 0.06) / 2 + 0.03}>
        <cylinderGeometry args={[0.028, 0.034, h - 0.06, 24]} />
        <meshStandardMaterial {...metal} />
      </mesh>
      {/* Plateau incliné vers le visiteur, avec une butée au bas pour retenir la carte. */}
      <group position-y={h} rotation-x={a}>
        <mesh>
          <boxGeometry args={[l, e, p]} />
          <meshStandardMaterial {...metal} />
        </mesh>
        <mesh position={[0, e / 2 + 0.012, p / 2 - 0.012]}>
          <boxGeometry args={[l, 0.024, 0.024]} />
          <meshStandardMaterial {...metal} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ poussière */

const NB_GRAINS = 260;
const { hauteur: H, rayonSol: R } = PROJECTEUR;
const rayonA = (y) => 0.09 + (R - 0.09) * (1 - y / H);  // rayon du faisceau à la hauteur y

function textureGrain() {
  return textureCanvas(32, 32, (g, w, h) => {
    const d = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    d.addColorStop(0, 'rgba(255,255,255,1)');
    d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  });
}

// Chaque grain a une hauteur, un angle, une fraction du rayon, une vitesse de chute et une phase de dérive.
function grains() {
  return Array.from({ length: NB_GRAINS }, () => ({
    y: Math.random() * H,
    angle: Math.random() * Math.PI * 2,
    r: Math.sqrt(Math.random()) * 0.92,
    vitesse: 0.015 + Math.random() * 0.03,
    phase: Math.random() * 100,
  }));
}

export function Poussiere({ style }) {
  const points = useRef();
  const etat = useJetable(grains, []);
  const tex = useJetable(textureGrain, []);
  const positions = useJetable(() => new Float32Array(NB_GRAINS * 3), []);

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const pas = Math.min(dt, 0.1);
    for (let i = 0; i < NB_GRAINS; i++) {
      const g = etat[i];
      g.y -= g.vitesse * pas;                       // chute très lente
      g.angle += 0.04 * pas * Math.sin(g.phase);    // tourbillon à peine perceptible
      if (g.y < 0.05) g.y = H - 0.2;                // le grain repart du haut
      const r = g.r * rayonA(g.y) + 0.03 * Math.sin(t * 0.3 + g.phase);
      positions[i * 3] = Math.cos(g.angle) * r;
      positions[i * 3 + 1] = g.y;
      positions[i * 3 + 2] = Math.sin(g.angle) * r;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points} position-z={PUPITRE_Z} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial map={tex} color={style.couleurProjecteur} size={0.022} sizeAttenuation transparent opacity={0.55}
        depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
    </points>
  );
}

/* ------------------------------------------------------------------ porte */

// Pas de porte : il n'y a plus de salle après celle-ci, seulement le noir.
export function Porte() { return null; }

/* ------------------------------------------------------------------ marqueur de retour */

// Repère du retour : une fine flèche grise au sol, sans texte, hors de la lumière.
function textureFleche() {
  return textureCanvas(256, 128, (g, w) => {
    g.strokeStyle = '#ffffff';
    g.lineWidth = 6;
    g.lineCap = 'round';
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(w / 2 - 46, 40);
    g.lineTo(w / 2, 84);
    g.lineTo(w / 2 + 46, 40);
    g.stroke();
  });
}

export function MarqueurRetour({ survol }) {
  const tex = useJetable(textureFleche, []);
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.01, 0.3]}>
      <planeGeometry args={[1, 0.5]} />
      <meshBasicMaterial map={tex} color={survol ? '#b8b8bc' : '#5a5a60'} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}
