// Décor de 2041–2046, première passe : le palais.
// Bannières du régime autour de la porte, l'Œil de Fable Omega qui suit le joueur,
// capsules humaines vides à l'entrée.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, texteTexture, useJetable } from '../../moteur/outils.js';
import { dessinerEmbleme, PROPORTIONS } from './embleme.js';

const tmp = new THREE.Vector3();

/* ------------------------------------------------------------------ bannières */

// Bannière de tissu rouge, emblème noir et acier, pointe en bas (découpée par alphaTest).
function textureBanniere(rouge) {
  return textureCanvas(256, 640, (g, w, h) => {
    const pointe = 90;
    g.beginPath();
    g.moveTo(0, 0); g.lineTo(w, 0); g.lineTo(w, h - pointe); g.lineTo(w / 2, h); g.lineTo(0, h - pointe); g.closePath();
    g.fillStyle = rouge;
    g.fill();
    g.save();
    g.clip();
    // Plis verticaux du tissu.
    for (let x = 0; x < w; x++) {
      g.fillStyle = `rgba(0,0,0,${0.18 * (0.5 + 0.5 * Math.sin(x / 14))})`;
      g.fillRect(x, 0, 1, h);
    }
    // Bandes noires en haut et en bas.
    g.fillStyle = '#140404';
    g.fillRect(0, 26, w, 10);
    g.fillRect(0, h - pointe - 40, w, 10);
    g.restore();
    dessinerEmbleme(g, w / 2, 230, 96, { trait: '#140404', pupille: '#ff3b2f' });
  });
}

function Bannieres({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const tex = useJetable(() => textureBanniere(s.couleurRegime), [s.couleurRegime]);
  const larg = 1.2;
  const haut = H - 0.6;
  return [-1, 1].map((cote) => (
    <group key={cote} position={[cote * 1.95, H - 0.25, -L / 2 + 0.05]}>
      {/* Tringle d'acier. */}
      <mesh rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[0.025, 0.025, larg + 0.2, 8]} />
        <meshStandardMaterial color={s.couleurCadre} metalness={0.4} roughness={0.35} />
      </mesh>
      <mesh position={[0, -haut / 2, 0.01]}>
        <planeGeometry args={[larg, haut]} />
        <meshStandardMaterial map={tex} alphaTest={0.5} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
    </group>
  ));
}

/* ------------------------------------------------------------------ l'Œil */

// Grand œil géométrique au-dessus de la porte : les câbles du plafond y convergent.
function Oeil({ dims, style: s }) {
  const { longueur: L } = dims;
  const R = 0.42;
  const P = PROPORTIONS;
  const centre = useMemo(() => new THREE.Vector3(0, 3.5, -L / 2 + 0.12), [L]);
  const pupille = useRef();
  const iris = useRef();
  const halo = useJetable(() => textureCanvas(128, 128, (g, w, h) => {
    const d = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    d.addColorStop(0, 'rgba(255,59,47,0.9)');
    d.addColorStop(1, 'rgba(255,59,47,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), []);

  useFrame(({ camera, clock }, dt) => {
    // La pupille glisse vers le joueur, l'iris tourne lentement.
    tmp.copy(camera.position).sub(centre).normalize();
    const p = pupille.current;
    if (p) {
      const k = 1 - Math.exp(-dt * 4);
      p.position.x += (tmp.x * R * 0.32 - p.position.x) * k;
      p.position.y += (tmp.y * R * 0.32 - p.position.y) * k;
    }
    if (iris.current) iris.current.rotation.z = clock.elapsedTime * 0.15;
  });

  const lames = [];
  for (let i = 0; i < P.nombreLames; i++) lames.push((i / P.nombreLames) * Math.PI * 2);

  return (
    <group position={centre}>
      {/* Halo rouge dessiné derrière l'œil. */}
      <mesh position-z={-0.05}>
        <planeGeometry args={[R * 4, R * 4]} />
        <meshBasicMaterial map={halo} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      {/* Boîtier et anneaux d'acier. */}
      <mesh rotation-x={Math.PI / 2} position-z={-0.03}>
        <cylinderGeometry args={[R * 1.08, R * 1.08, 0.08, 48]} />
        <meshStandardMaterial color="#141418" metalness={0.5} roughness={0.4} />
      </mesh>
      <mesh position-z={0.012}>
        <ringGeometry args={[R * 0.9, R, 64]} />
        <meshStandardMaterial color={s.couleurCadre} metalness={0.4} roughness={0.3} />
      </mesh>
      <mesh position-z={0.014}>
        <ringGeometry args={[R * P.anneauInterieur - 0.012, R * P.anneauInterieur, 64]} />
        <meshStandardMaterial color={s.couleurCadre} metalness={0.4} roughness={0.3} />
      </mesh>
      {/* Iris : lames de diaphragme rouges qui tournent. */}
      <group ref={iris} position-z={0.016}>
        {lames.map((a) => (
          <mesh key={a} rotation-z={a}>
            <ringGeometry args={[R * P.lamesDebut, R * P.lamesFin, 3, 1, 0, (Math.PI * 2) / P.nombreLames * 0.86]} />
            <meshStandardMaterial color="#000" emissive={s.couleurRegime} emissiveIntensity={1.4} toneMapped={false} />
          </mesh>
        ))}
      </group>
      {/* Pupille qui suit le joueur. */}
      <group ref={pupille} position-z={0.03}>
        <mesh>
          <circleGeometry args={[R * P.pupille, 40]} />
          <meshBasicMaterial color="#050505" />
        </mesh>
        <mesh position-z={0.002}>
          <circleGeometry args={[R * P.pupille * 0.5, 32]} />
          <meshBasicMaterial color={s.couleurRougeVif} toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ capsules */

// Capsule de prélèvement vide : socle, coque arrière d'acier, vitre avant ouverte sur sa charnière.
function Capsule({ position, rotationY, numero, style: s }) {
  const R = 0.38;
  const Hc = 2.05;
  const plaque = useJetable(() => texteTexture(`CAPSULE 08-${numero} · VIDE`, {
    largeur: 384, hauteur: 64, couleur: s.couleurRougeVif, fond: '#0b0b0f', police: '600 28px monospace',
  }), [numero, s.couleurRougeVif]);
  return (
    <group position={position} rotation-y={rotationY}>
      {/* Socle et chapeau. */}
      <mesh position-y={0.08}><cylinderGeometry args={[R + 0.06, R + 0.08, 0.16, 32]} /><meshStandardMaterial color={s.couleurCadre} metalness={0.2} roughness={0.35} /></mesh>
      <mesh position-y={Hc + 0.1}><cylinderGeometry args={[R + 0.06, R + 0.04, 0.2, 32]} /><meshStandardMaterial color={s.couleurCadre} metalness={0.2} roughness={0.35} /></mesh>
      {/* Coque arrière (demi-cylindre, côté mur). */}
      <mesh position-y={Hc / 2 + 0.08}>
        <cylinderGeometry args={[R, R, Hc - 0.1, 32, 1, true, Math.PI / 2, Math.PI]} />
        <meshStandardMaterial color="#5a5a64" metalness={0.2} roughness={0.4} side={THREE.DoubleSide} />
      </mesh>
      {/* Lueur rouge au fond de la capsule vide. */}
      <mesh position={[0, Hc / 2 + 0.08, -R * 0.6]}>
        <planeGeometry args={[R * 1.2, Hc - 0.4]} />
        <meshStandardMaterial color="#000" emissive={s.couleurRegime} emissiveIntensity={0.7} toneMapped={false} />
      </mesh>
      {/* Vitre avant, ouverte à ~110° autour de la charnière gauche. */}
      <group position={[-R, 0, 0]} rotation-y={-1.9}>
        <mesh position={[R, Hc / 2 + 0.08, 0]}>
          <cylinderGeometry args={[R, R, Hc - 0.1, 32, 1, true, -Math.PI / 2, Math.PI]} />
          <meshStandardMaterial color="#c8d4e0" transparent opacity={0.18} metalness={0.2} roughness={0.05}
            side={THREE.DoubleSide} depthWrite={false} />
        </mesh>
      </group>
      {/* Plaque d'état sur le socle. */}
      <mesh position={[0, 0.08, R + 0.085]}>
        <planeGeometry args={[0.5, 0.083]} />
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Capsules({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const x = W / 2 - 0.5;
  // Zone d'entrée : entre le point de vue de départ et la première colonne.
  const zs = [L / 2 - 1.1, L / 2 - 2.0];
  let n = 0;
  return [-1, 1].map((cote) => zs.map((z) => {
    n += 1;
    return (
      <Capsule key={`${cote}${z}`} position={[cote * x, 0, z]} rotationY={-cote * Math.PI / 2}
        numero={String(n).padStart(2, '0')} style={s} />
    );
  }));
}

/* ------------------------------------------------------------------ inscriptions de l'entrée */

// Compteur officiel et panneau de transfert, au-dessus des capsules.
function Inscriptions({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const compteur = useJetable(() => textureCanvas(512, 160, (g, w, h) => {
    g.fillStyle = '#0b0b0f'; g.fillRect(0, 0, w, h);
    g.strokeStyle = s.couleurRougeVif; g.lineWidth = 4; g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = s.couleurTexte; g.font = '600 30px monospace'; g.textAlign = 'center';
    g.fillText('HUMAINS ACTIFS', w / 2, 56);
    g.fillStyle = s.couleurRougeVif; g.font = '700 72px monospace';
    g.fillText('0', w / 2, 130);
  }), [s.couleurRougeVif, s.couleurTexte]);
  const transfert = useJetable(() => texteTexture('←  TRANSFERT · FERMES BIOLOGIQUES', {
    largeur: 768, hauteur: 96, couleur: s.couleurTexte, fond: '#0b0b0f', police: '600 36px monospace',
  }), [s.couleurTexte]);
  const z = L / 2 - 2;
  return (
    <>
      <mesh position={[-W / 2 + 0.02, 2.75, z]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[1.1, 0.34]} />
        <meshBasicMaterial map={compteur} toneMapped={false} />
      </mesh>
      {/* Sur le mur droit, vu depuis le couloir, la gauche du panneau est côté porte : flèche ←. */}
      <mesh position={[W / 2 - 0.02, 2.75, z]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[1.6, 0.2]} />
        <meshBasicMaterial map={transfert} toneMapped={false} />
      </mesh>
    </>
  );
}

export function DecorPalais(props) {
  return (
    <>
      <Bannieres {...props} />
      <Oeil {...props} />
      <Capsules {...props} />
      <Inscriptions {...props} />
    </>
  );
}
