// 2031–2035 : la porte est un sas sécurisé. Deux vantaux coulissants en métal sombre, un contour
// en filet de néon violet (comme les néons du couloir), un lecteur de badge sur le montant droit
// et un petit écran au-dessus : « SECTION SUIVANTE → » et « accès délégué à Fable 79 ».
// Au survol : le contour s'allume, le lecteur passe au vert (« ✓ accès autorisé ») et les vantaux
// s'entrouvrent sur une lumière froide. Même pour sortir, c'est le modèle qui autorise.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';

// Le passage tient entre les deux grands écrans du fond (x = ±0,91).
const LARGEUR = 1.5;        // deux vantaux de 0,75 m
const HAUTEUR = 2.6;
const MONTANT = 0.08;       // largeur du chambranle
const ECRAN = { y: 2.93, l: 1.5, h: 0.32 };
const ENTREBAIL = 0.035;    // ouverture de chaque vantail au survol

// Vantail : métal sombre, rainures horizontales, poignée encastrée côté joint.
function dessinVantail(cote) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, 0, w, 0);
    d.addColorStop(0, '#2d2843');
    d.addColorStop(1, '#231f36');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 1; i < 8; i++) g.fillRect(0, (h * i) / 8 - 2, w, 3);
    g.fillStyle = 'rgba(165,139,255,0.08)';
    for (let i = 1; i < 8; i++) g.fillRect(0, (h * i) / 8 + 1, w, 1);
    // poignée encastrée, au bord qui touche l'autre vantail
    const x = cote < 0 ? w - 26 : 12;
    g.fillStyle = '#0f0c1a';
    g.fillRect(x, h * 0.44, 14, h * 0.12);
  };
}

// Halo du contour (alphaMap lue dans la couleur : noir = transparent).
function dessinHalo(g, w, h) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(14px)';
  g.strokeStyle = '#fff';
  g.lineWidth = 22;
  g.beginPath();
  g.moveTo(w * 0.18, h);
  g.lineTo(w * 0.18, h * 0.12);
  g.lineTo(w * 0.82, h * 0.12);
  g.lineTo(w * 0.82, h);
  g.stroke();
  g.filter = 'none';
}

function dessinEcran(g, w, h, s, actif, ouvert, t) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = actif ? s.couleurTexte : 'rgba(201,195,220,0.5)';
  g.font = `700 ${h * 0.32}px ${POLICE}`;
  g.fillText(actif ? 'SECTION SUIVANTE  →' : 'FIN DU COULOIR', w / 2, h * 0.36);
  if (!actif) return;
  const ok = ouvert;
  g.font = `600 ${h * 0.25}px ${POLICE}`;
  g.fillStyle = ok ? s.couleurOk : 'rgba(201,195,220,0.7)';
  const texte = ok ? '✓ accès autorisé' : 'accès délégué à Fable 79';
  g.fillText(texte, w / 2 + 10, h * 0.76);
  const x = w / 2 - g.measureText(texte).width / 2 - 8;
  g.fillStyle = ok ? s.couleurOk : `rgba(165,139,255,${0.5 + 0.5 * Math.sin(t * 3)})`;
  g.beginPath(); g.arc(x, h * 0.76, h * 0.06, 0, Math.PI * 2); g.fill();
}

function Vantail({ cote, mat, ouverture }) {
  const ref = useRef();
  const l = LARGEUR / 2;
  useFrame((_, dt) => {
    const cible = cote * (l / 2 + ouverture.current);
    ref.current.position.x += (cible - ref.current.position.x) * Math.min(1, dt * 6);
  });
  return (
    <mesh ref={ref} position={[cote * l / 2, HAUTEUR / 2, 0.045]} material={mat}>
      <boxGeometry args={[l - 0.004, HAUTEUR - 0.01, 0.05]} />
    </mesh>
  );
}

export function Porte({ actif, survol, style: s }) {
  const ouvert = survol && actif;
  const [gauche, droite] = useJetable(() => [-1, 1].map((cote) => {
    const t = textureCanvas(192, 640, dessinVantail(cote));
    t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.4, metalness: 0.6 });
  }), []);
  const texHalo = useJetable(() => textureCanvas(200, 256, dessinHalo), []);
  const matChambranle = useJetable(() => new THREE.MeshStandardMaterial({ color: '#1c1830', roughness: 0.4, metalness: 0.7 }), []);
  // Néon, halo et diode hors brouillard : ce sont des sources de lumière, ils doivent percer la pénombre du fond.
  const matNeon = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurNeonVif, toneMapped: false, fog: false }), [s]);
  const matHalo = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurNeon, alphaMap: texHalo, transparent: true, opacity: 0.6,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false,
  }), [s, texHalo]);
  const matAuDela = useJetable(() => new THREE.MeshBasicMaterial({ color: '#d8dcff', toneMapped: false, fog: false }), []);
  const matLed = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurNeonVif, toneMapped: false, fog: false }), [s]);
  const [canvas, texEcran] = useCanvasAnime(512, 110);

  const ouverture = useRef(0);
  ouverture.current = ouvert ? ENTREBAIL : 0;
  const ouvertRef = useRef(ouvert);
  ouvertRef.current = ouvert;
  const vif = useJetable(() => new THREE.Color(s.couleurNeonVif), [s]);
  const vert = useJetable(() => new THREE.Color(s.couleurOk), [s]);
  const dernier = useRef(-1);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const o = ouvertRef.current;
    // Le contour respire avec les néons du couloir ; il s'allume franchement au survol.
    const r = 0.5 + 0.5 * Math.sin(t * 1.05);
    matNeon.color.copy(vif).multiplyScalar(o ? 1.7 : 0.8 + 0.3 * r);
    matHalo.opacity = o ? 1 : 0.4 + 0.2 * r;
    matLed.color.copy(o ? vert : vif);
    if (t - dernier.current > 1 / 12) {
      dernier.current = t;
      dessinEcran(canvas.getContext('2d'), canvas.width, canvas.height, s, actif, o, t);
      texEcran.needsUpdate = true;
    }
  });

  const lt = LARGEUR + MONTANT * 2;
  const neon = 0.022;
  return (
    <group>
      {/* Lumière froide derrière les vantaux : visible seulement quand ils s'entrouvrent. */}
      <mesh position={[0, HAUTEUR / 2, 0.006]} material={matAuDela}>
        <planeGeometry args={[0.3, HAUTEUR - 0.02]} />
      </mesh>
      {/* Halo violet sur le mur, autour du chambranle. */}
      <mesh position={[0, (HAUTEUR + 0.3) / 2, 0.004]} material={matHalo} raycast={() => null}>
        <planeGeometry args={[lt * 1.6, (HAUTEUR + 0.3) * 1.14]} />
      </mesh>
      {/* Chambranle : montants et linteau. */}
      {[
        [-(LARGEUR + MONTANT) / 2, HAUTEUR / 2, MONTANT, HAUTEUR],
        [(LARGEUR + MONTANT) / 2, HAUTEUR / 2, MONTANT, HAUTEUR],
        [0, HAUTEUR + MONTANT / 2, lt, MONTANT],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.05]} material={matChambranle}>
          <boxGeometry args={[w, h, 0.1]} />
        </mesh>
      ))}
      {/* Filet de néon sur la face du chambranle (côtés et haut). */}
      {[
        [-(lt / 2) + neon, HAUTEUR / 2, neon, HAUTEUR],
        [lt / 2 - neon, HAUTEUR / 2, neon, HAUTEUR],
        [0, HAUTEUR + MONTANT - neon, lt, neon],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.101]} material={matNeon}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ))}
      <Vantail cote={-1} mat={gauche} ouverture={ouverture} />
      <Vantail cote={1} mat={droite} ouverture={ouverture} />
      {/* Lecteur de badge sur le montant droit, avec sa diode. */}
      <group position={[(LARGEUR + MONTANT) / 2, 1.2, 0.11]}>
        <mesh material={matChambranle}>
          <boxGeometry args={[0.07, 0.13, 0.03]} />
        </mesh>
        <mesh position={[0, 0.035, 0.016]} material={matLed}>
          <circleGeometry args={[0.009, 12]} />
        </mesh>
      </group>
      {/* Petit écran au-dessus : indication et autorisation. */}
      <mesh position={[0, ECRAN.y, 0.02]} material={matChambranle}>
        <boxGeometry args={[ECRAN.l + 0.04, ECRAN.h + 0.04, 0.04]} />
      </mesh>
      <mesh position={[0, ECRAN.y, 0.041]}>
        <planeGeometry args={[ECRAN.l, ECRAN.h]} />
        <meshBasicMaterial map={texEcran} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}
