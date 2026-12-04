// 2026–2030 : le cadre « verre flottant ». L'image est prise entre deux plaques de verre aqua aux coins
// arrondis, décollées du mur par quatre plots chromés, avec une ombre douce sur la laque.
// Au survol, un halo aqua s'allume sur le mur et le cadre avance vers le visiteur.
// En haut à droite du cadre, une pastille de verre avec une notification polie : texte décoratif, jamais le contenu
// de la carte (titre et description restent dans la vue 2D du moteur).
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { textureCanvas, useJetable } from '../../moteur/outils';

const POLICE = '"Segoe UI", system-ui, -apple-system, sans-serif';
const sansClic = () => null;
const IMAGE = [1.6, 1.2];                 // toile conseillée par le moteur
const VERRE = { largeur: 1.8, hauteur: 1.4, epaisseur: 0.012, rayon: 0.05 };
const MUR = -0.058;                       // le moteur pose l'origine du cadre à 6 cm du mur
const AVANCE = 0.04;                      // m : le cadre avance au survol
// En haut à droite, à cheval sur le bord du verre, comme une notification système (sous le cadre, elle
// tomberait sur la rampe chromée de la bande de verre).
const PASTILLE = { largeur: 0.7, hauteur: 0.13 };
PASTILLE.x = VERRE.largeur / 2 - PASTILLE.largeur / 2 + 0.06;
PASTILLE.y = VERRE.hauteur / 2 + 0.01;

// Notifications décoratives : le musée a déjà décidé pour vous.
const NOTIFICATIONS = [
  'Recommandé pour vous',
  'Déjà ajouté à votre collection ✓',
  'Vous allez adorer',
  'Choisi pour vous ✓',
  'Correspond à vos goûts',
];

// Petit nombre stable tiré de l'id de l'œuvre : chaque cadre garde toujours la même notification.
function hasardDe(id) {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return h;
}

// Rectangle aux bords très flous (alphaMap) : sert à l'ombre et au halo.
function dessinFlou(g, w, h) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(14px)';
  g.fillStyle = '#fff';
  g.fillRect(w * 0.2, h * 0.2, w * 0.6, h * 0.6);
  g.filter = 'none';
}

// Reflets du verre avant : deux bandes en biais (alphaMap).
function dessinReflets(g, w, h) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.save();
  g.translate(w / 2, h / 2);
  g.rotate(-0.7);
  for (const [x, l, a] of [[-0.35, 0.12, 0.5], [-0.12, 0.04, 0.35]]) {
    const d = g.createLinearGradient(x * w - l * w, 0, x * w + l * w, 0);
    d.addColorStop(0, 'rgba(255,255,255,0)');
    d.addColorStop(0.5, `rgba(255,255,255,${a})`);
    d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d;
    g.fillRect(-w, -h, w * 2, h * 2);
  }
  g.restore();
}

// Pastille de verre : pilule aqua brillante, petite orbe verte, texte bleu marine.
function dessinPastille(s, texte) {
  return (g, w, h) => {
    const m = 6, r = (h - 2 * m) / 2;
    const pilule = () => { g.beginPath(); g.roundRect(m, m, w - 2 * m, h - 2 * m, r); };
    pilule();
    const fond = g.createLinearGradient(0, h - m, 0, m);
    fond.addColorStop(0, 'rgba(92,207,230,0.85)');
    fond.addColorStop(1, 'rgba(225,250,255,0.95)');
    g.fillStyle = fond; g.fill();
    g.save(); pilule(); g.clip();
    const brillance = g.createLinearGradient(0, m, 0, h / 2);
    brillance.addColorStop(0, 'rgba(255,255,255,0.85)'); brillance.addColorStop(1, 'rgba(255,255,255,0.1)');
    g.fillStyle = brillance; g.fillRect(m, m, w - 2 * m, h / 2 - m);
    g.restore();
    g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 3; pilule(); g.stroke();
    // Orbe verte.
    const cx = m + r, cy = h / 2, ro = r - 9;
    const orbe = g.createRadialGradient(cx, cy + ro * 0.3, 2, cx, cy, ro);
    orbe.addColorStop(0, s.vert[1]); orbe.addColorStop(1, s.vert[0]);
    g.fillStyle = orbe; g.beginPath(); g.arc(cx, cy, ro, 0, Math.PI * 2); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.6)'; g.beginPath(); g.ellipse(cx, cy - ro * 0.45, ro * 0.6, ro * 0.35, 0, 0, Math.PI * 2); g.fill();
    // Texte, réduit s'il est trop long.
    let taille = 46;
    g.font = `500 ${taille}px ${POLICE}`;
    const place = w - 2 * m - 2 * r - 40;
    if (g.measureText(texte).width > place) taille = Math.floor(taille * place / g.measureText(texte).width);
    g.font = `500 ${taille}px ${POLICE}`;
    g.fillStyle = s.couleurTexte; g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText(texte, m + 2 * r + 14, h / 2 + 2);
  };
}

export function Cadre({ oeuvre, texture, survol, style: s }) {
  const flou = useJetable(() => textureCanvas(128, 128, dessinFlou), []);
  const reflets = useJetable(() => textureCanvas(256, 256, dessinReflets), []);
  const geoVerre = useJetable(() => new RoundedBoxGeometry(VERRE.largeur, VERRE.hauteur, VERRE.epaisseur, 4, VERRE.rayon * 0.2), []);
  const verreArriere = useJetable(() => new THREE.MeshPhysicalMaterial({
    color: s.verre[0], roughness: 0.05, clearcoat: 1, transparent: true, opacity: 0.45,
  }), [s]);
  const verreAvant = useJetable(() => new THREE.MeshPhysicalMaterial({
    color: s.verre[1], roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0.02, transparent: true, opacity: 0.16, depthWrite: false,
  }), [s]);
  const matReflets = useJetable(() => new THREE.MeshBasicMaterial({
    color: '#ffffff', alphaMap: reflets, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false,
  }), [reflets]);
  const chrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#eef7fb', roughness: 0.12, metalness: 0.95 }), []);
  const ombre = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurTexte, alphaMap: flou, transparent: true, opacity: 0.22, depthWrite: false,
  }), [flou, s]);
  const halo = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.verre[0], alphaMap: flou, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [flou, s]);
  const texte = NOTIFICATIONS[hasardDe(oeuvre?.id ?? '') % NOTIFICATIONS.length];
  const texPastille = useJetable(() => {
    const t = textureCanvas(640, 120, dessinPastille(s, texte));
    t.anisotropy = 8;
    return t;
  }, [s, texte]);

  const corps = useRef();
  const etat = useRef(0);
  useFrame((_, dt) => {
    etat.current += ((survol ? 1 : 0) - etat.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 8));
    if (corps.current) corps.current.position.z = etat.current * AVANCE;
    halo.opacity = etat.current * 0.75;
  });

  const plots = useMemo(() => [-1, 1].flatMap((sx) => [-1, 1].map((sy) => [sx * (VERRE.largeur / 2 - 0.07), sy * (VERRE.hauteur / 2 - 0.07)])), []);

  return (
    <group>
      {/* sur le mur : ombre douce (plus marquée en bas) et halo du survol */}
      <mesh position={[0, -0.06, MUR + 0.002]} material={ombre} raycast={sansClic}>
        <planeGeometry args={[VERRE.largeur * 1.6, VERRE.hauteur * 1.6]} />
      </mesh>
      <mesh position={[0, 0, MUR + 0.003]} material={halo} raycast={sansClic}>
        <planeGeometry args={[VERRE.largeur * 1.9, VERRE.hauteur * 1.9]} />
      </mesh>
      <group ref={corps}>
        {/* plots chromés qui tiennent les plaques à distance du mur */}
        {plots.map(([x, y], i) => (
          <group key={i} position={[x, y, 0]}>
            <mesh position-z={(MUR + 0.03) / 2} rotation-x={Math.PI / 2} material={chrome}>
              <cylinderGeometry args={[0.012, 0.012, 0.03 - MUR, 12]} />
            </mesh>
            <mesh position-z={0.026} rotation-x={Math.PI / 2} material={chrome}>
              <cylinderGeometry args={[0.022, 0.022, 0.008, 20]} />
            </mesh>
          </group>
        ))}
        <mesh position-z={-0.008} geometry={geoVerre} material={verreArriere} />
        <mesh position-z={0.0005}>
          <planeGeometry args={IMAGE} />
          <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.3} roughness={0.6} />
        </mesh>
        <mesh position-z={0.009} geometry={geoVerre} material={verreAvant} />
        <mesh position-z={0.0155} material={matReflets} raycast={sansClic}>
          <planeGeometry args={[VERRE.largeur - 0.02, VERRE.hauteur - 0.02]} />
        </mesh>
      </group>
      {/* notification polie, en haut à droite */}
      <mesh position={[PASTILLE.x, PASTILLE.y, 0.032]} raycast={sansClic}>
        <planeGeometry args={[PASTILLE.largeur, PASTILLE.hauteur]} />
        <meshBasicMaterial map={texPastille} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  );
}
