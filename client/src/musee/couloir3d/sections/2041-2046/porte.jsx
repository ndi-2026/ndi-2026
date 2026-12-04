// 2041–2046 : la porte de l'Œil, vers la salle finale.
// Deux battants d'acier noirci qui portent l'emblème de Fable Omega coupé en deux, un chambranle
// d'acier liseré de rouge, et l'Œil (décor) posé au-dessus comme une clé de voûte.
// Au survol, la jointure s'embrase et les battants s'écartent en leur centre sur une lumière rouge :
// on entre « chez lui ». Rien de la salle finale n'est montré.
// Tant qu'il n'y a pas de section suivante (actif = false), la porte reste scellée : « VERROUILLÉ » (avec le
// compteur de cartes du site s'il est donné : « VERROUILLÉ 21/28 »).
// Dessinée au sol, face à +z ; le moteur la place contre le mur du fond.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { textureCanvas, texteTexture, useJetable } from '../../moteur/outils.js';
import { dessinerEmbleme } from './embleme.js';

const LARGEUR = 2.2;     // deux battants de 1,1 m ; les bannières commencent à x = ±1,35
const HAUTEUR = 2.83;    // passage ; le linteau monte jusqu'au bas de l'Œil (≈ 3,05 m)
const MONTANT = 0.12;
const LINTEAU = 0.22;   // assez haut pour porter la plaque d'état
const SAILLIE = 0.14;
const OUVERTURE = 0.07;  // écart de chaque battant au survol

// Les deux battants côte à côte, dessinés d'un seul tenant (l'emblème est coupé par la jointure).
function dessinBattants(rouge) {
  return (g, w, h) => {
    g.fillStyle = '#5a5a64';
    g.fillRect(0, 0, w, h);
    // Panneaux verticaux en relief.
    for (let i = 0; i < 6; i++) {
      const x = (w / 6) * i;
      g.fillStyle = 'rgba(255,255,255,0.07)';
      g.fillRect(x + 6, 10, w / 6 - 12, h - 20);
      g.fillStyle = 'rgba(0,0,0,0.5)';
      g.fillRect(x, 0, 3, h);
    }
    // Bandes horizontales de renfort.
    g.fillStyle = '#2a2a30';
    for (const y of [0.18, 0.82]) g.fillRect(0, h * y, w, 14);
    // Emblème au centre, à hauteur d'œil, coupé par la jointure.
    dessinerEmbleme(g, w / 2, h * 0.42, w * 0.2, { trait: '#141418', pupille: rouge, fondPupille: '#0b0b0f' });
  };
}

function Battant({ cote, texture, refBattant }) {
  const l = LARGEUR / 2;
  return (
    <group ref={refBattant}>
      <mesh position={[cote * l / 2, HAUTEUR / 2, 0.04]}>
        <boxGeometry args={[l, HAUTEUR, 0.06]} />
        <meshStandardMaterial attach="material-0" color="#1c1c22" />
        <meshStandardMaterial attach="material-1" color="#1c1c22" />
        <meshStandardMaterial attach="material-2" color="#1c1c22" />
        <meshStandardMaterial attach="material-3" color="#1c1c22" />
        <meshStandardMaterial attach="material-4" map={texture} metalness={0.15} roughness={0.4} />
        <meshStandardMaterial attach="material-5" color="#1c1c22" />
      </mesh>
    </group>
  );
}

export function Porte({ actif, survol, compteur, style: s }) {
  const gauche = useRef();
  const droite = useRef();
  const jointure = useRef();
  const fond = useRef();
  const ouverture = useRef(0);

  // Une texture par battant, chacune lit sa moitié de la même toile.
  const texG = useJetable(() => {
    const t = textureCanvas(1024, 1372, dessinBattants(s.couleurRougeVif));
    t.repeat.set(0.5, 1);
    return t;
  }, [s.couleurRougeVif]);
  const texD = useJetable(() => {
    const t = texG.clone();
    t.offset.set(0.5, 0);
    t.needsUpdate = true;
    return t;
  }, [texG]);
  // Verrouillée avec un compteur (site) : « VERROUILLÉ 21/28 ».
  const plaque = useJetable(() => texteTexture(actif ? 'ACCÈS AUTORISÉ ▸' : compteur ? `VERROUILLÉ ${compteur}` : 'VERROUILLÉ', {
    largeur: 384, hauteur: 80, couleur: s.couleurRougeVif, fond: '#0b0b0f', police: compteur ? '700 26px monospace' : '700 30px monospace',
  }), [actif, compteur, s.couleurRougeVif]);

  useFrame(({ clock }, dt) => {
    const cible = actif && survol ? 1 : 0;
    ouverture.current += (cible - ouverture.current) * (1 - Math.exp(-dt * 6));
    const k = ouverture.current;
    if (gauche.current) gauche.current.position.x = -k * OUVERTURE;
    if (droite.current) droite.current.position.x = k * OUVERTURE;
    // La jointure respire doucement, et s'embrase au survol.
    const souffle = 0.5 + 0.5 * Math.sin(clock.elapsedTime * 1.6);
    if (jointure.current) jointure.current.emissiveIntensity = actif ? 1.2 + souffle * 0.8 + k * 5 : 0.4;
    if (fond.current) fond.current.emissiveIntensity = 0.5 + k * 3.5;
  });

  const acier = <meshStandardMaterial color={s.couleurCadre} metalness={0.3} roughness={0.35} />;
  return (
    <group>
      {/* Lumière rouge derrière les battants, visible quand ils s'écartent. */}
      <mesh position={[0, HAUTEUR / 2, 0.005]}>
        <planeGeometry args={[0.4, HAUTEUR - 0.05]} />
        <meshStandardMaterial ref={fond} color="#000" emissive={s.couleurRougeVif} toneMapped={false} />
      </mesh>

      <Battant cote={-1} texture={texG} refBattant={gauche} />
      <Battant cote={1} texture={texD} refBattant={droite} />

      {/* Jointure lumineuse entre les battants. */}
      <mesh position={[0, HAUTEUR / 2, 0.072]}>
        <planeGeometry args={[0.014, HAUTEUR - 0.1]} />
        <meshStandardMaterial ref={jointure} color="#000" emissive={s.couleurRougeVif} toneMapped={false} />
      </mesh>

      {/* Chambranle d'acier, liseré rouge sur l'arête intérieure. */}
      {[-1, 1].map((c) => (
        <group key={c}>
          <mesh position={[c * (LARGEUR / 2 + MONTANT / 2), HAUTEUR / 2, SAILLIE / 2]}>
            <boxGeometry args={[MONTANT, HAUTEUR, SAILLIE]} />{acier}
          </mesh>
          <mesh position={[c * (LARGEUR / 2 + 0.006), HAUTEUR / 2, SAILLIE + 0.001]}>
            <planeGeometry args={[0.012, HAUTEUR]} />
            <meshStandardMaterial color="#000" emissive={s.couleurRegime} emissiveIntensity={1.5} toneMapped={false} />
          </mesh>
        </group>
      ))}
      <mesh position={[0, HAUTEUR + LINTEAU / 2, SAILLIE / 2]}>
        <boxGeometry args={[LARGEUR + 2 * MONTANT, LINTEAU, SAILLIE]} />{acier}
      </mesh>
      {/* Seuil. */}
      <mesh position={[0, 0.02, 0.12]}>
        <boxGeometry args={[LARGEUR + 2 * MONTANT, 0.04, 0.24]} />{acier}
      </mesh>

      {/* Plaque d'état sur le linteau, sous l'Œil. */}
      <mesh position={[0, HAUTEUR + LINTEAU / 2, SAILLIE + 0.003]}>
        <planeGeometry args={[0.66, 0.14]} />
        <meshBasicMaterial map={plaque} toneMapped={false} />
      </mesh>
    </group>
  );
}
