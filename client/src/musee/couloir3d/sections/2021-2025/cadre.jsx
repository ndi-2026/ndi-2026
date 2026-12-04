// 2021–2025 : le cadre. Une caisse américaine en aluminium fin, qui « flotte » à 6 cm du mur
// avec une ombre douce simulée derrière. Sous le cadre, un cartel qui s'écrit tout seul
// (« génération… » puis « terminé ✓ ») : texte décoratif, jamais le contenu de la carte
// (titre et description restent dans la vue 2D du moteur). Au survol, un halo irisé s'allume.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';

const IMAGE = [1.6, 1.2];     // toile conseillée par le moteur
const BORD = 0.025;           // épaisseur visible de l'aluminium
const PROFONDEUR = 0.045;
const MUR = -0.058;           // le moteur pose l'origine du cadre à 6 cm du mur
const CARTEL = { largeur: 0.52, hauteur: 0.15, x: IMAGE[0] / 2 - 0.26, y: -IMAGE[1] / 2 - 0.2 };

// Petit nombre stable tiré de l'id de l'œuvre : chaque cartel démarre à un moment différent.
function hasardDe(id) {
  let h = 0;
  for (const c of String(id)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 1000) / 1000;
}

/* ------------------------------------------------------------------ textures fixes */

// Ombre portée sur le mur : rectangle aux bords très flous, plus marquée en bas (lumière zénithale).
// Sert d'alphaMap (lue dans la couleur) : fond noir opaque = transparent, blanc = ombre.
function dessinOmbre(g, w, h) {
  g.fillStyle = '#000000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(18px)';
  g.fillStyle = '#ffffff';
  g.fillRect(w * 0.14, h * 0.16, w * 0.72, h * 0.72);
  g.filter = 'none';
}

// Halo de survol : contour en dégradé irisé, flou vers l'extérieur.
function dessinHalo(irise) {
  return (g, w, h) => {
    g.clearRect(0, 0, w, h);
    const d = g.createLinearGradient(0, h, w, 0);
    irise.forEach((c, i) => d.addColorStop(i / (irise.length - 1), c));
    g.filter = 'blur(10px)';
    g.strokeStyle = d;
    g.lineWidth = 22;
    g.strokeRect(30, 30, w - 60, h - 60);
    g.filter = 'none';
  };
}

/* ------------------------------------------------------------------ cartel */

// Le cartel tape son statut, une barre de progression irisée se remplit, puis il affiche « terminé ✓ ».
function Cartel({ oeuvre, style: s }) {
  const [canvas, texture] = useCanvasAnime(512, 148);
  const depart = useRef(null);
  const fini = useRef(false);
  const retard = useMemo(() => 2.5 + hasardDe(oeuvre?.id ?? '') * 2, [oeuvre?.id]);

  useFrame(({ clock }) => {
    if (fini.current) return;
    if (depart.current === null) depart.current = clock.elapsedTime;
    // t < 0 : pas encore commencé ; 0 → 0,6 s : « génération… » se tape ; ensuite la barre avance (2,4 s).
    const t = clock.elapsedTime - depart.current - retard;
    const progres = Math.max(0, Math.min(1, (t - 0.6) / 2.4));
    const g = canvas.getContext('2d');
    const { width: w, height: h } = canvas;

    g.clearRect(0, 0, w, h);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(0, 0, w, h, 10); g.fill();

    g.textAlign = 'left'; g.textBaseline = 'middle';
    g.fillStyle = '#8b8a96';
    g.font = `600 24px ${POLICE}`;
    g.fillText('✦ CARTEL GÉNÉRÉ', 28, 34);

    let texte = '';
    if (t >= 0 && t < 0.6) texte = 'génération…'.slice(0, Math.ceil(t / 0.6 * 11));
    else if (t >= 0.6) texte = progres < 1 ? `génération… ${Math.round(progres * 100)} %` : 'terminé ✓';
    g.fillStyle = s.couleurTexte;
    g.font = `500 34px ${POLICE}`;
    g.fillText(texte, 28, 80);
    if (progres < 1 && Math.sin(clock.elapsedTime * 7) > 0) {
      g.fillRect(28 + g.measureText(texte).width + 4, 62, 3, 36);
    }

    // Barre de progression.
    g.fillStyle = '#ebeaf0';
    g.beginPath(); g.roundRect(28, 116, w - 56, 8, 4); g.fill();
    if (progres > 0) {
      const d = g.createLinearGradient(28, 0, w - 28, 0);
      s.irise.forEach((c, i) => d.addColorStop(i / (s.irise.length - 1), c));
      g.fillStyle = d;
      g.beginPath(); g.roundRect(28, 116, (w - 56) * progres, 8, 4); g.fill();
    }

    texture.needsUpdate = true;
    if (progres === 1) fini.current = true; // l'image finale reste, plus besoin de redessiner
  });

  return (
    <group position={[CARTEL.x, CARTEL.y, MUR + 0.012]}>
      <mesh>
        <boxGeometry args={[CARTEL.largeur, CARTEL.hauteur, 0.01]} />
        <meshStandardMaterial color="#ffffff" roughness={0.5} />
      </mesh>
      <mesh position-z={0.0055}>
        <planeGeometry args={[CARTEL.largeur, CARTEL.hauteur]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ cadre */

export function Cadre({ oeuvre, texture, survol, style: s }) {
  const texOmbre = useJetable(() => textureCanvas(256, 200, dessinOmbre), []);
  const texHalo = useJetable(() => textureCanvas(512, 400, dessinHalo(s.irise)), [s.irise]);
  const matAlu = useJetable(() => new THREE.MeshStandardMaterial({
    color: s.couleurCadre, metalness: 0.75, roughness: 0.32,
  }), [s]);
  const [lw, lh] = [IMAGE[0] + BORD * 2, IMAGE[1] + BORD * 2];
  const zFace = MUR + PROFONDEUR + 0.03; // face avant du cadre

  matAlu.emissive.set(survol ? s.couleurGrille : '#000000');
  matAlu.emissiveIntensity = survol ? 0.5 : 0;

  return (
    <group>
      {/* Ombre douce sur le mur, décalée vers le bas. */}
      <mesh position={[0, -0.07, MUR + 0.002]} raycast={() => null}>
        <planeGeometry args={[lw * 1.4, lh * 1.45]} />
        <meshBasicMaterial color="#2b2840" alphaMap={texOmbre} transparent opacity={0.4} depthWrite={false} />
      </mesh>
      {/* Halo irisé au survol. */}
      <mesh position={[0, 0, MUR + 0.004]} visible={survol} raycast={() => null}>
        <planeGeometry args={[lw * 1.25, lh * 1.32]} />
        <meshBasicMaterial map={texHalo} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Caisse en aluminium : quatre baguettes autour de l'image. */}
      {[
        [0, (IMAGE[1] + BORD) / 2, lw, BORD],
        [0, -(IMAGE[1] + BORD) / 2, lw, BORD],
        [-(IMAGE[0] + BORD) / 2, 0, BORD, IMAGE[1]],
        [(IMAGE[0] + BORD) / 2, 0, BORD, IMAGE[1]],
      ].map(([x, y, w, h], i) => (
        <mesh key={i} position={[x, y, zFace - PROFONDEUR / 2]} material={matAlu}>
          <boxGeometry args={[w, h, PROFONDEUR]} />
        </mesh>
      ))}
      {/* Fond de la caisse, puis l'œuvre légèrement en retrait de la face avant. */}
      <mesh position-z={zFace - PROFONDEUR + 0.002}>
        <planeGeometry args={[IMAGE[0], IMAGE[1]]} />
        <meshStandardMaterial color="#e9e8ee" roughness={0.9} />
      </mesh>
      <mesh position-z={zFace - 0.008}>
        <planeGeometry args={IMAGE} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.22} roughness={0.7} />
      </mesh>
      <Cartel oeuvre={oeuvre} style={s} />
    </group>
  );
}
