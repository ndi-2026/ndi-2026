// Cadre de 2041–2046 : vitrine de spécimen. Chaque carte devient une pièce de la collection de Fable Omega :
// caisson d'acier sombre, carte au fond, vitre devant, joint lumineux discret, plaque d'inventaire.
// Au survol, une ligne laser rouge balaie la carte, comme le scanner du couloir.
// Dessiné à l'origine, face à +z ; le moteur place l'origine à 6 cm du mur.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { texteTexture, useJetable } from '../../moteur/outils.js';
import { LumiereCadre } from './eclairage.jsx';

const TOILE = { l: 1.6, h: 1.2 };
const CAISSON = { l: 1.9, h: 1.5, profondeur: 0.2, arriere: -0.06 }; // le fond du caisson touche le mur
const BORD = 0.1;   // épaisseur des montants autour de la vitre
const DUREE_SCAN = 1.4; // secondes pour un balayage de haut en bas

function Montants({ style: s }) {
  const { l, h, profondeur, arriere } = CAISSON;
  const zc = arriere + profondeur / 2;
  const acier = <meshStandardMaterial color="#2e2e34" metalness={0.3} roughness={0.35} />;
  return (
    <group>
      {/* Fond du caisson. */}
      <mesh position-z={arriere + 0.005}>
        <boxGeometry args={[l, h, 0.01]} />
        <meshStandardMaterial color="#0e0e12" roughness={0.8} />
      </mesh>
      {/* Quatre montants. */}
      <mesh position={[0, h / 2 - BORD / 2, zc]}><boxGeometry args={[l, BORD, profondeur]} />{acier}</mesh>
      <mesh position={[0, -h / 2 + BORD / 2, zc]}><boxGeometry args={[l, BORD, profondeur]} />{acier}</mesh>
      <mesh position={[-l / 2 + BORD / 2, 0, zc]}><boxGeometry args={[BORD, h - 2 * BORD, profondeur]} />{acier}</mesh>
      <mesh position={[l / 2 - BORD / 2, 0, zc]}><boxGeometry args={[BORD, h - 2 * BORD, profondeur]} />{acier}</mesh>
      {/* Joint lumineux discret autour de la vitre. */}
      {[
        [0, h / 2 - BORD, l - 2 * BORD, 0.012], [0, -h / 2 + BORD, l - 2 * BORD, 0.012],
      ].map(([x, y, lg, ep], i) => (
        <mesh key={i} position={[x, y, arriere + profondeur + 0.001]}>
          <planeGeometry args={[lg, ep]} />
          <meshStandardMaterial color="#000" emissive={s.couleurRegime} emissiveIntensity={1.2} toneMapped={false} />
        </mesh>
      ))}
      {/* Rivets aux coins. */}
      {[[-1, 1], [1, 1], [-1, -1], [1, -1]].map(([cx, cy]) => (
        <mesh key={`${cx}${cy}`} position={[cx * (l / 2 - BORD / 2), cy * (h / 2 - BORD / 2), arriere + profondeur + 0.004]}>
          <circleGeometry args={[0.014, 10]} />
          <meshStandardMaterial color="#8a8a94" metalness={0.3} roughness={0.3} />
        </mesh>
      ))}
    </group>
  );
}

function Scan({ actif, style: s }) {
  const ligne = useRef();
  const debut = useRef(0);
  useFrame(({ clock }) => {
    const m = ligne.current;
    if (!m) return;
    if (!actif) { m.visible = false; debut.current = clock.elapsedTime; return; }
    m.visible = true;
    const k = ((clock.elapsedTime - debut.current) / DUREE_SCAN) % 1;
    m.position.y = TOILE.h / 2 - k * TOILE.h;
  });
  return (
    <group ref={ligne} visible={false}>
      <mesh position-z={CAISSON.arriere + 0.025}>
        <planeGeometry args={[TOILE.l, 0.012]} />
        <meshBasicMaterial color={s.couleurRougeVif} toneMapped={false} />
      </mesh>
      {/* Traîne lumineuse au-dessus de la ligne. */}
      <mesh position={[0, 0.05, CAISSON.arriere + 0.024]}>
        <planeGeometry args={[TOILE.l, 0.1]} />
        <meshBasicMaterial color={s.couleurRougeVif} transparent opacity={0.18} depthWrite={false}
          blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

export function Cadre(props) {
  const { oeuvre, texture, survol, style: s } = props;
  const { h, profondeur, arriere } = CAISSON;
  // Numéro d'inventaire : les chiffres de fin de l'identifiant (les cartes de test ont des id texte).
  const numero = (String(oeuvre?.id ?? '').match(/\d+$/)?.[0] ?? '0').padStart(2, '0');
  const plaque = useJetable(() => texteTexture(`PIÈCE 08-${numero} · COLLECTION F.Ω`, {
    largeur: 512, hauteur: 64, couleur: s.couleurTexte, fond: '#0b0b0f', police: '600 26px monospace',
  }), [numero, s.couleurTexte]);
  return (
    <group>
      <Montants style={s} />
      {/* La carte, au fond de la vitrine. */}
      <mesh position-z={arriere + 0.02}>
        <planeGeometry args={[TOILE.l, TOILE.h]} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.35} roughness={0.85} />
      </mesh>
      <Scan actif={survol} style={s} />
      {/* Vitre. */}
      <mesh position-z={arriere + profondeur - 0.02}>
        <planeGeometry args={[TOILE.l + 0.1, TOILE.h + 0.1]} />
        <meshStandardMaterial color="#c8d4e0" transparent opacity={survol ? 0.05 : 0.1} metalness={0.3} roughness={0.05}
          depthWrite={false} />
      </mesh>
      {/* Plaque d'inventaire sous la vitrine. */}
      <mesh position={[0, -h / 2 - 0.08, arriere + 0.012]}>
        <planeGeometry args={[0.8, 0.1]} />
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
      <LumiereCadre {...props} />
    </group>
  );
}
