// 2041–2046 : dystopie. EXEMPLE COMPLET : rendu « propre » mais décor oppressant.
// - matériaux métalliques, néons rouges qui pulsent (animation avec useFrame)
// - « yeux » de surveillance au plafond
// - éclairage propre à la section
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const style = {
  resolution: 1,
  couleurFond: '#050506',
  couleurMurs: '#111317',
  couleurSol: '#0b0c0f',
  couleurPlafond: '#08090b',
  couleurCadre: '#0a0a0a',
};

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const mat = <meshStandardMaterial color={s.couleurMurs} metalness={0.8} roughness={0.35} />;
  return (
    <group>
      <mesh position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2}><planeGeometry args={[L, H]} />{mat}</mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2}><planeGeometry args={[L, H]} />{mat}</mesh>
      <mesh position={[0, H / 2, -L / 2]}><planeGeometry args={[W, H]} />{mat}</mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
      <meshStandardMaterial color={s.couleurSol} metalness={0.9} roughness={0.2} />
    </mesh>
  );
}

function Eclairage({ dims }) {
  const lampes = useRef([]);
  useFrame(({ clock }) => {
    const p = 0.75 + Math.sin(clock.elapsedTime * 2) * 0.25;
    lampes.current.forEach((l) => l && (l.intensity = 6 * p));
  });
  const zs = [];
  for (let z = dims.longueur / 2 - 3; z > -dims.longueur / 2; z -= 4) zs.push(z);
  return (
    <>
      <ambientLight intensity={0.12} />
      <hemisphereLight args={['#9fb4ff', '#200000', 0.25]} />
      {zs.map((z, i) => (
        <pointLight key={z} ref={(l) => (lampes.current[i] = l)} position={[0, 0.4, z]} color="#ff2a2a" decay={2} />
      ))}
    </>
  );
}

function Neons({ dims }) {
  const mats = useRef([]);
  useFrame(({ clock }) => {
    const p = 2 + Math.sin(clock.elapsedTime * 2) * 1;
    mats.current.forEach((m) => m && (m.emissiveIntensity = p));
  });
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const bandes = [];
  for (const cote of [-1, 1]) for (const y of [0.25, H - 0.25]) bandes.push([cote * (W / 2 - 0.03), y]);
  return bandes.map(([x, y], i) => (
    <mesh key={i} position={[x, y, 0]}>
      <boxGeometry args={[0.04, 0.05, L]} />
      <meshStandardMaterial ref={(m) => (mats.current[i] = m)} color="#000" emissive="#ff1e1e" toneMapped={false} />
    </mesh>
  ));
}

function Yeux({ dims }) {
  const groupe = useRef();
  useFrame(({ camera }) => groupe.current?.children.forEach((o) => o.lookAt(camera.position)));
  const zs = [];
  for (let z = dims.longueur / 2 - 2; z > -dims.longueur / 2 + 1; z -= 3.5) zs.push(z);
  return (
    <group ref={groupe}>
      {zs.map((z) => (
        <group key={z} position={[0, dims.hauteur - 0.35, z]}>
          <mesh><sphereGeometry args={[0.22, 32, 16]} /><meshStandardMaterial color="#1a1a1a" metalness={1} roughness={0.2} /></mesh>
          <mesh position-z={0.2}><circleGeometry args={[0.07, 24]} /><meshBasicMaterial color="#ff2020" toneMapped={false} /></mesh>
        </group>
      ))}
    </group>
  );
}

function Decor(props) {
  return (
    <>
      <fog attach="fog" args={['#050506', 4, props.dims.longueur + 2]} />
      <Neons {...props} />
      <Yeux {...props} />
    </>
  );
}

// Cadre sobre, liseré rouge lumineux.
function Cadre({ texture, survol }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.8, 1.4, 0.06]} />
        <meshStandardMaterial color="#050505" metalness={0.9} roughness={0.3}
          emissive="#ff1e1e" emissiveIntensity={survol ? 0.6 : 0.15} toneMapped={false} />
      </mesh>
      <mesh position-z={0.031}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

export default { style, Murs, Sol, Eclairage, Decor, Cadre };
