// 2016–2020 : le cadre est un post Instagram.
// Carte blanche arrondie : barre du haut (avatar à anneau « story », traits gris à la place
// du pseudo, « ••• »), l'image de l'œuvre, barre du bas (cœur, bulle, avion, signet)
// et un compteur de likes qui monte tout seul. Au survol, le cœur se remplit.
// Aucun texte de carte ici : titre et description restent dans la vue 2D du moteur.
import { useMemo } from 'react';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { graineDe, useCompteurLikes } from './likes';

// Dimensions de la carte (m). L'image de l'œuvre (1,6 × 1,2) est centrée sur l'origine.
const LARGEUR = 1.8;
const HAUT = 0.85;          // bord haut de la carte (barre du haut : 0,6 → 0,85)
const BAS = -0.95;          // bord bas de la carte (barre du bas : -0,6 → -0,95)
const HAUTEUR = HAUT - BAS; // 1,8 : carte carrée, comme un post
const PX = 512 / LARGEUR;   // pixels de texture par mètre

const ENCRE = '#262626';
const GRIS = '#dbdbdb';

// Position d'un point de la carte (en pixels de texture) dans le repère du cadre (en m).
const versX = (px) => -LARGEUR / 2 + px / PX;
const versY = (py) => HAUT - py / PX;

function cheminCoeur(g, x, y, t) {
  g.beginPath();
  g.moveTo(x, y + t * 0.35);
  g.bezierCurveTo(x, y, x - t * 0.5, y - t * 0.1, x - t * 0.5, y + t * 0.3);
  g.bezierCurveTo(x - t * 0.5, y + t * 0.6, x - t * 0.1, y + t * 0.75, x, y + t * 0.95);
  g.bezierCurveTo(x + t * 0.1, y + t * 0.75, x + t * 0.5, y + t * 0.6, x + t * 0.5, y + t * 0.3);
  g.bezierCurveTo(x + t * 0.5, y - t * 0.1, x, y, x, y + t * 0.35);
  g.closePath();
}

// Fond de la carte : tout sauf l'image et le compteur (dessinés à part).
function dessinCarte(couleurNeon) {
  return (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.beginPath();
    g.roundRect(0, 0, w, h, 22);
    g.fill();

    // Barre du haut : avatar avec anneau « story » en dégradé.
    const ay = (HAUT - 0.725) * PX; // centre vertical de la barre du haut
    const degrade = g.createLinearGradient(14, ay + 24, 62, ay - 24);
    degrade.addColorStop(0, '#f9b233');
    degrade.addColorStop(0.5, couleurNeon);
    degrade.addColorStop(1, '#8a3ab9');
    g.fillStyle = degrade;
    g.beginPath(); g.arc(38, ay, 24, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#ffffff';
    g.beginPath(); g.arc(38, ay, 20, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#f0c4cc';
    g.beginPath(); g.arc(38, ay, 17, 0, Math.PI * 2); g.fill();
    // Pseudo et lieu : de simples traits gris.
    g.fillStyle = GRIS;
    g.beginPath(); g.roundRect(74, ay - 13, 130, 11, 5); g.fill();
    g.beginPath(); g.roundRect(74, ay + 4, 80, 9, 4); g.fill();
    // « ••• »
    g.fillStyle = ENCRE;
    for (const dx of [-14, 0, 14]) { g.beginPath(); g.arc(w - 34 + dx, ay, 3.5, 0, Math.PI * 2); g.fill(); }

    // Barre du bas : icônes.
    const iy = (HAUT + 0.6) * PX + 12; // haut de la rangée d'icônes
    g.strokeStyle = ENCRE;
    g.lineWidth = 3.5;
    g.lineJoin = 'round';
    g.lineCap = 'round';
    cheminCoeur(g, 34, iy, 30); g.stroke();
    // bulle
    g.beginPath(); g.arc(88, iy + 14, 13, Math.PI * 0.8, Math.PI * 2.55); g.lineTo(76, iy + 28); g.closePath(); g.stroke();
    // avion en papier
    g.beginPath(); g.moveTo(118, iy + 2); g.lineTo(148, iy + 2); g.lineTo(132, iy + 28); g.lineTo(129, iy + 13); g.closePath(); g.stroke();
    g.beginPath(); g.moveTo(129, iy + 13); g.lineTo(148, iy + 2); g.stroke();
    // signet
    g.beginPath(); g.moveTo(w - 46, iy); g.lineTo(w - 24, iy); g.lineTo(w - 24, iy + 28); g.lineTo(w - 35, iy + 19); g.lineTo(w - 46, iy + 28); g.closePath(); g.stroke();
  };
}

function dessinCoeurPlein(couleurNeon) {
  return (g, w) => {
    g.fillStyle = couleurNeon;
    cheminCoeur(g, w / 2, 4, w - 8);
    g.fill();
  };
}

function dessinCompteur(g, w, h, nombre) {
  g.fillStyle = ENCRE;
  g.textBaseline = 'middle';
  g.font = `bold ${Math.round(h * 0.62)}px system-ui, sans-serif`;
  g.fillText(`${nombre.toLocaleString('fr-FR')} J'aime`, 2, h / 2);
}

// Carte arrondie en volume (dos et tranche), sous la texture de face.
function formeCarte() {
  const r = 22 / PX, x0 = -LARGEUR / 2, x1 = LARGEUR / 2;
  const f = new THREE.Shape();
  f.moveTo(x0 + r, BAS);
  f.lineTo(x1 - r, BAS); f.quadraticCurveTo(x1, BAS, x1, BAS + r);
  f.lineTo(x1, HAUT - r); f.quadraticCurveTo(x1, HAUT, x1 - r, HAUT);
  f.lineTo(x0 + r, HAUT); f.quadraticCurveTo(x0, HAUT, x0, HAUT - r);
  f.lineTo(x0, BAS + r); f.quadraticCurveTo(x0, BAS, x0 + r, BAS);
  return f;
}

export function Cadre({ oeuvre, texture, survol, style: s }) {
  const neon = s.couleurNeon;
  const texCarte = useJetable(() => {
    const t = textureCanvas(512, 512, dessinCarte(neon));
    t.anisotropy = 8;
    return t;
  }, [neon]);
  const texCoeur = useJetable(() => textureCanvas(64, 64, dessinCoeurPlein(neon)), [neon]);
  const geoVolume = useJetable(
    () => new THREE.ExtrudeGeometry(formeCarte(), { depth: 0.03, bevelEnabled: false, curveSegments: 6 }),
    [],
  );
  const graine = useMemo(() => graineDe(oeuvre?.id ?? 'oeuvre'), [oeuvre?.id]);
  const texCompteur = useCompteurLikes({
    graine, largeur: 320, hauteur: 48, dessin: dessinCompteur, depart: [1200, 48000],
  });

  // Au survol, la carte « se soulève » légèrement, comme un post qu'on touche.
  const z = survol ? 0.05 : 0;
  return (
    <group position-z={z} scale={survol ? 1.03 : 1}>
      <mesh geometry={geoVolume}>
        <meshStandardMaterial color="#f7f3f4" roughness={0.6} />
      </mesh>
      {/* Face de la carte : barres du haut et du bas. */}
      <mesh position={[0, (HAUT + BAS) / 2, 0.031]}>
        <planeGeometry args={[LARGEUR, HAUTEUR]} />
        <meshStandardMaterial map={texCarte} transparent roughness={0.6} emissive="#ffffff" emissiveIntensity={0.08} />
      </mesh>
      {/* L'œuvre, comme une photo du post. */}
      <mesh position-z={0.033}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.3} roughness={0.85} />
      </mesh>
      {/* Cœur rempli au survol, posé sur le cœur vide. */}
      <mesh position={[versX(34), versY((HAUT + 0.6) * PX + 12 + 15), 0.034]} visible={survol}>
        <planeGeometry args={[34 / PX, 34 / PX]} />
        <meshBasicMaterial map={texCoeur} transparent toneMapped={false} />
      </mesh>
      {/* Compteur de likes, à gauche sous les icônes. */}
      <mesh position={[versX(16) + 0.4, versY((HAUT + 0.6) * PX + 12 + 57), 0.034]}>
        <planeGeometry args={[0.8, 0.12]} />
        <meshBasicMaterial map={texCompteur} transparent toneMapped={false} />
      </mesh>
    </group>
  );
}
