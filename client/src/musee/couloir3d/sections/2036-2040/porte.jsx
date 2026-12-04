// 2036–2040 : la porte est le sas de 2031, abîmé. Le contour néon est mort, le lecteur de badge éteint,
// et le vantail gauche est resté coincé entrouvert : par la fente filtre une lumière rouge,
// celle de la salle suivante, où l'IA a repris le contrôle.
// L'écran au-dessus fonctionne encore (c'est l'IA) : « accès : Fable », en prune.
// Au survol : le contour s'allume en prune, l'écran affiche « ✓ autorisé par Fable » et le vantail
// coincé force par à-coups, sans s'ouvrir davantage.
import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';

// Le passage tient entre les deux grands écrans du fond (x = ±0,91).
const LARGEUR = 1.5;        // deux vantaux de 0,75 m
const HAUTEUR = 2.6;
const MONTANT = 0.08;
const ECRAN = { y: 2.93, l: 1.5, h: 0.32 };
const COINCE = 0.2;         // ouverture du vantail gauche, resté coincé

// Vantail : métal sombre rainuré (celui de 2031), terni, poussière en haut, rayures.
function dessinVantail(cote) {
  return (g, w, h) => {
    g.fillStyle = '#262030';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(0,0,0,0.35)';
    for (let i = 1; i < 8; i++) g.fillRect(0, (h * i) / 8 - 2, w, 3);
    const d = g.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, 'rgba(184,169,184,0.18)');
    d.addColorStop(0.3, 'rgba(184,169,184,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(184,169,184,0.18)';
    g.lineWidth = 1;
    for (let i = 0; i < 9; i++) {
      const x = Math.random() * w, y = Math.random() * h;
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + (Math.random() - 0.5) * 60, y + Math.random() * 30); g.stroke();
    }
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

// Lumière rouge qui filtre par la fente : plus forte au centre, s'efface vers le haut et le bas.
function dessinRouge(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, '#2a0508');
  d.addColorStop(0.5, '#d22a3c');
  d.addColorStop(1, '#3a070c');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
}

function dessinEcran(g, w, h, s, actif, survol, t) {
  g.fillStyle = '#12070e';
  g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = actif ? s.couleurIAVif : 'rgba(224,86,154,0.5)';
  g.font = `700 ${h * 0.32}px ${POLICE}`;
  g.fillText(actif ? 'SECTION SUIVANTE  →' : 'FIN DU COULOIR', w / 2, h * 0.36);
  if (!actif) return;
  g.font = `600 ${h * 0.25}px ${POLICE}`;
  g.fillStyle = survol ? s.couleurIAVif : 'rgba(224,86,154,0.7)';
  const texte = survol ? '✓ autorisé par Fable' : 'accès : Fable';
  g.fillText(texte, w / 2 + 10, h * 0.76);
  const x = w / 2 - g.measureText(texte).width / 2 - 8;
  g.fillStyle = `rgba(224,86,154,${survol ? 1 : 0.5 + 0.5 * Math.sin(t * 3)})`;
  g.beginPath(); g.arc(x, h * 0.76, h * 0.06, 0, Math.PI * 2); g.fill();
}

export function Porte({ actif, survol, style: s }) {
  const [gauche, droite] = useJetable(() => [-1, 1].map((cote) => {
    const t = textureCanvas(192, 640, dessinVantail(cote));
    t.anisotropy = 8;
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.7, metalness: 0.4 });
  }), []);
  const texHalo = useJetable(() => textureCanvas(200, 256, dessinHalo), []);
  const texRouge = useJetable(() => textureCanvas(8, 128, dessinRouge), []);
  const matChambranle = useJetable(() => new THREE.MeshStandardMaterial({ color: '#1c1722', roughness: 0.6, metalness: 0.5 }), []);
  const matNeonMort = useJetable(() => new THREE.MeshStandardMaterial({ color: '#3b3346', roughness: 0.5 }), []);
  const matNeonIA = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurIAVif, toneMapped: false, fog: false }), [s]);
  const matHalo = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurIA, alphaMap: texHalo, transparent: true, opacity: 0,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, fog: false,
  }), [s, texHalo]);
  const matRouge = useJetable(() => new THREE.MeshBasicMaterial({ map: texRouge, toneMapped: false, fog: false }), [texRouge]);
  const matLed = useJetable(() => new THREE.MeshBasicMaterial({ color: '#2a2230', toneMapped: false, fog: false }), []);
  const [canvas, texEcran] = useCanvasAnime(512, 110);
  const vantailGauche = useRef();
  const survolRef = useRef(false);
  survolRef.current = survol && actif;
  const ia = useJetable(() => new THREE.Color(s.couleurIAVif), [s]);
  const eteinte = useJetable(() => new THREE.Color('#2a2230'), []);
  const dernier = useRef(-1);
  const l = LARGEUR / 2;

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    const o = survolRef.current;
    matHalo.opacity += ((o ? 0.9 : 0) - matHalo.opacity) * Math.min(1, dt * 6);
    matLed.color.copy(o ? ia : eteinte);
    // vantail coincé : au survol, il force par à-coups (quelques millimètres), puis retombe
    const force = o ? Math.max(0, Math.sin(t * 9)) * 0.025 * (Math.sin(t * 2.3) > 0 ? 1 : 0) : 0;
    vantailGauche.current.position.x = -(l / 2 + COINCE + force);
    if (t - dernier.current > 1 / 12) {
      dernier.current = t;
      dessinEcran(canvas.getContext('2d'), canvas.width, canvas.height, s, actif, o, t);
      texEcran.needsUpdate = true;
    }
  });

  const lt = LARGEUR + MONTANT * 2;
  const neon = 0.022;
  const matNeon = survol && actif ? matNeonIA : matNeonMort;

  return (
    <group>
      {/* Par la fente : la lumière rouge de la salle suivante (et un peu de lumière sur le sol). */}
      <mesh position={[-COINCE / 2 - 0.02, HAUTEUR / 2, 0.006]} material={matRouge}>
        <planeGeometry args={[COINCE + 0.06, HAUTEUR - 0.02]} />
      </mesh>
      <pointLight position={[-COINCE / 2, 1.2, 0.5]} intensity={1.8} distance={3} decay={1.6} color="#d22a3c" />
      {/* Halo prune sur le mur, seulement au survol. */}
      <mesh position={[0, (HAUTEUR + 0.3) / 2, 0.004]} material={matHalo} raycast={() => null}>
        <planeGeometry args={[lt * 1.6, (HAUTEUR + 0.3) * 1.14]} />
      </mesh>
      {/* Chambranle. */}
      {[
        [-(LARGEUR + MONTANT) / 2, HAUTEUR / 2, MONTANT, HAUTEUR],
        [(LARGEUR + MONTANT) / 2, HAUTEUR / 2, MONTANT, HAUTEUR],
        [0, HAUTEUR + MONTANT / 2, lt, MONTANT],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.05]} material={matChambranle}>
          <boxGeometry args={[w, h, 0.1]} />
        </mesh>
      ))}
      {/* Filet de néon : mort, prune au survol. */}
      {[
        [-(lt / 2) + neon, HAUTEUR / 2, neon, HAUTEUR],
        [lt / 2 - neon, HAUTEUR / 2, neon, HAUTEUR],
        [0, HAUTEUR + MONTANT - neon, lt, neon],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, 0.101]} material={matNeon}>
          <planeGeometry args={[w, h]} />
        </mesh>
      ))}
      {/* Vantail gauche, coincé entrouvert (il glisse derrière le montant). */}
      <mesh ref={vantailGauche} position={[-(l / 2 + COINCE), HAUTEUR / 2, 0.045]} material={gauche}>
        <boxGeometry args={[l - 0.004, HAUTEUR - 0.01, 0.05]} />
      </mesh>
      <mesh position={[l / 2, HAUTEUR / 2, 0.045]} material={droite}>
        <boxGeometry args={[l - 0.004, HAUTEUR - 0.01, 0.05]} />
      </mesh>
      {/* Lecteur de badge, éteint (prune au survol). */}
      <group position={[(LARGEUR + MONTANT) / 2, 1.2, 0.11]}>
        <mesh material={matChambranle}>
          <boxGeometry args={[0.07, 0.13, 0.03]} />
        </mesh>
        <mesh position={[0, 0.035, 0.016]} material={matLed}>
          <circleGeometry args={[0.009, 12]} />
        </mesh>
      </group>
      {/* Écran au-dessus : toujours allumé, c'est l'IA. */}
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
