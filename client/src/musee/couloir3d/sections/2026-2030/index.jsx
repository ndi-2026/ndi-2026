// 2026–2030 : « le musée qui décide pour vous », en néo-Frutiger Aero futuriste. L'utopie éco-tech
// brillante : laque blanche, grandes vitres ouvertes sur une ville verte, sol nacré, verrière sur un ciel parfait.
// Étapes : ambiance, structure, éclairage, décor (decor.jsx, porte.jsx), cadres (cadre.jsx),
// cartes (placement.json), transition (transition.jsx).
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { Decor } from './decor';
import { Porte } from './porte';
import { Cadre } from './cadre';
import { Transition } from './transition';
import { BANDE, GORGE, LINTEAU, TRAVERSE, TRUMEAU, VERRIERE, zones } from './mesures';

const style = {
  resolution: 0.9,            // pas de filtre rétro (écart volontaire avec le JSON : 0.8 + filtreRetro 0.2)
  hauteur: 4.5,               // un peu plus bas que la galerie de 2021–2025 (5 m), mais ouvert sur le ciel
  couleurFond: '#d4f0fc',     // bleu ciel pâle : sert aussi au brouillard
  couleurMurs: '#f4fbff',     // laque blanche
  couleurSol: '#e6f5fb',      // nacré
  couleurPlafond: '#ffffff',
  couleurCadre: '#cfe6f2',    // chrome bleuté
  // Clés propres à la scène.
  ciel: ['#2f9ee8', '#bfe8ff'],    // verrière : zénith → horizon
  verre: ['#5ccfe6', '#b8f0fa'],   // bande de verre aqua : bas → haut
  vert: ['#7ccf3f', '#c3f07a'],    // herbe, feuilles
  couleurAccent: '#1e88e5',        // interface, reflets
  couleurTexte: '#0b3c5d',         // texte, curseur
};

const e = 0.004;                            // décollement des surfaces superposées

/* ------------------------------------------------------------------ textures */

function textureLisse(t) {
  t.anisotropy = 8;
  return t;
}

// Verre « Aero » : dégradé aqua profond → clair, avec la brillance typique sur la moitié haute
// et un filet blanc au sommet.
function dessinVerre(s) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, s.verre[0]);
    d.addColorStop(1, s.verre[1]);
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    const brillance = g.createLinearGradient(0, 0, 0, h * 0.5);
    brillance.addColorStop(0, 'rgba(255,255,255,0.75)');
    brillance.addColorStop(1, 'rgba(255,255,255,0.08)');
    g.fillStyle = brillance;
    g.fillRect(0, h * 0.04, w, h * 0.46);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    g.fillRect(0, 0, w, h * 0.025);
  };
}

// Ciel de la verrière : dégradé du zénith (au centre) vers l'horizon (sur les bords), nuages ronds et doux.
// La texture est couchée sur le plafond : x = travers du couloir, y = longueur.
function dessinCiel(s) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, 0);
    d.addColorStop(0, s.ciel[1]);
    d.addColorStop(0.5, s.ciel[0]);
    d.addColorStop(1, s.ciel[1]);
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    // Nuages : grappes de disques flous, blancs.
    for (let n = 0; n < 9; n++) {
      const cx = w * (0.15 + Math.random() * 0.7), cy = (n + 0.5) * (h / 9) + (Math.random() - 0.5) * 30;
      for (let i = 0; i < 7; i++) {
        const x = cx + (Math.random() - 0.5) * w * 0.25, y = cy + (Math.random() - 0.5) * 40, r = 18 + Math.random() * 30;
        for (const dy of [-h, 0, h]) {   // raccord haut/bas : le ciel défile en boucle
          const nuage = g.createRadialGradient(x, y + dy, 0, x, y + dy, r);
          nuage.addColorStop(0, 'rgba(255,255,255,0.9)');
          nuage.addColorStop(0.6, 'rgba(255,255,255,0.55)');
          nuage.addColorStop(1, 'rgba(255,255,255,0)');
          g.fillStyle = nuage;
          g.fillRect(x - r, y + dy - r, r * 2, r * 2);
        }
      }
    }
  };
}

// Nacre : reflets doux, légèrement bleus et verts.
function dessinNacre(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 30; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 80 + Math.random() * 140;
      const teinte = ['rgba(255,255,255,0.12)', 'rgba(150,220,255,0.05)', 'rgba(190,240,200,0.035)'][i % 3];
      const d = g.createRadialGradient(0, 0, 0, 0, 0, r);
      d.addColorStop(0, teinte);
      d.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = d;
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        g.save();
        g.translate(x + dx, y + dy);
        g.fillRect(-r, -r, r * 2, r * 2);
        g.restore();
      }
    }
  };
}

// Dégradé vertical : blanc en bas de la texture, noir en haut. Sert d'alphaMap aux lueurs et aux ombres :
// le +y local du plan pointe vers là où l'effet s'efface.
function useDegrade() {
  return useJetable(() => textureCanvas(4, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, '#fff');
    d.addColorStop(0.35, '#555');
    d.addColorStop(1, '#000');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), []);
}

/* ------------------------------------------------------------------ structure */

// Laque blanche brillante : vernis (clearcoat) qui accroche la lumière.
function useLaque(couleur) {
  return useJetable(() => new THREE.MeshPhysicalMaterial({ color: couleur, roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), [couleur]);
}

// Verre dépoli, dessiné : ce qu'on devine du dehors à travers, déjà flouté (ciel en haut, blanc des
// tours, verdure en bas). Remplace la transmission rugueuse (perf : elle redessinait toute la scène
// dans une texture à chaque image). La texture s'étire sur toute la longueur du bandeau.
function dessinVerreDepoli(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, '#b4d6e8');
  d.addColorStop(0.45, '#dfecf2');
  d.addColorStop(0.75, '#cde3cc');
  d.addColorStop(1, '#a3cf93');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
  // Taches floues : tours blanches au milieu, arbres en bas.
  g.filter = `blur(${Math.round(h * 0.08)}px)`;
  for (let i = 0; i < 26; i++) {
    const x = Math.random() * w;
    const arbre = Math.random() < 0.5;
    g.fillStyle = arbre ? 'rgba(110,165,85,0.6)' : 'rgba(255,255,255,0.75)';
    const y = arbre ? h * (0.75 + Math.random() * 0.25) : h * (0.35 + Math.random() * 0.35);
    g.beginPath();
    g.ellipse(x, y, w * (0.01 + Math.random() * 0.02), h * (0.12 + Math.random() * 0.15), 0, 0, Math.PI * 2);
    g.fill();
  }
  g.filter = 'none';
}

// Murs : laque blanche, bandeau de fenêtres dépolies au-dessus des cadres sur toute la longueur,
// mur du fond vitré autour de la porte.
// Chaque ouverture est cernée de boudins laqués : rien de pointu.
function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const Z = zones(dims);
  const laque = useLaque(s.couleurMurs);
  const matGorge = useJetable(() => {
    const m = laque.clone();
    m.side = THREE.DoubleSide;
    return m;
  }, [laque]);
  const texVerre = useJetable(() => textureLisse(textureCanvas(8, 256, dessinVerre(s))), [s]);
  const matVerre = useJetable(() => new THREE.MeshPhysicalMaterial({
    map: texVerre, roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.9,
  }), [texVerre]);
  // Verre dépoli : on ne voit du dehors que ses couleurs (ciel, verdure, blanc des tours), jamais les
  // formes. Elles sont dessinées dans la texture et lumineuses par elles-mêmes (le jour du dehors).
  // Le vernis garde un reflet net.
  const texDepoli = useJetable(() => textureLisse(textureCanvas(1024, 128, dessinVerreDepoli)), []);
  const matVitre = useJetable(() => new THREE.MeshPhysicalMaterial({
    color: '#ffffff', map: texDepoli, emissive: '#ffffff', emissiveMap: texDepoli, emissiveIntensity: 0.4,
    roughness: 0.6, clearcoat: 1, clearcoatRoughness: 0.05, side: THREE.DoubleSide,
  }), [texDepoli]);
  const matChrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#e8f4fa', roughness: 0.15, metalness: 0.9 }), []);
  const matBoudin = useLaque('#ffffff');

  const elements = [];
  let n = 0;
  // Plan sur un mur latéral (de z0 à z1, de y0 à y1), tourné vers l'intérieur.
  const pan = (cote, z0, z1, y0, y1, mat, retrait = 0) => elements.push(
    <mesh key={n++} position={[cote * (W / 2 - retrait), (y0 + y1) / 2, (z0 + z1) / 2]} rotation-y={-cote * Math.PI / 2} material={mat}>
      <planeGeometry args={[z1 - z0, y1 - y0]} />
    </mesh>,
  );
  // Boudins laqués : le long du couloir (à hauteur y) ou debout (à l'abscisse z).
  const R = 0.05;
  const boudinZ = (cote, y, z0, z1) => elements.push(
    <mesh key={n++} position={[cote * (W / 2 - R * 0.6), y, (z0 + z1) / 2]} rotation-x={Math.PI / 2} material={matBoudin}>
      <cylinderGeometry args={[R, R, z1 - z0 + 2 * R, 16]} />
    </mesh>,
  );
  const boudinY = (cote, z, y0, y1) => elements.push(
    <mesh key={n++} position={[cote * (W / 2 - R * 0.6), (y0 + y1) / 2, z]} material={matBoudin}>
      <cylinderGeometry args={[R, R, y1 - y0, 16]} />
    </mesh>,
  );

  const [z0, z1] = Z.longueur, [b0, b1] = Z.bandeau;
  for (const cote of [-1, 1]) {
    // Mur plein sous le bandeau et au-dessus, trumeaux aux deux bouts, vitres dépolies du bandeau.
    pan(cote, -L / 2, L / 2, 0, b0, laque);
    pan(cote, -L / 2, L / 2, b1, Z.haut, laque);
    pan(cote, z1, L / 2, b0, b1, laque);
    pan(cote, -L / 2, z0, b0, b1, laque);
    pan(cote, z0, z1, b0, b1, matVitre);
    // Bande de verre aqua et sa rampe chromée, sur toute la longueur.
    pan(cote, -L / 2, L / 2, 0, BANDE.hauteur, matVerre, BANDE.avance);
    elements.push(
      <mesh key={n++} position={[cote * (W / 2 - BANDE.avance), BANDE.hauteur + 0.02, 0]} rotation-x={Math.PI / 2} material={matChrome}>
        <cylinderGeometry args={[0.025, 0.025, L, 12]} />
      </mesh>,
    );
    // Cadre du bandeau : deux traverses et des montants réguliers.
    boudinZ(cote, b0, z0, z1);
    boudinZ(cote, b1, z0, z1);
    const nb = Math.max(2, Math.round((z1 - z0) / 1.6));
    for (let i = 0; i <= nb; i++) boudinY(cote, z0 + i * (z1 - z0) / nb, b0, b1);
  }

  // Mur du fond : trumeau plein qui porte la porte, vitré tout autour.
  const zf = -L / 2;
  const panFond = (x0, x1, y0, y1, mat) => elements.push(
    <mesh key={n++} position={[(x0 + x1) / 2, (y0 + y1) / 2, zf]} material={mat}>
      <planeGeometry args={[x1 - x0, y1 - y0]} />
    </mesh>,
  );
  panFond(-TRUMEAU, TRUMEAU, 0, LINTEAU, laque);
  panFond(-TRUMEAU, TRUMEAU, LINTEAU, H, matVitre);
  for (const cote of [-1, 1]) {
    const [x0, x1] = cote < 0 ? [-W / 2, -TRUMEAU] : [TRUMEAU, W / 2];
    panFond(x0, x1, 0, H, matVitre);
    elements.push(
      <mesh key={n++} position={[cote * TRUMEAU, H / 2, zf + R * 0.6]} material={matBoudin}>
        <cylinderGeometry args={[R, R, H, 16]} />
      </mesh>,
      <mesh key={n++} position={[(x0 + x1) / 2, TRAVERSE, zf + R * 0.6]} rotation-z={Math.PI / 2} material={matBoudin}>
        <cylinderGeometry args={[R, R, x1 - x0, 16]} />
      </mesh>,
    );
  }
  elements.push(
    <mesh key={n++} position={[0, LINTEAU, zf + R * 0.6]} rotation-z={Math.PI / 2} material={matBoudin}>
      <cylinderGeometry args={[R, R, 2 * TRUMEAU, 16]} />
    </mesh>,
  );

  return (
    <group>
      {elements}
      {[-1, 1].map((cote) => (
        // gorge arrondie entre le mur et le plafond
        <mesh key={cote} position={[cote * (W / 2 - GORGE), H - GORGE, 0]} rotation-x={Math.PI / 2} material={matGorge}>
          <cylinderGeometry args={[GORGE, GORGE, L, 24, 1, true, cote > 0 ? Math.PI / 2 : Math.PI, Math.PI / 2]} />
        </mesh>
      ))}
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={laque}>
        <planeGeometry args={[W, H]} />
      </mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(512, 512, dessinNacre(s), { repetition: [dims.largeur / 4, dims.longueur / 4] })),
    [s, dims.largeur, dims.longueur],
  );
  const mat = useJetable(() => new THREE.MeshPhysicalMaterial({
    map: tex, roughness: 0.12, clearcoat: 1, clearcoatRoughness: 0.05,
  }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const laque = useLaque(s.couleurPlafond);
  const largeurV = W - 2 * (GORGE + VERRIERE.marge);
  const longueurV = L - 2 * VERRIERE.fondMarge;
  const texCiel = useJetable(() => {
    const tex = textureLisse(textureCanvas(256, 1024, dessinCiel(s)));
    tex.wrapT = THREE.RepeatWrapping;
    return tex;
  }, [s]);
  // Les nuages dérivent lentement vers l'entrée.
  useFrame((_, dt) => {
    texCiel.offset.y = (texCiel.offset.y + Math.min(dt, 0.1) * 0.004) % 1;
  });
  // Le ciel brille de lui-même et ignore le brouillard : c'est une ouverture (ou un écran ?).
  const matCiel = useJetable(() => new THREE.MeshBasicMaterial({ map: texCiel, toneMapped: false, fog: false }), [texCiel]);
  const matChrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#f2f8fb', roughness: 0.2, metalness: 0.6 }), []);

  return (
    <group>
      <mesh position-y={H} rotation-x={Math.PI / 2} material={laque}>
        <planeGeometry args={[W, L]} />
      </mesh>
      <mesh position-y={H - e} rotation-x={Math.PI / 2} material={matCiel}>
        <planeGeometry args={[largeurV, longueurV]} />
      </mesh>
      {/* cadre arrondi de la verrière : boudins sur les quatre côtés */}
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * largeurV / 2, H - 0.04, 0]} rotation-x={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.05, 0.05, longueurV + 0.1, 12]} />
          </mesh>
          <mesh position={[0, H - 0.04, cote * longueurV / 2]} rotation-z={Math.PI / 2} material={matChrome}>
            <cylinderGeometry args={[0.05, 0.05, largeurV + 0.1, 12]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ éclairage */

// Plein jour : lumière blanche et fraîche qui tombe de la verrière, rebond légèrement vert (l'herbe, dehors).
function Eclairage({ dims, style: s }) {
  const k = s.lumiere ?? 1;
  const { hauteur: H, longueur: L } = dims;
  const sources = [];
  for (let z = L / 2 - 2.5; z > -L / 2 + 1; z -= 3.5) sources.push(z);
  const cible = useJetable(() => new THREE.Object3D(), []);

  return (
    <>
      <hemisphereLight args={['#ffffff', '#e3f6ee', 2.3 * k]} />
      <ambientLight intensity={0.6 * k} color="#f0f9ff" />
      {/* soleil, un peu de biais, pour que la laque et le sol accrochent un reflet */}
      <directionalLight position={[2.5, 10, 4]} target={cible} intensity={1.3 * k} color="#fffaf0" />
      <primitive object={cible} position={[0, 0, -2]} />
      {sources.map((z) => (
        <pointLight key={z} position={[0, H - 0.6, z]} intensity={4 * k} distance={9} decay={1.5} color="#f4fbff" />
      ))}
      <Lueurs dims={dims} style={s} />
    </>
  );
}

// Lueur simulée (plan additif) : la bande de verre aqua rayonne un peu sur le sol.
function Lueurs({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const degrade = useDegrade();
  const matSol = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.verre[0], alphaMap: degrade, transparent: true, opacity: 0.18,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [degrade, s]);

  return (
    <group>
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * (W / 2 - 0.4), e, 0]} rotation={[-Math.PI / 2, 0, cote * Math.PI / 2]} material={matSol}>
          <planeGeometry args={[L, 0.8]} />
        </mesh>
      ))}
    </group>
  );
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, Cadre, Porte, Transition };
