// 2021–2025 : porte vitrée coulissante, deux vantaux dans un châssis en aluminium.
// Derrière le verre, une lumière blanche et irisée : le couloir suivant, déjà « là ».
// Une bande sablée à hauteur des yeux porte l'indication (et signale le verre, comme dans un vrai bâtiment).
// Au survol, les vantaux s'écartent un peu et la lumière derrière s'intensifie.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE } from './canvas';

const LARGEUR = 1.8;       // passage vitré
const HAUTEUR = 2.7;
const CHASSIS = 0.09;      // largeur des montants : les vantaux glissent dessous à l'ouverture
const BANDE = { y: 1.45, hauteur: 0.24 }; // bande sablée (centre, hauteur), en m depuis le sol
const ECART = 0.075;       // ouverture de chaque vantail au survol (reste caché sous le montant)

// Ce qu'on voit à travers le verre : un couloir blanc qui file vers une lumière irisée.
function dessinAuDela(irise) {
  return (g, w, h) => {
    g.fillStyle = '#f4f3fa';
    g.fillRect(0, 0, w, h);
    const fx = w / 2, fy = h * 0.42; // point de fuite
    // Halo irisé au fond.
    irise.forEach((c, i) => {
      const d = g.createRadialGradient(fx + (i - 1) * w * 0.12, fy, 0, fx + (i - 1) * w * 0.12, fy, w * 0.55);
      d.addColorStop(0, c + '80');
      d.addColorStop(1, c + '00');
      g.fillStyle = d;
      g.fillRect(0, 0, w, h);
    });
    const coeur = g.createRadialGradient(fx, fy, 0, fx, fy, w * 0.3);
    coeur.addColorStop(0, '#ffffff');
    coeur.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = coeur;
    g.fillRect(0, 0, w, h);
    // Lignes de fuite douces : murs, sol, plafond du couloir suivant.
    g.strokeStyle = 'rgba(123,92,255,0.18)';
    g.lineWidth = 3;
    for (const [x, y] of [[0, 0], [w, 0], [0, h], [w, h]]) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(fx, fy); g.stroke();
    }
    g.strokeRect(fx - w * 0.12, fy - h * 0.09, w * 0.24, h * 0.18);
  };
}

// Bande sablée : blanc laiteux, texte gravé (plus transparent).
function dessinBande(texte, couleur) {
  return (g, w, h) => {
    g.fillStyle = 'rgba(255,255,255,0.82)';
    g.fillRect(0, 0, w, h);
    g.fillStyle = couleur;
    g.font = `700 ${Math.round(h * 0.5)}px ${POLICE}`;
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(texte, w / 2, h / 2 + 2);
  };
}

function Vantail({ cote, matVerre, matAlu, texBande, ouverture }) {
  const ref = useRef();
  const l = LARGEUR / 2;
  useFrame((_, dt) => {
    const cible = cote * (l / 2 + ouverture.current);
    ref.current.position.x += (cible - ref.current.position.x) * Math.min(1, dt * 8);
  });
  return (
    <group ref={ref} position-x={cote * l / 2}>
      <mesh position={[0, HAUTEUR / 2, 0.05]} material={matVerre}>
        <boxGeometry args={[l - 0.01, HAUTEUR - 0.02, 0.012]} />
      </mesh>
      {/* Bande sablée : la moitié du texte sur chaque vantail (texture décalée). */}
      <mesh position={[0, BANDE.y, 0.057]}>
        <planeGeometry args={[l - 0.01, BANDE.hauteur]} />
        <meshBasicMaterial map={texBande} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Profil vertical au bord intérieur (là où les vantaux se rejoignent). */}
      <mesh position={[-cote * (l / 2 - 0.012), HAUTEUR / 2, 0.05]} material={matAlu}>
        <boxGeometry args={[0.024, HAUTEUR - 0.02, 0.03]} />
      </mesh>
    </group>
  );
}

export function Porte({ actif, survol, style: s }) {
  const texte = actif ? 'SECTION SUIVANTE  →' : 'FIN DU COULOIR';
  const texAuDela = useJetable(() => textureCanvas(360, 540, dessinAuDela(s.irise)), [s.irise]);
  // Une texture de bande par vantail : chacun affiche sa moitié (offset), le texte reste lisible porte fermée.
  const texBandes = useJetable(() => [0, 0.5].map((dx) => {
    const t = textureCanvas(1024, 96, dessinBande(texte, s.couleurTexte));
    t.repeat.set(0.5, 1);
    t.offset.set(dx, 0);
    t.anisotropy = 8;
    return t;
  }), [texte, s]);
  const matAuDela = useJetable(() => new THREE.MeshBasicMaterial({ map: texAuDela, toneMapped: false }), [texAuDela]);
  const matVerre = useJetable(() => new THREE.MeshPhysicalMaterial({
    color: '#dfe6f5', transparent: true, opacity: 0.28, roughness: 0.05, metalness: 0,
    clearcoat: 1, clearcoatRoughness: 0.05, depthWrite: false,
  }), []);
  const matAlu = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, metalness: 0.75, roughness: 0.3 }), [s]);
  const ouverture = useRef(0);
  ouverture.current = survol && actif ? ECART : 0;

  // La lumière de l'autre côté s'intensifie au survol.
  matAuDela.color.set(survol && actif ? '#ffffff' : '#e9e7f2');

  const lt = LARGEUR + CHASSIS * 2;
  return (
    <group>
      {/* L'au-delà, posé contre le mur. */}
      <mesh position={[0, HAUTEUR / 2, 0.004]} material={matAuDela}>
        <planeGeometry args={[LARGEUR, HAUTEUR]} />
      </mesh>
      {/* Châssis : montants et traverse haute (le seuil est au sol). */}
      {[
        [-(LARGEUR + CHASSIS) / 2, HAUTEUR / 2, CHASSIS, HAUTEUR + CHASSIS],
        [(LARGEUR + CHASSIS) / 2, HAUTEUR / 2, CHASSIS, HAUTEUR + CHASSIS],
        [0, HAUTEUR + CHASSIS / 2, lt, CHASSIS],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.04]} material={matAlu}>
          <boxGeometry args={[w, h, 0.08]} />
        </mesh>
      ))}
      <mesh position={[0, 0.005, 0.04]} material={matAlu}>
        <boxGeometry args={[lt, 0.01, 0.08]} />
      </mesh>
      {[-1, 1].map((cote, i) => (
        <Vantail key={cote} cote={cote} matVerre={matVerre} matAlu={matAlu} texBande={texBandes[i]} ouverture={ouverture} />
      ))}
    </group>
  );
}
