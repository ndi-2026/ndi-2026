// 2031–2035 : « la salle de contrôle ». Le monde est délégué à un seul modèle ; personne aux commandes.
// Étapes faites : ambiance, structure, éclairage, décor (decor.jsx), cadres (cadre.jsx), sas (porte.jsx),
// cartes (placement.json), transition (transition.jsx). Marqueur de retour : moteur.
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { Cadre } from './cadre';
import { Decor } from './decor';
import { MUR_ECRANS, RAMPE } from './mesures';
import { Porte } from './porte';
import { Transition } from './transition';

const style = {
  resolution: 0.9,
  couleurFond: '#1d1833',     // nuit violette (lore) : sert aussi au brouillard
  couleurMurs: '#2a2440',     // panneaux sombres
  couleurSol: '#120f1f',      // noir laqué
  couleurPlafond: '#17132a',
  couleurCadre: '#3a3452',    // métal anodisé (cadres, consoles)
  // Clés propres à la scène.
  couleurJoint: '#141024',    // joints des panneaux, creux
  couleurNeon: '#7c5bb8',     // violet (lore)
  couleurNeonVif: '#a58bff',  // version lumineuse, pour les émissifs
  couleurTexte: '#c9c3dc',    // lilas (lore) : texte des écrans
  couleurOk: '#6fe0b0',       // données « tout va bien »
  couleurAnomalie: '#ffb45e', // anomalies, discrètes
  couleurEcran: '#0b0916',    // dalle d'écran éteinte
};

/* ------------------------------------------------------------------ textures */

function textureLisse(t) {
  t.anisotropy = 8; // reste net vu en rasant
  return t;
}

// Panneaux muraux : modules de 1,2 × 1 m, joints fins, léger dégradé par panneau (pas un aplat).
// Une texture = 1,2 m × 4 m (largeur × hauteur du mur), répétée sur la longueur.
function dessinPanneaux(s) {
  return (g, w, h) => {
    const pxm = w / 1.2;
    g.fillStyle = s.couleurJoint;
    g.fillRect(0, 0, w, h);
    const joint = 0.012 * pxm;
    for (let y = 0; y < 4; y++) {
      const y0 = y * pxm + joint, y1 = (y + 1) * pxm - joint;
      const d = g.createLinearGradient(0, y0, 0, y1);
      d.addColorStop(0, '#2e2846');
      d.addColorStop(1, s.couleurMurs);
      g.fillStyle = d;
      g.fillRect(joint, y0, w - joint * 2, y1 - y0);
    }
  };
}

// Sol noir laqué : grandes dalles de 1,5 m, joints à peine visibles.
function dessinDalles(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(165,139,255,0.08)';
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
  };
}

// Plafond à caissons : grille de 1 m, caissons légèrement plus sombres que les poutres.
function dessinCaissons(s) {
  return (g, w, h) => {
    g.fillStyle = '#211b36';
    g.fillRect(0, 0, w, h);
    const m = w * 0.08;
    g.fillStyle = s.couleurPlafond;
    g.fillRect(m, m, w - 2 * m, h - 2 * m);
    g.strokeStyle = 'rgba(0,0,0,0.35)';
    g.lineWidth = 4;
    g.strokeRect(m, m, w - 2 * m, h - 2 * m);
  };
}

/* ------------------------------------------------------------------ structure */

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texLong = useJetable(
    () => textureLisse(textureCanvas(240, 800, dessinPanneaux(s), { repetition: [L / 1.2, 1] })),
    [s, L],
  );
  const texCourt = useJetable(
    () => textureLisse(textureCanvas(240, 800, dessinPanneaux(s), { repetition: [W / 1.2, 1] })),
    [s, W],
  );
  const matLong = useJetable(() => new THREE.MeshStandardMaterial({ map: texLong, roughness: 0.75, metalness: 0.15 }), [texLong]);
  const matCourt = useJetable(() => new THREE.MeshStandardMaterial({ map: texCourt, roughness: 0.75, metalness: 0.15 }), [texCourt]);
  const matJoint = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurJoint }), [s]);

  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * W / 2, H / 2, 0]} rotation-y={-cote * Math.PI / 2} material={matLong}>
            <planeGeometry args={[L, H]} />
          </mesh>
          {/* plinthe en retrait, sombre */}
          <mesh position={[cote * (W / 2 - 0.002), 0.04, 0]} rotation-y={-cote * Math.PI / 2} material={matJoint}>
            <planeGeometry args={[L, 0.08]} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, H / 2, -L / 2]} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <MurEcrans dims={dims} style={s} />
    </group>
  );
}

// Mur du fond : un grand mur d'écrans en U autour de la porte (deux panneaux verticaux + un bandeau au-dessus).
// Dalles éteintes pour l'instant : elles s'allumeront à l'étape décor.
function MurEcrans({ dims, style: s }) {
  const fond = -dims.longueur / 2;
  const matCadre = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.4, metalness: 0.6 }), [s]);
  const matDalle = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurEcran, roughness: 0.15, metalness: 0.2 }), [s]);
  return (
    <group>
      {MUR_ECRANS.map(({ x, y, l, h }, i) => (
        <group key={i} position={[x, y, fond]}>
          <mesh position-z={0.04} material={matCadre}>
            <boxGeometry args={[l + 0.08, h + 0.08, 0.08]} />
          </mesh>
          <mesh position-z={0.081} material={matDalle}>
            <planeGeometry args={[l, h]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(256, 256, dessinDalles(s), { repetition: [dims.largeur / 1.5, dims.longueur / 1.5] })),
    [s, dims.largeur, dims.longueur],
  );
  // Laqué : très peu rugueux, il accrochera les reflets des néons et des écrans.
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.12, metalness: 0.35 }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const tex = useJetable(
    () => textureLisse(textureCanvas(256, 256, dessinCaissons(s), { repetition: [W, L] })),
    [s, W, L],
  );
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9 }), [tex]);
  const matRampe = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.4, metalness: 0.6 }), [s]);
  return (
    <group>
      <mesh position-y={H} rotation-x={Math.PI / 2} material={mat}>
        <planeGeometry args={[W, L]} />
      </mesh>
      {/* Deux rampes suspendues sur toute la longueur : elles porteront les néons. */}
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * RAMPE.x, H - RAMPE.descente, 0]} material={matRampe}>
          <boxGeometry args={[RAMPE.largeur, RAMPE.epaisseur, L]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ éclairage */

// Salle de contrôle de nuit : presque pas de lumière d'ambiance. La lumière vient des néons
// (tubes sur les rampes du plafond, filets au pied des murs) et, au fond, du mur d'écrans.
// Pas de bloom dans le projet : la lueur des néons est simulée par des halos additifs.
function Eclairage({ dims, style: s }) {
  const k = s.lumiere ?? 1;
  const { hauteur: H, longueur: L } = dims;
  const fond = -L / 2;
  const lampes = [];
  for (let z = L / 2 - 2; z > fond + 1; z -= 3) lampes.push(z);

  return (
    <>
      <hemisphereLight args={['#5a4a9a', '#0a0814', 0.45 * k]} />
      <ambientLight intensity={0.12 * k} color="#3a2f66" />
      {/* Sous chaque rampe, une rangée de lumières violettes. */}
      {[-1, 1].map((cote) => lampes.map((z) => (
        <pointLight key={`${cote}${z}`} position={[cote * RAMPE.x, H - RAMPE.descente - 0.15, z]}
          intensity={2.6 * k} distance={6} decay={1.6} color={s.couleurNeonVif} />
      )))}
      {/* Lueur bleutée du mur d'écrans, qui baigne la fin du couloir. */}
      {/* Placée haut et près du mur : son reflet sur le sol laqué reste au fond, discret. */}
      <pointLight position={[0, 3.4, fond + 0.9]} intensity={3 * k} distance={6} decay={1.5} color="#7d8cff" />
      <Neons dims={dims} style={s} />
      <Ombres dims={dims} />
    </>
  );
}

// Texture de halo : forte au centre (v = 0,5), nulle sur les bords. Sert d'alphaMap.
function dessinHalo(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, '#000');
  d.addColorStop(0.5, '#fff');
  d.addColorStop(1, '#000');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
}

// Néons : tubes émissifs (couleur pleine, sans tone mapping) + halo additif autour.
function Neons({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texHalo = useJetable(() => textureCanvas(4, 64, dessinHalo), []);
  const matTube = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurNeonVif, toneMapped: false }), [s]);
  const matHalo = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurNeon, alphaMap: texHalo, transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [s, texHalo]);
  const yTube = H - RAMPE.descente - RAMPE.epaisseur / 2 - 0.015;
  // Les néons « respirent » lentement, tous ensemble (cycle de ~6 s) : le système est calme.
  const vif = useJetable(() => new THREE.Color(s.couleurNeonVif), [s]);
  useFrame(({ clock }) => {
    const r = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.05);
    matHalo.opacity = 0.4 + 0.25 * r;
    matTube.color.copy(vif).multiplyScalar(0.8 + 0.3 * r);
  });

  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          {/* tube sous la rampe du plafond, et son halo sur le plafond */}
          <mesh position={[cote * RAMPE.x, yTube, 0]} rotation-x={Math.PI / 2} material={matTube}>
            <cylinderGeometry args={[0.018, 0.018, L, 8]} />
          </mesh>
          <mesh position={[cote * RAMPE.x, H - 0.005, 0]} rotation={[Math.PI / 2, 0, Math.PI / 2]} material={matHalo}>
            <planeGeometry args={[L, 1.1]} />
          </mesh>
          {/* filet au pied du mur, et son halo sur le mur et sur le sol */}
          <mesh position={[cote * (W / 2 - 0.02), 0.1, 0]} rotation-x={Math.PI / 2} material={matTube}>
            <cylinderGeometry args={[0.008, 0.008, L, 6]} />
          </mesh>
          <mesh position={[cote * (W / 2 - 0.004), 0.1, 0]} rotation-y={-cote * Math.PI / 2} material={matHalo}>
            <planeGeometry args={[L, 0.5]} />
          </mesh>
          <mesh position={[cote * (W / 2 - 0.2), 0.004, 0]} rotation={[-Math.PI / 2, 0, Math.PI / 2]} material={matHalo}>
            <planeGeometry args={[L, 0.4]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Ombres simulées : bandes transparentes, sombres en bas de la texture, nulles en haut.
function Ombres({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const degrade = useJetable(() => textureCanvas(4, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, '#fff');
    d.addColorStop(1, '#000');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({
    color: '#05040a', alphaMap: degrade, transparent: true, opacity: 0.5, depthWrite: false,
  }), [degrade]);
  return (
    <group>
      {/* haut des murs, sous le plafond */}
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * (W / 2 - 0.004), H - 0.45, 0]} rotation={[0, -cote * Math.PI / 2, Math.PI]} material={mat}>
          <planeGeometry args={[L, 0.9]} />
        </mesh>
      ))}
      <mesh position={[0, H - 0.45, -L / 2 + 0.004]} rotation-z={Math.PI} material={mat}>
        <planeGeometry args={[W, 0.9]} />
      </mesh>
    </group>
  );
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, Cadre, Porte, Transition };
