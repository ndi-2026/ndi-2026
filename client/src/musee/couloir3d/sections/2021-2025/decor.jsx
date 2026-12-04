// 2021–2025 : décor. Une galerie en pleine keynote : écran géant et compteur qui ne s'arrête jamais,
// prompt projeté au sol, bannières de lancement, poussière irisée de génération.
// Tout reste hors de la zone des cadres (murs entre 1,1 et 2,5 m).
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';
import { Generation } from './generation';
import { ECRAN } from './mesures';

/* ------------------------------------------------------------------ écran keynote */

// Le compteur part d'un million et croît de façon exponentielle (~5 % par seconde) :
// le vertige. Il plafonne à 8 milliards, l'humanité entière.
const DEPART = 1_000_000;
const CROISSANCE = 0.05;
const PLAFOND = 8_000_000_000;

function formater(n) {
  return Math.floor(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

function EcranKeynote({ dims, style: s }) {
  const [canvas, texture] = useCanvasAnime(1024, 302);
  const dernier = useRef(-1);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - dernier.current < 1 / 24) return; // 24 images/s suffisent
    dernier.current = t;
    const g = canvas.getContext('2d');
    const { width: w, height: h } = canvas;

    // Fond sombre, puis trois halos irisés qui dérivent doucement.
    g.fillStyle = s.couleurEcran;
    g.fillRect(0, 0, w, h);
    s.irise.forEach((c, i) => {
      const x = w * (0.5 + 0.38 * Math.sin(t * 0.25 + i * 2.1));
      const y = h * (0.5 + 0.35 * Math.cos(t * 0.31 + i * 1.7));
      const r = w * 0.45;
      const d = g.createRadialGradient(x, y, 0, x, y, r);
      d.addColorStop(0, c + 'cc');
      d.addColorStop(1, c + '00');
      g.fillStyle = d;
      g.fillRect(0, 0, w, h);
    });

    // Pastille « EN DIRECT » qui clignote.
    g.fillStyle = Math.sin(t * 4) > -0.3 ? '#ff5a5a' : '#ff5a5a55';
    g.beginPath(); g.arc(44, 40, 9, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffffcc';
    g.font = `600 22px ${POLICE}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillText('EN DIRECT', 64, 41);

    // Le compteur.
    const n = Math.min(PLAFOND, DEPART * Math.exp(CROISSANCE * t));
    g.textAlign = 'center';
    g.fillStyle = '#ffffff';
    g.font = `700 112px ${POLICE}`;
    g.fillText(formater(n), w / 2, h * 0.5);
    g.fillStyle = '#ffffffb0';
    g.font = `500 30px ${POLICE}`;
    g.fillText('utilisateurs', w / 2, h * 0.8);

    texture.needsUpdate = true;
  });

  return (
    <mesh position={[0, ECRAN.centreY, -dims.longueur / 2 + 0.075]}>
      <planeGeometry args={[ECRAN.largeur, ECRAN.hauteur]} />
      <meshBasicMaterial map={texture} toneMapped={false} fog={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ prompt au sol */

const PROMPT = "Génère un musée des réussites de l'Humanité";

// Barre de chat projetée au sol, au début du couloir. Le prompt se tape, le curseur clignote,
// le bouton d'envoi s'allume, puis on recommence.
function PromptSol({ dims, style: s }) {
  const [canvas, texture] = useCanvasAnime(1024, 160);
  const dernier = useRef(-1);
  // Étirée en profondeur, comme un marquage au sol : lisible malgré la vue rasante.
  const largeur = 4, profondeur = 1.1;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - dernier.current < 1 / 20) return;
    dernier.current = t;
    const g = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    const cycle = t % 9;                                     // 4,5 s de frappe, 4,5 s d'attente
    const lettres = Math.min(PROMPT.length, Math.floor(cycle * 10));
    const fini = lettres === PROMPT.length;

    g.clearRect(0, 0, w, h);
    // Bulle arrondie, blanche, légèrement translucide, liseré irisé.
    const r = h / 2 - 8;
    const bulle = () => { g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, r); };
    bulle();
    g.fillStyle = 'rgba(255,255,255,0.82)';
    g.fill();
    const liseré = g.createLinearGradient(0, 0, w, 0);
    s.irise.forEach((c, i) => liseré.addColorStop(i / (s.irise.length - 1), c));
    g.strokeStyle = liseré;
    g.lineWidth = 6;
    bulle();
    g.stroke();

    // Texte tapé + curseur.
    // Taille calculée sur le prompt complet, pour qu'il s'arrête avant le bouton d'envoi.
    g.font = `500 48px ${POLICE}`;
    const place = w - 56 - 2 * r - 40;
    const taille = Math.min(48, Math.floor(48 * place / g.measureText(PROMPT).width));
    g.font = `500 ${taille}px ${POLICE}`;
    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = s.couleurTexte;
    const texte = PROMPT.slice(0, lettres);
    g.fillText(texte, 56, h / 2 + 2);
    if (!fini || Math.sin(t * 6) > 0) {
      g.fillRect(56 + g.measureText(texte).width + 4, h / 2 - 26, 4, 52);
    }

    // Bouton d'envoi : gris pendant la frappe, irisé quand le prompt est complet.
    const cx = w - 8 - r, cy = h / 2;
    g.beginPath(); g.arc(cx, cy, r - 14, 0, Math.PI * 2);
    g.fillStyle = fini ? liseré : '#d6d5dd';
    g.fill();
    g.strokeStyle = '#ffffff'; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
    g.beginPath(); g.moveTo(cx, cy + 22); g.lineTo(cx, cy - 22); g.moveTo(cx - 16, cy - 6); g.lineTo(cx, cy - 22); g.lineTo(cx + 16, cy - 6);
    g.stroke();

    texture.needsUpdate = true;
  });

  // Juste au-delà du marqueur « section précédente », bien visible depuis le point de vue de départ.
  return (
    <mesh rotation-x={-Math.PI / 2} position={[0, 0.006, dims.longueur / 2 - 5.9]}>
      <planeGeometry args={[largeur, profondeur]} />
      <meshBasicMaterial map={texture} transparent depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ bannières */

// Bannières de lancement accrochées en drapeau sous le plafond, perpendiculaires aux murs, face à l'entrée.
const BANNIERES = [
  { cote: -1, z: 1, texte: ['NEW'] },
  { cote: 1, z: -0.5, texte: ['v4'] },
  { cote: -1, z: -2.5, texte: ['Now', 'available'] },
  { cote: 1, z: -4, texte: ['BÊTA'] },
];

function Banniere({ dims, style: s, cote, z, texte, indice }) {
  const largeur = 0.8, hauteur = 1.2;
  const tex = useJetable(() => textureCanvas(256, 416, (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w * (indice % 2 ? 1 : -0.2), h);
    const couleurs = indice % 2 ? [...s.irise].reverse() : s.irise;
    couleurs.forEach((c, i) => d.addColorStop(i / (couleurs.length - 1), c));
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    // Taille du texte ajustée pour que la ligne la plus longue tienne dans 85 % de la largeur.
    let taille = 92;
    g.font = `800 ${taille}px ${POLICE}`;
    const plusLarge = Math.max(...texte.map((l) => g.measureText(l).width));
    if (plusLarge > w * 0.85) taille = Math.floor(taille * (w * 0.85) / plusLarge);
    g.font = `800 ${taille}px ${POLICE}`;
    texte.forEach((ligne, i) => g.fillText(ligne, w / 2, h * 0.42 + (i - (texte.length - 1) / 2) * taille * 1.1));
    g.font = `600 22px ${POLICE}`;
    g.fillStyle = '#ffffffb0';
    g.fillText('✦ 2021–2025', w / 2, h - 40);
  }), [s, texte, indice]);
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.8, side: THREE.DoubleSide }), [tex]);
  const matTige = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, metalness: 0.7, roughness: 0.35 }), [s]);
  const xMur = cote * dims.largeur / 2;
  const xCentre = xMur - cote * (0.12 + largeur / 2);
  const haut = dims.hauteur - 0.8; // bas de la bannière vers 3 m, au-dessus des cadres

  return (
    <group position-z={z}>
      {/* tige fixée au mur */}
      <mesh position={[xMur - cote * (0.06 + largeur / 2 + 0.03), haut, 0]} rotation-z={Math.PI / 2} material={matTige}>
        <cylinderGeometry args={[0.015, 0.015, largeur + 0.18, 8]} />
      </mesh>
      <mesh position={[xCentre, haut - hauteur / 2 - 0.02, 0]} material={mat}>
        <planeGeometry args={[largeur, hauteur]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ poussière irisée */

// Quelques particules colorées qui montent lentement dans tout le couloir.
function Particules({ dims, style: s, nombre = 160 }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const geo = useJetable(() => {
    const g = new THREE.BufferGeometry();
    const pos = new Float32Array(nombre * 3);
    const col = new Float32Array(nombre * 3);
    const c = new THREE.Color();
    for (let i = 0; i < nombre; i++) {
      pos[i * 3] = (Math.random() - 0.5) * (W - 0.6);
      pos[i * 3 + 1] = Math.random() * H;
      pos[i * 3 + 2] = (Math.random() - 0.5) * (L - 1);
      c.set(s.irise[i % s.irise.length]);
      col.set([c.r, c.g, c.b], i * 3);
    }
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    return g;
  }, [W, H, L, nombre, s]);
  const rond = useJetable(() => textureCanvas(32, 32, (g, w) => {
    const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    d.addColorStop(0, '#fff'); d.addColorStop(0.4, '#fff'); d.addColorStop(1, '#000');
    g.fillStyle = d; g.fillRect(0, 0, w, w);
  }), []);
  const mat = useJetable(() => new THREE.PointsMaterial({
    size: 0.045, vertexColors: true, alphaMap: rond, transparent: true, opacity: 0.75, depthWrite: false,
  }), [rond]);

  useFrame((_, dt) => {
    const p = geo.attributes.position;
    for (let i = 0; i < nombre; i++) {
      let y = p.getY(i) + dt * (0.06 + (i % 7) * 0.012);
      if (y > H) y = 0;
      p.setY(i, y);
      p.setX(i, p.getX(i) + Math.sin(y * 2 + i) * dt * 0.03);
    }
    p.needsUpdate = true;
  });

  return <points geometry={geo} material={mat} />;
}

/* ------------------------------------------------------------------ décor */

export function Decor(props) {
  const { dims, style: s } = props;
  return (
    <>
      {/* Brouillard très léger et lointain : il adoucit juste le fond, sans voiler le couloir. */}
      <fog attach="fog" args={[s.couleurFond, 9, dims.longueur + 14]} />
      <EcranKeynote {...props} />
      <PromptSol {...props} />
      {BANNIERES.map((b, i) => <Banniere key={i} {...props} {...b} indice={i} />)}
      <Particules {...props} />
      <Generation {...props} />
    </>
  );
}
