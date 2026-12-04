// 2016–2020 : décor du « musée instagrammable ».
// Néons cursifs qui grésillent, ring lights qui filment le joueur (point REC),
// compteurs de likes qui montent tout seuls, ballons métallisés, confettis au sol.
// Les cadres occupent les murs entre 1,2 et 2,4 m de haut, de z 1,9 à z -4 :
// néons et ballons restent au-dessus, ring lights dans les coins près de la porte.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { hasard, useCompteurLikes } from './likes';

const POLICE_CURSIVE = '"Segoe Script", "Brush Script MT", "Snell Roundhand", cursive';

/* ------------------------------------------------------------------ néons */

function dessinNeon(texte, couleur) {
  return (g, w, h) => {
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    g.font = `bold ${Math.round(h * 0.5)}px ${POLICE_CURSIVE}`;
    // Halo en plusieurs passes, puis tube clair au centre.
    g.shadowColor = couleur;
    for (const flou of [40, 24, 12]) {
      g.shadowBlur = flou;
      g.fillStyle = couleur;
      g.fillText(texte, w / 2, h / 2);
    }
    g.shadowBlur = 6;
    g.fillStyle = '#ffe3ef';
    g.fillText(texte, w / 2, h / 2);
  };
}

// Néon contre un mur long. `cote` : -1 mur gauche, 1 mur droit.
function Neon({ cote, z, y, ...props }) {
  return <TubeNeon position={[cote * (3 - 0.03), y, z]} rotation-y={-cote * Math.PI / 2} {...props} />;
}

// Néon contre le mur du fond, face à l'entrée.
function NeonFond({ x, y, z, ...props }) {
  return <TubeNeon position={[x, y, z]} {...props} />;
}

// Halo rond, dégradé vers le transparent : la lueur du néon sur le mur, dessinée (sans vraie lumière : perf).
function dessinHaloNeon(g, w, h) {
  // Sert d'alphaMap (canal vert) : blanc au centre, noir opaque au bord.
  const d = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
  d.addColorStop(0, '#e6e6e6');
  d.addColorStop(0.45, '#4d4d4d');
  d.addColorStop(1, '#000');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
}

function TubeNeon({ texte, largeur = 2.2, couleur, graine, ...groupe }) {
  const mat = useNeon(texte, couleur);
  const texHalo = useJetable(() => textureCanvas(64, 64, dessinHaloNeon), []);
  const matHalo = useJetable(() => new THREE.MeshBasicMaterial({
    color: couleur, alphaMap: texHalo, transparent: true, opacity: 0.3,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [couleur, texHalo]);
  // Grésillement : la plupart du temps allumé, parfois quelques clignotements rapides.
  const etat = useRef({ prochain: 2 + graine * 3, fin: 0 });
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const e = etat.current;
    if (t > e.prochain) { e.fin = t + 0.35; e.prochain = t + 4 + ((graine * 7.3 + t) % 6); }
    const eteint = t < e.fin && Math.sin(t * 90) > 0;
    mat.opacity = eteint ? 0.35 : 1;
    matHalo.opacity = eteint ? 0.08 : 0.3;
  });
  return (
    <group {...groupe}>
      <mesh material={mat}>
        <planeGeometry args={[largeur, largeur / 4]} />
      </mesh>
      {/* Reflet rose sur le mur autour du néon. */}
      <mesh material={matHalo} position-z={-0.01} scale={[largeur * 1.3, largeur * 0.75, 1]} raycast={() => null}>
        <planeGeometry />
      </mesh>
    </group>
  );
}

export function useNeon(texte, couleur) {
  const tex = useJetable(() => textureCanvas(1024, 256, dessinNeon(texte, couleur)), [texte, couleur]);
  const mat = useJetable(
    () => new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false, fog: false }),
    [tex],
  );
  return mat;
}

/* ------------------------------------------------------------------ ring lights */

function Trepied({ hauteur }) {
  // Trois pieds du haut du trépied jusqu'au sol, plus le mât.
  const pieds = useMemo(() => {
    const haut = new THREE.Vector3(0, hauteur * 0.6, 0);
    return [0, 1, 2].map((i) => {
      const a = (i / 3) * Math.PI * 2 + Math.PI / 6;
      const pied = new THREE.Vector3(Math.cos(a) * 0.35, 0, Math.sin(a) * 0.35);
      const dir = new THREE.Vector3().subVectors(haut, pied);
      return {
        pos: pied.clone().addScaledVector(dir, 0.5),
        quat: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.clone().normalize()),
        long: dir.length(),
      };
    });
  }, [hauteur]);
  return (
    <group>
      {pieds.map((p, i) => (
        <mesh key={i} position={p.pos} quaternion={p.quat}>
          <cylinderGeometry args={[0.012, 0.012, p.long, 6]} />
          <meshStandardMaterial color="#2b2b2e" roughness={0.4} metalness={0.5} />
        </mesh>
      ))}
      <mesh position-y={hauteur * 0.8}>
        <cylinderGeometry args={[0.015, 0.015, hauteur * 0.4, 6]} />
        <meshStandardMaterial color="#2b2b2e" roughness={0.4} metalness={0.5} />
      </mesh>
    </group>
  );
}

// Ring light sur trépied, tournée vers le point de vue de départ, avec un téléphone qui filme.
function RingLight({ position, cible }) {
  const rec = useRef();
  const angle = Math.atan2(cible[0] - position[0], cible[2] - position[2]);
  useFrame(({ clock }) => {
    if (rec.current) rec.current.visible = Math.floor(clock.elapsedTime * 1.2) % 2 === 0;
  });
  const H = 1.7;
  return (
    <group position={position} rotation-y={angle}>
      <Trepied hauteur={H} />
      <group position-y={H}>
        <mesh>
          <torusGeometry args={[0.28, 0.035, 12, 48]} />
          <meshBasicMaterial color="#fff6f8" toneMapped={false} fog={false} />
        </mesh>
        {/* Téléphone au centre de l'anneau, écran vers le joueur. */}
        <mesh position-z={0.01}>
          <boxGeometry args={[0.08, 0.16, 0.012]} />
          <meshStandardMaterial color="#111114" roughness={0.2} metalness={0.3} />
        </mesh>
        <mesh ref={rec} position={[0.022, 0.06, 0.018]}>
          <circleGeometry args={[0.009, 12]} />
          <meshBasicMaterial color="#ff2a2a" toneMapped={false} />
        </mesh>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ compteurs de likes */

function dessinLikes(couleur) {
  return (g, w, h, nombre) => {
    const r = h * 0.35;
    // Bulle arrondie avec une petite pointe en bas, façon notification.
    g.fillStyle = couleur;
    g.beginPath();
    g.roundRect(4, 4, w - 8, h * 0.78, r);
    g.moveTo(w / 2 - 14, h * 0.78);
    g.lineTo(w / 2, h - 4);
    g.lineTo(w / 2 + 14, h * 0.78);
    g.fill();
    g.fillStyle = '#ffffff';
    g.textBaseline = 'middle';
    g.font = `bold ${Math.round(h * 0.42)}px system-ui, sans-serif`;
    const texte = `♥ ${nombre.toLocaleString('fr-FR')}`;
    g.textAlign = 'center';
    g.fillText(texte, w / 2, h * 0.41);
  };
}

// Compteur qui flotte et monte tout seul : quelqu'un, quelque part, « aime » ce que tu regardes.
function CompteurLikes({ position, cible, couleur, graine }) {
  const dessin = useMemo(() => dessinLikes(couleur), [couleur]);
  const tex = useCompteurLikes({ graine, largeur: 320, hauteur: 120, dessin });
  const groupe = useRef();
  const angle = Math.atan2(cible[0] - position[0], cible[2] - position[2]);
  useFrame(({ clock }) => {
    if (groupe.current) groupe.current.position.y = position[1] + Math.sin(clock.elapsedTime * 1.3 + graine) * 0.04;
  });
  return (
    <group ref={groupe} position={position} rotation-y={angle}>
      <mesh>
        <planeGeometry args={[0.64, 0.24]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ ballons */

const COULEURS_BALLONS = ['#e8b4a6', '#d4a95a', '#ff7fb0', '#9ed8c6', '#f6c9d6'];

// Grappe de ballons métallisés qui flottent sous le plafond, ficelles pendantes.
function Ballons({ position, nombre = 5, graine }) {
  const ballons = useMemo(() => {
    const r = hasard(graine);
    return Array.from({ length: nombre }, (_, i) => ({
      decalage: [(r() - 0.5) * 0.7, (r() - 0.5) * 0.3, (r() - 0.5) * 0.7],
      couleur: COULEURS_BALLONS[Math.floor(r() * COULEURS_BALLONS.length)],
      phase: r() * Math.PI * 2,
      ficelle: 0.4 + r() * 0.25,
      cle: i,
    }));
  }, [nombre, graine]);
  const refs = useRef([]);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    ballons.forEach((b, i) => {
      const m = refs.current[i];
      if (!m) return;
      m.position.y = b.decalage[1] + Math.sin(t * 0.7 + b.phase) * 0.05;
      m.rotation.z = Math.sin(t * 0.5 + b.phase) * 0.06;
    });
  });
  return (
    <group position={position}>
      {ballons.map((b, i) => (
        <group key={b.cle} ref={(m) => { refs.current[i] = m; }} position={b.decalage}>
          <mesh scale={[1, 1.18, 1]}>
            <sphereGeometry args={[0.17, 24, 16]} />
            <meshStandardMaterial color={b.couleur} metalness={0.35} roughness={0.22} emissive={b.couleur} emissiveIntensity={0.12} />
          </mesh>
          <mesh position-y={-0.2 - b.ficelle / 2}>
            <cylinderGeometry args={[0.003, 0.003, b.ficelle, 4]} />
            <meshBasicMaterial color="#fdf3f5" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ confettis */

function Confettis({ dims, couleurs, nombre = 450 }) {
  const ref = useRef();
  const geo = useJetable(() => new THREE.PlaneGeometry(0.05, 0.028), []);
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ roughness: 0.5, side: THREE.DoubleSide }), []);
  useEffect(() => {
    const m = ref.current;
    const r = hasard(2018);
    const o = new THREE.Object3D();
    const c = new THREE.Color();
    const demiL = dims.largeur / 2 - 0.08, demiLong = dims.longueur / 2 - 0.1;
    for (let i = 0; i < nombre; i++) {
      // Plus de confettis le long des murs, comme poussés par les visiteurs.
      const x = r() < 0.45
        ? (r() < 0.5 ? -1 : 1) * (demiL - r() * 0.6)
        : (r() * 2 - 1) * demiL;
      o.position.set(x, 0.003 + r() * 0.002, (r() * 2 - 1) * demiLong);
      o.rotation.set(-Math.PI / 2, 0, r() * Math.PI * 2);
      o.updateMatrix();
      m.setMatrixAt(i, o.matrix);
      m.setColorAt(i, c.set(couleurs[Math.floor(r() * couleurs.length)]));
    }
    m.instanceMatrix.needsUpdate = true;
    if (m.instanceColor) m.instanceColor.needsUpdate = true;
  }, [dims, couleurs, nombre]);
  return <instancedMesh ref={ref} args={[geo, mat, nombre]} raycast={() => null} />;
}

/* ------------------------------------------------------------------ assemblage */

export function Decor({ dims, style: s }) {
  const { longueur: L } = dims;
  const fond = -L / 2;
  const vueDepart = [0, 1.6, L / 2 - 0.6];
  const couleursConfettis = useMemo(
    () => [s.couleurNeon, s.couleurOr, s.couleurMenthe, s.couleurCorail, '#ffffff', '#f6c9d6'],
    [s],
  );
  return (
    <>
      {/* Brume claire « filtre photo » : adoucit le fond du couloir sans l'assombrir. */}
      <fog attach="fog" args={[s.couleurFond, 7, L + 10]} />

      {/* Néons sur les murs longs, au-dessus des cadres, à mi-couloir pour rester lisibles. */}
      <Neon texte="but first, selfie" cote={-1} z={0.3} y={3.1} largeur={2.6} couleur={s.couleurNeon} graine={0.1} />
      <Neon texte="good vibes only" cote={1} z={-0.8} y={3.1} largeur={2.6} couleur="#ff7fc4" graine={0.35} />
      {/* Néons sur le mur à selfie, de part et d'autre de l'arche, face au joueur. */}
      <NeonFond texte="#nofilter" x={-2.15} y={3.3} z={fond + 0.03} largeur={1.4} couleur={s.couleurNeon} graine={0.6} />
      <NeonFond texte="♡" x={2.15} y={3.3} z={fond + 0.03} largeur={1.1} couleur="#ff7fc4" graine={0.85} />

      {/* Ring lights dans les coins près de la porte, braquées sur le joueur. */}
      <RingLight position={[-2.2, 0, fond + 1.4]} cible={vueDepart} />
      <RingLight position={[2.2, 0, fond + 1.4]} cible={vueDepart} />
      <CompteurLikes position={[-2.2, 2.25, fond + 1.4]} cible={vueDepart} couleur={s.couleurNeon} graine={7} />
      <CompteurLikes position={[2.2, 2.25, fond + 1.4]} cible={vueDepart} couleur={s.couleurNeon} graine={13} />

      {/* Grappes de ballons sous le plafond, à l'écart des lampes. */}
      <Ballons position={[-1.5, 3.4, -0.8]} nombre={6} graine={3} />
      <Ballons position={[1.5, 3.45, -1.1]} nombre={5} graine={11} />

      <Confettis dims={dims} couleurs={couleursConfettis} />
    </>
  );
}
