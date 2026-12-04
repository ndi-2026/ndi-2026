// Cadre de la salle IX : la carte posée à plat sur le pupitre. Pas de cadre doré, pas de vitrine :
// une fine plaque de métal noir qui porte l'image, rien d'autre. Au survol, un liseré blanc s'allume
// autour de l'image et la carte se soulève à peine.
// Dessiné à l'origine, face à +z, centré (contrat du moteur). Taille pensée pour le plateau du pupitre.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

// Les images des cartes sont en 4:3.
export const CARTE = { l: 0.8, h: 0.6 };
const MARGE = 0.02;        // bord de la plaque autour de l'image
const EPAISSEUR = 0.008;
const LISERE = 0.006;      // épaisseur du liseré de survol

function Lisere({ couleur }) {
  const { l, h } = CARTE;
  const L = l + LISERE * 2;
  const H = h + LISERE * 2;
  const bandes = [
    [0, H / 2 - LISERE / 2, L, LISERE],
    [0, -H / 2 + LISERE / 2, L, LISERE],
    [-L / 2 + LISERE / 2, 0, LISERE, h],
    [L / 2 - LISERE / 2, 0, LISERE, h],
  ];
  return bandes.map(([x, y, w, hh], i) => (
    <mesh key={i} position={[x, y, 0]}>
      <planeGeometry args={[w, hh]} />
      <meshBasicMaterial color={couleur} transparent opacity={0} depthWrite={false} toneMapped={false} />
    </mesh>
  ));
}

export function Cadre({ texture, survol, style }) {
  const groupe = useRef();
  const lisere = useRef();
  const k = useRef(0);   // 0 → 1 au survol, lissé

  useFrame((_, dt) => {
    k.current += ((survol ? 1 : 0) - k.current) * Math.min(1, dt * 8);
    groupe.current.position.z = 0.012 * k.current;
    lisere.current.children.forEach((m) => { m.material.opacity = k.current * 0.9; });
  });

  const { l, h } = CARTE;
  return (
    <group ref={groupe}>
      {/* Plaque de métal noir. */}
      <mesh position-z={-EPAISSEUR / 2}>
        <boxGeometry args={[l + MARGE * 2, h + MARGE * 2, EPAISSEUR]} />
        <meshStandardMaterial color={style.couleurPupitre} metalness={0.35} roughness={0.38} />
      </mesh>
      {/* L'image, non éclairée : le projecteur la brûlerait. Elle garde ses couleurs, à peine adoucies. */}
      <mesh position-z={0.001}>
        <planeGeometry args={[l, h]} />
        <meshBasicMaterial map={texture} color="#e8e8e8" />
      </mesh>
      {/* Liseré blanc du survol. */}
      <group ref={lisere} position-z={0.002}>
        <Lisere couleur={style.couleurProjecteur} />
      </group>
    </group>
  );
}
