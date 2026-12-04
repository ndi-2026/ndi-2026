// Structure de 2041–2046 : un palais construit par et pour les machines.
// Murs en panneaux métalliques numérotés, colonnes de calcul entre les travées,
// câbles qui convergent vers la porte, sol de pierre polie avec marquages d'entrepôt
// et convoyeur qui achemine le visiteur jusqu'à la porte de l'Œil.
import { useEffect, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, texteTexture, pixeliser, useJetable } from '../../moteur/outils.js';
import { travees, PILASTRE, PANNEAU, CONVOYEUR, CONDUIT_MUR } from './mesures.js';

/* ------------------------------------------------------------------ murs */

// Une plaque d'acier : brossage vertical, joints sombres, rivets aux coins, numéro de série au pochoir.
// Dessinée en gris clair : la couleur du mur la teinte.
function texturePanneau(repX, repY) {
  return textureCanvas(256, 256, (g, w, h) => {
    g.fillStyle = '#b4b4b4';
    g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 2) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.06})`;
      g.fillRect(x, 0, 2, h);
    }
    g.strokeStyle = '#1e1e1e';
    g.lineWidth = 6;
    g.strokeRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,0.18)';
    g.lineWidth = 2;
    g.strokeRect(6, 6, w - 12, h - 12);
    g.fillStyle = '#2a2a2a';
    for (const [x, y] of [[16, 16], [w - 16, 16], [16, h - 16], [w - 16, h - 16]]) {
      g.beginPath();
      g.arc(x, y, 5, 0, Math.PI * 2);
      g.fill();
    }
    g.fillStyle = 'rgba(20,20,20,0.75)';
    g.font = '600 15px monospace';
    g.fillText('SECT-08 · U-2046', 30, h - 26);
  }, { repetition: [repX, repY] });
}

function MurPanneaux({ longueur, hauteur, couleur, ...props }) {
  const tex = useJetable(() => texturePanneau(longueur / PANNEAU.largeur, PANNEAU.rangees), [longueur]);
  return (
    <mesh {...props}>
      <planeGeometry args={[longueur, hauteur]} />
      <meshStandardMaterial map={tex} color={couleur} metalness={0.5} roughness={0.45} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ colonnes de calcul */

// Façade de baie : grille d'aération en haut et en bas, colonne de LED au milieu (dessinée à part).
function textureGrille() {
  return textureCanvas(64, 512, (g, w, h) => {
    g.fillStyle = '#2a2a2e';
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#0c0c0e';
    for (let y = 8; y < h - 8; y += 6) g.fillRect(8, y, w - 16, 3);
  });
}

// LED de calcul : grille de petits points, allumés au hasard. Haute texture qu'on fait défiler par saccades.
function textureLed(rouge) {
  return pixeliser(textureCanvas(8, 256, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
      if (Math.random() < 0.35) {
        g.fillStyle = Math.random() < 0.15 ? '#ffffff' : rouge;
        g.fillRect(x, y, 1, 1);
      }
    }
  }, { repetition: [1, 0.25] }));
}

function FaceLed({ largeur, hauteur, style: s, ...props }) {
  const tex = useJetable(() => textureLed(s.couleurRougeVif), [s.couleurRougeVif]);
  const decalage = useMemo(() => Math.random() * 10, []);
  // Saccades : la colonne « calcule » en changeant d'état environ 8 fois par seconde.
  useFrame(({ clock }) => {
    tex.offset.y = Math.floor((clock.elapsedTime + decalage) * 8) * 0.0371;
  });
  return (
    <mesh {...props}>
      <planeGeometry args={[largeur, hauteur]} />
      <meshStandardMaterial color="#000" emissive="#ffffff" emissiveMap={tex} emissiveIntensity={2.2} toneMapped={false} />
    </mesh>
  );
}

function ColonneCalcul({ x, z, cote, hauteur, numero, style: s }) {
  const { largeur, saillie } = PILASTRE;
  const grille = useJetable(textureGrille, []);
  const plaque = useJetable(() => texteTexture(numero, {
    largeur: 256, hauteur: 64, couleur: s.couleurTexte, fond: '#111114', police: '600 30px monospace',
  }), [numero, s.couleurTexte]);
  const xc = x - cote * saillie / 2;
  const avant = saillie / 2 + 0.003;           // face tournée vers le couloir
  const rotFace = -cote * Math.PI / 2;
  const hLed = hauteur - 1.6;
  return (
    <group position={[xc, 0, z]}>
      {/* Caisson d'acier, du sol au plafond. */}
      <mesh position-y={hauteur / 2}>
        <boxGeometry args={[saillie, hauteur, largeur]} />
        <meshStandardMaterial color={s.couleurCadre} metalness={0.3} roughness={0.4} />
      </mesh>
      {/* Façade de baie (grille). */}
      <mesh position={[-cote * avant, hauteur / 2, 0]} rotation-y={rotFace}>
        <planeGeometry args={[largeur - 0.12, hauteur - 0.3]} />
        <meshStandardMaterial map={grille} metalness={0.4} roughness={0.5} />
      </mesh>
      {/* Colonne de LED sur la façade et sur le flanc tourné vers l'entrée (le plus visible). */}
      <FaceLed largeur={0.16} hauteur={hLed} style={s}
        position={[-cote * (avant + 0.002), hauteur / 2, 0]} rotation-y={rotFace} />
      <FaceLed largeur={0.08} hauteur={hLed} style={s}
        position={[0, hauteur / 2, largeur / 2 + 0.003]} />
      {/* Plaque d'identification. */}
      <mesh position={[-cote * (avant + 0.004), hauteur - 0.45, 0]} rotation-y={rotFace}>
        <planeGeometry args={[0.36, 0.09]} />
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ câbles */

// Faisceaux qui courent sous le plafond puis plongent vers le haut de la porte, chez Fable Omega.
const CABLES = [
  { x: -2.3, r: 0.06, fin: [-0.9, 3.15] }, { x: -1.95, r: 0.045, fin: [-0.6, 3.4] },
  { x: -0.15, r: 0.07, fin: [-0.2, 3.6] }, { x: 0.12, r: 0.05, fin: [0.25, 3.55] },
  { x: 1.95, r: 0.045, fin: [0.6, 3.4] }, { x: 2.3, r: 0.06, fin: [0.9, 3.15] },
];

function Cables({ dims, style: s }) {
  const { hauteur: H, longueur: L, largeur: W } = dims;
  const geos = useMemo(() => CABLES.map(({ x, r, fin }) => {
    const y = H - 0.12;
    const courbe = new THREE.CatmullRomCurve3([
      new THREE.Vector3(x, y, L / 2),
      new THREE.Vector3(x, y, -L / 2 + 2.6),
      new THREE.Vector3((x + fin[0]) / 2, y - 0.05, -L / 2 + 1.1),
      new THREE.Vector3(fin[0], fin[1], -L / 2 + 0.06),
    ]);
    return new THREE.TubeGeometry(courbe, 80, r, 8, false);
  }), [H, L]);
  useEffect(() => () => geos.forEach((g) => g.dispose()), [geos]);
  return (
    <group>
      {geos.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshStandardMaterial color="#6a6a74" metalness={0.3} roughness={0.45} />
        </mesh>
      ))}
      {/* Conduit le long de chaque mur, au-dessus des cadres : il relie les colonnes de calcul. */}
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * (W / 2 - 0.09), CONDUIT_MUR.y, 0]} rotation-x={Math.PI / 2}>
          <cylinderGeometry args={[CONDUIT_MUR.rayon, CONDUIT_MUR.rayon, L, 10]} />
          <meshStandardMaterial color="#6a6a74" metalness={0.3} roughness={0.4} />
        </mesh>
      ))}
    </group>
  );
}

export function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const { pilastres } = travees(L);
  return (
    <group>
      <MurPanneaux longueur={L} hauteur={H} couleur={s.couleurMurs} position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2} />
      <MurPanneaux longueur={L} hauteur={H} couleur={s.couleurMurs} position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2} />
      <MurPanneaux longueur={W} hauteur={H} couleur={s.couleurMurs} position={[0, H / 2, -L / 2]} />
      <MurPanneaux longueur={W} hauteur={H} couleur={s.couleurMurs} position={[0, H / 2, L / 2]} rotation-y={Math.PI} />
      {[-1, 1].map((cote) => pilastres.map((z, i) => (
        <ColonneCalcul key={`${cote}${z}`} x={cote * W / 2} z={z} cote={cote} hauteur={H} style={s}
          numero={`C-08.${cote < 0 ? 'G' : 'D'}${i + 1} · 0x${(0x2a0 + i * 37 + (cote > 0 ? 11 : 0)).toString(16).toUpperCase()}`} />
      )))}
      <Cables dims={dims} style={s} />
    </group>
  );
}

/* ------------------------------------------------------------------ sol */

// Bande transporteuse : acier sombre strié en travers, qu'on fait défiler vers la porte.
function textureConvoyeur() {
  return textureCanvas(128, 128, (g, w, h) => {
    g.fillStyle = '#3a3a42';
    g.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 16) {
      g.fillStyle = '#7a7a84';
      g.fillRect(0, y, w, 5);
      g.fillStyle = '#0a0a0c';
      g.fillRect(0, y + 5, w, 2);
    }
  }, { repetition: [1, 1] });
}

// Marquages d'entrepôt automatisé, peints sur toute la surface du sol (fond transparent).
// Toile à demi-résolution (1 px = 2 cm). x = 0 au mur gauche ; le haut de la toile est côté porte,
// le bas côté entrée : un texte écrit normalement se lit depuis l'entrée.
function textureMarquages(W, L, couleur) {
  const cm = 100;
  return textureCanvas(W * cm / 2, L * cm / 2, (g, w, h) => {
    const m = (v) => (v * cm) / 2;   // mètres → pixels (toile à demi-résolution)
    g.clearRect(0, 0, w, h);
    g.strokeStyle = couleur;
    g.fillStyle = couleur;
    // Lignes de voie pointillées de part et d'autre du convoyeur.
    g.lineWidth = m(0.06);
    g.setLineDash([m(0.6), m(0.4)]);
    for (const x of [W / 2 - 1.35, W / 2 + 1.35]) {
      g.beginPath(); g.moveTo(m(x), m(0.3)); g.lineTo(m(x), h - m(0.6)); g.stroke();
    }
    g.setLineDash([]);
    // Flèches vers la porte, entre la voie et les murs.
    for (let z = 1.5; z < L - 1; z += 2.5) for (const x of [0.9, W - 0.9]) {
      const cx = m(x); const cy = m(z);
      g.beginPath();
      g.moveTo(cx - m(0.22), cy - m(0.05)); g.lineTo(cx, cy - m(0.3)); g.lineTo(cx + m(0.22), cy - m(0.05));
      g.lineWidth = m(0.06); g.stroke();
    }
    // Ligne d'arrêt et zone hachurée devant la porte.
    const yArret = m(1.6);
    g.fillRect(m(0.4), yArret, w - m(0.8), m(0.08));
    g.save();
    g.beginPath(); g.rect(m(0.4), m(0.9), w - m(0.8), m(0.5)); g.clip();
    for (let x = -m(1); x < w; x += m(0.3)) {
      g.beginPath(); g.moveTo(x, m(1.4)); g.lineTo(x + m(0.5), m(0.9)); g.lineWidth = m(0.08); g.stroke();
    }
    g.restore();
    // Inscriptions machine, lisibles depuis l'entrée.
    g.font = `600 ${m(0.22)}px monospace`;
    g.textAlign = 'center';
    g.fillText('SECT-08', m(0.75), h - m(3.2));
    g.fillText('VOIE 01', w - m(0.75), h - m(3.2));
  });
}

function Convoyeur({ dims, style: s }) {
  const { longueur: L } = dims;
  const { largeur, retraitFond, rail, vitesse } = CONVOYEUR;
  const long = L - retraitFond;
  const tex = useJetable(() => {
    const t = textureConvoyeur();
    t.repeat.set(1, long / 0.6);
    return t;
  }, [long]);
  // Le motif défile vers la porte (vers -z, donc vers +v de la texture).
  useFrame((_, dt) => { tex.offset.y -= (vitesse / 0.6) * dt; });
  const zc = retraitFond / 2;
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, zc]}>
        <planeGeometry args={[largeur, long]} />
        <meshStandardMaterial map={tex} metalness={0.3} roughness={0.45} />
      </mesh>
      {/* Rails de bord, surmontés d'un filet rouge lumineux. */}
      {[-1, 1].map((cote) => (
        <group key={cote} position={[cote * (largeur / 2 + rail / 2), 0, zc]}>
          <mesh position-y={0.04}>
            <boxGeometry args={[rail, 0.08, long]} />
            <meshStandardMaterial color={s.couleurCadre} metalness={0.5} roughness={0.35} />
          </mesh>
          <mesh position-y={0.081} rotation-x={-Math.PI / 2}>
            <planeGeometry args={[0.025, long]} />
            <meshStandardMaterial color="#000" emissive={s.couleurRougeVif} emissiveIntensity={2} toneMapped={false} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Sol({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const marquages = useJetable(() => textureMarquages(W, L, s.couleurTexte), [W, L, s.couleurTexte]);
  return (
    <group>
      {/* Pierre polie : très lisse, elle reflète les néons. */}
      <mesh rotation-x={-Math.PI / 2}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial color={s.couleurSol} metalness={0.3} roughness={0.18} />
      </mesh>
      {/* Marquages peints. */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.003}>
        <planeGeometry args={[W, L]} />
        <meshStandardMaterial map={marquages} transparent opacity={0.55} depthWrite={false} roughness={0.6} />
      </mesh>
      <Convoyeur dims={dims} style={s} />
    </group>
  );
}
