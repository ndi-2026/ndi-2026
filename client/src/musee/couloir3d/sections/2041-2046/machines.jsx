// Décor de 2041–2046, deuxième passe : les machines au travail.
// Scanner laser qui inspecte le couloir, bras robotiques au plafond, drones en patrouille,
// et bandeaux de journaux système qui défilent en langage machine.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils.js';

const tmp = new THREE.Vector3();

/* ------------------------------------------------------------------ scanner laser */

const SCAN = { duree: 5, pause: 3 }; // secondes : balayage de l'entrée vers la porte, puis pause

// Un plan rouge traverse le couloir ; ses intersections avec le sol, les murs et le plafond sont des traits vifs.
function Scanner({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const groupe = useRef();
  const voile = useRef();
  const zDebut = L / 2 - 1.2;
  const zFin = -L / 2 + 0.3;
  useFrame(({ clock }) => {
    const t = clock.elapsedTime % (SCAN.duree + SCAN.pause);
    const g = groupe.current;
    if (!g) return;
    g.visible = t < SCAN.duree;
    const k = t / SCAN.duree;
    g.position.z = zDebut + (zFin - zDebut) * k;
    if (voile.current) voile.current.opacity = 0.07 * Math.sin(Math.PI * Math.min(k, 1));
  });
  const trait = <meshBasicMaterial color={s.couleurRougeVif} toneMapped={false} />;
  const e = 0.02;
  return (
    <group ref={groupe}>
      <mesh position-y={H / 2}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial ref={voile} color={s.couleurRougeVif} transparent depthWrite={false}
          side={THREE.DoubleSide} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <mesh position-y={0.012}><boxGeometry args={[W, e, e]} />{trait}</mesh>
      <mesh position-y={H - 0.01}><boxGeometry args={[W, e, e]} />{trait}</mesh>
      <mesh position={[-W / 2 + 0.01, H / 2, 0]}><boxGeometry args={[e, H, e]} />{trait}</mesh>
      <mesh position={[W / 2 - 0.01, H / 2, 0]}><boxGeometry args={[e, H, e]} />{trait}</mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ bras robotiques */

// Bras articulé suspendu au plafond : la base pivote vers le joueur, le coude oscille lentement,
// la pince le vise et claque. Tout reste au-dessus de 2,9 m pour ne masquer ni les cadres ni la porte.
function Bras({ position, phase, dims, style: s }) {
  const base = useRef();
  const epaule = useRef();
  const coude = useRef();
  const machoires = useRef([]);
  const acier = <meshStandardMaterial color="#8a8a94" metalness={0.2} roughness={0.35} />;
  const sombre = <meshStandardMaterial color="#45454c" metalness={0.2} roughness={0.45} />;
  useFrame(({ camera, clock }, dt) => {
    if (!base.current) return;
    // Lacet de la base vers le joueur (dans le repère du bras).
    base.current.parent.worldToLocal(tmp.copy(camera.position));
    const cible = Math.atan2(tmp.x, tmp.z);
    let d = cible - base.current.rotation.y;
    d = Math.atan2(Math.sin(d), Math.cos(d));
    base.current.rotation.y += d * (1 - Math.exp(-dt * 1.2));
    const t = clock.elapsedTime + phase;
    if (epaule.current) epaule.current.rotation.x = -0.55 + Math.sin(t * 0.6) * 0.12;
    if (coude.current) coude.current.rotation.x = -0.6 + Math.sin(t * 0.6 + 1) * 0.18;
    // Les mâchoires s'ouvrent lentement puis claquent d'un coup.
    const cycle = (t * 0.5) % 1;
    const ouverture = cycle < 0.85 ? (cycle / 0.85) * 0.5 : 0;
    machoires.current.forEach((g, i) => g && (g.rotation.z = (i === 0 ? -1 : 1) * ouverture));
  });
  return (
    <group position={[position[0], dims.hauteur, position[1]]}>
      {/* Platine fixée au plafond. */}
      <mesh position-y={-0.04}><cylinderGeometry args={[0.18, 0.2, 0.08, 20]} />{sombre}</mesh>
      <group ref={base} position-y={-0.08}>
        <mesh position-y={-0.08}><cylinderGeometry args={[0.09, 0.09, 0.16, 16]} />{acier}</mesh>
        {/* Épaule : le bras descend vers l'avant (+z local, côté joueur ; rotation x négative). */}
        <group ref={epaule} position-y={-0.16}>
          <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.08, 0.08, 0.2, 16]} />{sombre}</mesh>
          <mesh position-y={-0.3}><boxGeometry args={[0.09, 0.6, 0.09]} />{acier}</mesh>
          <group ref={coude} position-y={-0.6}>
            <mesh rotation-z={Math.PI / 2}><cylinderGeometry args={[0.065, 0.065, 0.16, 14]} />{sombre}</mesh>
            <mesh position-y={-0.25}><boxGeometry args={[0.07, 0.5, 0.07]} />{acier}</mesh>
            {/* Pince : poignet à lentille rouge et deux mâchoires crochues qui claquent. */}
            <group position-y={-0.52}>
              <mesh><boxGeometry args={[0.14, 0.08, 0.12]} />{sombre}</mesh>
              <mesh position={[0, 0, 0.061]}>
                <circleGeometry args={[0.03, 20]} />
                <meshBasicMaterial color={s.couleurRougeVif} toneMapped={false} />
              </mesh>
              {[-1, 1].map((c) => (
                <group key={c} ref={(g) => (machoires.current[c < 0 ? 0 : 1] = g)} position={[c * 0.05, -0.04, 0]}>
                  <mesh position={[0, -0.09, 0]}><boxGeometry args={[0.025, 0.18, 0.05]} />{acier}</mesh>
                  <mesh position={[-c * 0.03, -0.19, 0]} rotation-z={c * 1.1}><coneGeometry args={[0.02, 0.09, 4]} />{acier}</mesh>
                </group>
              ))}
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}

function BrasRobotiques(props) {
  const { longueur: L } = props.dims;
  // Deux bras, en quinconce au-dessus des voies latérales, au milieu et au fond du couloir.
  return (
    <>
      <Bras position={[-1.3, L / 2 - 6.2]} phase={0} {...props} />
      <Bras position={[1.3, -L / 2 + 3.6]} phase={2.1} {...props} />
    </>
  );
}

/* ------------------------------------------------------------------ drones */

// Drone de combat quadrirotor : coque noircie, œil rouge qui pulse, canon sous le ventre. Il suit une boucle de patrouille sous le plafond.
function Drone({ rayonX, rayonZ, centreZ, hauteur, vitesse, phase, style: s }) {
  const corps = useRef();
  const rotors = useRef([]);
  const oeil = useRef();
  useFrame(({ camera, clock }) => {
    const t = clock.elapsedTime * vitesse + phase;
    const c = corps.current;
    if (!c) return;
    c.position.set(Math.sin(t) * rayonX, hauteur + Math.sin(t * 2.3) * 0.06, centreZ + Math.cos(t) * rayonZ);
    // L'œil regarde toujours le joueur (lacet seulement).
    tmp.copy(camera.position);
    c.rotation.y = Math.atan2(tmp.x - c.position.x, tmp.z - c.position.z);
    rotors.current.forEach((r) => r && (r.rotation.y = clock.elapsedTime * 40));
    if (oeil.current) oeil.current.emissiveIntensity = 2 + Math.max(0, Math.sin(clock.elapsedTime * 6 + phase)) * 4;
  });
  const coins = [[0.17, 0.17], [-0.17, 0.17], [0.17, -0.17], [-0.17, -0.17]];
  return (
    <group ref={corps}>
      <mesh><cylinderGeometry args={[0.1, 0.13, 0.08, 6]} /><meshStandardMaterial color="#2a2a30" metalness={0.25} roughness={0.35} /></mesh>
      {/* Canon sous le ventre, pointé vers l'avant. */}
      <mesh position={[0, -0.07, 0.07]} rotation-x={Math.PI / 2}><cylinderGeometry args={[0.018, 0.022, 0.16, 8]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
      <mesh position={[0, -0.05, 0]}><boxGeometry args={[0.06, 0.04, 0.06]} /><meshStandardMaterial color="#1a1a1e" /></mesh>
      {coins.map(([x, z], i) => (
        <group key={i}>
          <mesh position={[x / 2, 0, z / 2]} rotation-y={Math.atan2(x, z)}>
            <boxGeometry args={[0.02, 0.02, 0.24]} />
            <meshStandardMaterial color="#8a8a94" metalness={0.2} roughness={0.4} />
          </mesh>
          <mesh ref={(r) => (rotors.current[i] = r)} position={[x, 0.04, z]}>
            <boxGeometry args={[0.16, 0.005, 0.02]} />
            <meshStandardMaterial color="#1a1a1e" />
          </mesh>
        </group>
      ))}
      {/* Œil rouge qui pulse, vers l'avant (+z), et visée laser du canon. */}
      <mesh position={[0, -0.005, 0.118]}>
        <circleGeometry args={[0.04, 16]} />
        <meshStandardMaterial ref={oeil} color="#000" emissive={s.couleurRougeVif} toneMapped={false} />
      </mesh>
      <mesh position={[0, -0.07, 0.16]}>
        <sphereGeometry args={[0.012, 8, 6]} />
        <meshBasicMaterial color={s.couleurRougeVif} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Drones({ dims, style: s }) {
  const { longueur: L } = dims;
  return (
    <>
      <Drone rayonX={1.6} rayonZ={1.4} centreZ={L / 2 - 4.5} hauteur={3.25} vitesse={0.35} phase={0} style={s} />
      <Drone rayonX={0.8} rayonZ={2.2} centreZ={-0.5} hauteur={3.45} vitesse={0.28} phase={2} style={s} />
      <Drone rayonX={1.8} rayonZ={1.0} centreZ={-L / 2 + 2.4} hauteur={3.3} vitesse={0.4} phase={4} style={s} />
    </>
  );
}

/* ------------------------------------------------------------------ langage machine */

// Journal système : fragments de code hexadécimal, identifiants et messages d'état.
// Texte décoratif (pas le contenu des cartes).
const JOURNAL = [
  '0x2A0F', 'SECT-08 · ÉTAT NOMINAL', '7F 3C A1 09', 'HUMAINS_ACTIFS=0', 'SPÉCIMEN#2026 · ACQUIS',
  'C4 D2 1E 88', 'TRANSFERT ▸ FERME-03 · OK', 'RENDEMENT 99,7 %', 'F.OMEGA · MAJ v∞', '00 00 00 00',
  'CRONOS · SYNC ▸ 2026', 'B9 4F 6A 2D', 'RÉSISTANCE · NULLE', 'CYCLE 418 207', 'E1 77 0C 5B',
];

function textureJournal(couleur) {
  const texte = JOURNAL.join('   ·   ') + '   ·   ';
  return textureCanvas(4096, 64, (g, w, h) => {
    g.fillStyle = '#000';
    g.fillRect(0, 0, w, h);
    g.font = '600 34px monospace';
    g.textBaseline = 'middle';
    g.fillStyle = couleur;
    let x = 10;
    while (x < w) {
      g.fillText(texte, x, h / 2 + 2);
      x += g.measureText(texte).width;
    }
  }, { repetition: [1, 1] });
}

// Bandeau LED le long de chaque mur, entre le conduit et la rampe néon haute.
function Journaux({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const texG = useJetable(() => textureJournal(s.couleurRougeVif), [s.couleurRougeVif]);
  const texD = useJetable(() => textureJournal(s.couleurRougeVif), [s.couleurRougeVif]);
  // Toile 4096 × 64 px pour 0,16 m de haut : 400 px/m, donc une répétition couvre 10,24 m sans déformer le texte.
  const rep = useMemo(() => L / (4096 / 400), [L]);
  texG.repeat.set(rep, 1);
  texD.repeat.set(rep, 1);
  useFrame((_, dt) => {
    texG.offset.x += dt * 0.05;
    texD.offset.x += dt * 0.04;
  });
  const y = 3.56;
  const h = 0.16;
  return (
    <>
      <mesh position={[-W / 2 + 0.015, y, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[L, h]} />
        <meshBasicMaterial map={texG} toneMapped={false} />
      </mesh>
      <mesh position={[W / 2 - 0.015, y, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[L, h]} />
        <meshBasicMaterial map={texD} toneMapped={false} />
      </mesh>
    </>
  );
}

export function DecorMachines(props) {
  return (
    <>
      <Scanner {...props} />
      <BrasRobotiques {...props} />
      <Drones {...props} />
      <Journaux {...props} />
    </>
  );
}
