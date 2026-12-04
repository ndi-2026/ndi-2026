// Éclairage de 2041–2046 : rampes néon rouges qui respirent ensemble, halos dessinés,
// et la lumière froide de musée que chaque cadre emporte (voir cadre.jsx) pour garder les cartes lisibles.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils.js';

const PERIODE_RESPIRATION = 4; // secondes : toute la salle respire au même rythme

/** Respiration de 0 à 1, commune à toutes les lumières de la salle. */
function respiration(t) {
  return 0.5 + 0.5 * Math.sin((t * 2 * Math.PI) / PERIODE_RESPIRATION);
}

// Dégradé vertical opaque → transparent, coloré : sert de halo autour des néons.
function textureHalo(couleur) {
  return textureCanvas(4, 128, (ctx, l, h) => {
    const g = ctx.createLinearGradient(0, h, 0, 0);
    g.addColorStop(0, couleur);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, l, h);
  });
}

function Neons({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const mats = useRef([]);
  const halos = useRef([]);
  const lampes = useRef([]);
  const texture = useJetable(() => textureHalo(s.couleurRougeVif), [s.couleurRougeVif]);

  useFrame(({ clock }) => {
    const r = respiration(clock.elapsedTime);
    mats.current.forEach((m) => m && (m.emissiveIntensity = 1.6 + 1.6 * r));
    halos.current.forEach((m) => m && (m.opacity = 0.25 + 0.25 * r));
    lampes.current.forEach((l) => l && (l.intensity = 2.5 + 2.5 * r));
  });

  // Deux rampes par mur : au pied et sous la corniche.
  const rampes = [];
  for (const cote of [-1, 1]) for (const bas of [true, false]) rampes.push({ cote, bas });

  // Lampes ponctuelles réparties le long des rampes basses : elles teintent le sol et le pied des murs.
  const zs = useMemo(() => {
    const liste = [];
    for (let z = L / 2 - 2; z > -L / 2; z -= 4) liste.push(z);
    return liste;
  }, [L]);

  let iMat = 0;
  let iHalo = 0;
  let iLampe = 0;
  return (
    <group>
      {rampes.map(({ cote, bas }) => {
        const x = cote * (W / 2 - 0.04);
        const y = bas ? 0.12 : H - 0.15;
        const hHalo = bas ? 0.9 : 0.7;
        const im = iMat++;
        const ih = iHalo++;
        return (
          <group key={`${cote}${bas}`}>
            {/* Le tube néon. */}
            <mesh position={[x, y, 0]}>
              <boxGeometry args={[0.05, 0.04, L]} />
              <meshStandardMaterial ref={(m) => (mats.current[im] = m)} color="#000" emissive={s.couleurRougeVif} toneMapped={false} />
            </mesh>
            {/* Halo dessiné sur le mur : monte depuis la rampe basse, descend depuis la rampe haute. */}
            <mesh position={[cote * (W / 2 - 0.01), bas ? y + hHalo / 2 : y - hHalo / 2, 0]}
              rotation={[bas ? 0 : Math.PI, -cote * Math.PI / 2, 0]}>
              <planeGeometry args={[L, hHalo]} />
              <meshBasicMaterial ref={(m) => (halos.current[ih] = m)} map={texture} transparent depthWrite={false}
                blending={THREE.AdditiveBlending} toneMapped={false} />
            </mesh>
          </group>
        );
      })}
      {[-1, 1].map((cote) => zs.map((z) => {
        const il = iLampe++;
        return (
          <pointLight key={`${cote}${z}`} ref={(l) => (lampes.current[il] = l)}
            position={[cote * (W / 2 - 0.4), 0.3, z]} color={s.couleurRougeVif} distance={5} decay={2} />
        );
      }))}
    </group>
  );
}

export function Eclairage(props) {
  const s = props.style;
  return (
    <>
      {/* Fond rouge sombre de l'ambiance. */}
      <hemisphereLight args={[s.couleurRougeVif, '#2a0000', 2]} />
      <ambientLight color={s.couleurRegime} intensity={0.8} />
      <Neons {...props} />
    </>
  );
}

// Lumière froide de musée : un projecteur blanc acier au-dessus de chaque cadre, dirigé sur la toile.
export function LumiereCadre({ style: s }) {
  const cible = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      <primitive object={cible} position={[0, -0.1, 0]} />
      <spotLight position={[0, 1.4, 1.5]} target={cible} color={s.couleurLumiereCadre}
        intensity={14} angle={0.5} penumbra={0.7} distance={5} decay={2} />
    </>
  );
}
