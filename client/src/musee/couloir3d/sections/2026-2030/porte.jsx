// 2026–2030 : porte coulissante en verre dépoli aqua, dans un cadre de laque blanche aux coins arrondis.
// Une fine ligne de lumière entre les deux battants ; au survol, ils s'entrouvrent et la lumière passe.
// L'enseigne est un bandeau de verre aqua intégré en haut du cadre, où le texte défile doucement.
// Repère : au sol (y = 0), face à +z, au centre du mur du fond (même contrat que la porte du moteur).
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';

const POLICE = '"Segoe UI", system-ui, -apple-system, sans-serif';
const P = { largeur: 1.6, hauteur: 2.6 };          // ouverture des battants (comme la porte du moteur)
const BANDEAU = { hauteur: 0.3, marge: 0.04 };     // afficheur au-dessus des battants
const CADRE = { epaisseur: 0.2, rayon: 0.22, profondeur: 0.1 };
const ENTROUVERTURE = 0.07;                        // m, par battant, au survol

// Rectangle aux coins arrondis, centré en x, posé sur y = y0.
function rectArrondi(forme, l, h, r, y0 = 0) {
  const x = -l / 2;
  forme.moveTo(x + r, y0);
  forme.lineTo(x + l - r, y0);
  forme.quadraticCurveTo(x + l, y0, x + l, y0 + r);
  forme.lineTo(x + l, y0 + h - r);
  forme.quadraticCurveTo(x + l, y0 + h, x + l - r, y0 + h);
  forme.lineTo(x + r, y0 + h);
  forme.quadraticCurveTo(x, y0 + h, x, y0 + h - r);
  forme.lineTo(x, y0 + r);
  forme.quadraticCurveTo(x, y0, x + r, y0);
  return forme;
}

// Verre dépoli aqua : dégradé vertical, grain fin, reflet doux sur le haut.
function dessinDepoli(s) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, s.verre[0]);
    d.addColorStop(1, s.verre[1]);
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 2500; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,60,90,0.05)';
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    const reflet = g.createLinearGradient(0, 0, w, h * 0.6);
    reflet.addColorStop(0, 'rgba(255,255,255,0.45)');
    reflet.addColorStop(0.5, 'rgba(255,255,255,0.08)');
    reflet.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = reflet;
    g.fillRect(0, 0, w, h);
  };
}

function Bandeau({ actif, survol, style: s }) {
  const canvas = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 1024; c.height = 192;
    return c;
  }, []);
  const texture = useJetable(() => {
    const t = new THREE.CanvasTexture(canvas);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    return t;
  }, [canvas]);
  const dernier = useRef(-1);
  const texte = actif ? 'SECTION SUIVANTE  →' : 'FIN DU COULOIR';

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - dernier.current < 1 / 30) return;
    dernier.current = t;
    const g = canvas.getContext('2d');
    const { width: w, height: h } = canvas;
    const fond = g.createLinearGradient(0, h, 0, 0);
    fond.addColorStop(0, survol ? '#3fc4e0' : s.verre[0]);
    fond.addColorStop(1, survol ? '#d6f8ff' : s.verre[1]);
    g.fillStyle = fond;
    g.fillRect(0, 0, w, h);
    // Texte qui défile en boucle, blanc avec un halo.
    g.font = `600 104px ${POLICE}`;
    g.textBaseline = 'middle'; g.textAlign = 'left';
    const pas = g.measureText(texte).width + 160;
    const decalage = (t * 70) % pas;
    g.save();
    g.shadowColor = survol ? 'rgba(255,255,255,0.95)' : 'rgba(255,255,255,0.6)';
    g.shadowBlur = survol ? 26 : 14;
    g.fillStyle = '#ffffff';
    for (let x = -decalage; x < w; x += pas) g.fillText(texte, x, h / 2 + 6);
    g.restore();
    // Brillance du verre par-dessus.
    const brillance = g.createLinearGradient(0, 0, 0, h * 0.5);
    brillance.addColorStop(0, 'rgba(255,255,255,0.55)');
    brillance.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = brillance;
    g.fillRect(0, 0, w, h * 0.5);
    texture.needsUpdate = true;
  });

  return (
    <mesh position={[0, P.hauteur + BANDEAU.marge + BANDEAU.hauteur / 2, 0.035]}>
      <planeGeometry args={[P.largeur, BANDEAU.hauteur]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

export function Porte({ actif, survol, style: s }) {
  const hautOuverture = P.hauteur + BANDEAU.marge * 2 + BANDEAU.hauteur;
  // Cadre : grand rectangle arrondi, percé de l'ouverture (battants + bandeau), extrudé et biseauté.
  const geoCadre = useJetable(() => {
    // Le bas du cadre plonge sous le sol : seuls les coins du haut sont arrondis à l'œil.
    const ext = rectArrondi(new THREE.Shape(), P.largeur + 2 * CADRE.epaisseur, hautOuverture + CADRE.epaisseur + 0.3, CADRE.rayon, -0.3);
    ext.holes.push(rectArrondi(new THREE.Path(), P.largeur, hautOuverture + 0.3, 0.08, -0.3));
    return new THREE.ExtrudeGeometry(ext, {
      depth: CADRE.profondeur, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 6, curveSegments: 12,
    });
  }, [hautOuverture]);
  const laque = useJetable(() => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.08 }), []);
  const texDepoli = useJetable(() => {
    const t = textureCanvas(128, 416, dessinDepoli(s));
    t.anisotropy = 8;
    return t;
  }, [s]);
  const verre = useJetable(() => new THREE.MeshPhysicalMaterial({
    map: texDepoli, roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.05, transparent: true, opacity: 0.94,
  }), [texDepoli]);
  const chrome = useJetable(() => new THREE.MeshStandardMaterial({ color: '#eef7fb', roughness: 0.12, metalness: 0.95 }), []);
  const lumiere = useJetable(() => new THREE.MeshBasicMaterial({ color: '#effcff', toneMapped: false }), []);
  const fente = useJetable(() => new THREE.MeshBasicMaterial({ color: '#bff6ff', transparent: true, toneMapped: false }), []);

  const battants = useRef([]);
  const ouverture = useRef(0);
  useFrame(({ clock }, dt) => {
    const cible = survol && actif ? 1 : 0;
    ouverture.current += (cible - ouverture.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 6));
    battants.current.forEach((b, i) => { if (b) b.position.x = (i ? 1 : -1) * (P.largeur / 4 + ouverture.current * ENTROUVERTURE); });
    // La ligne de lumière respire doucement ; elle s'intensifie au survol.
    fente.opacity = (actif ? 0.55 + 0.2 * Math.sin(clock.elapsedTime * 2) : 0.25) + ouverture.current * 0.4;
  });

  return (
    <group>
      <mesh geometry={geoCadre} material={laque} />
      {/* fond lumineux, visible quand les battants s'écartent */}
      <mesh position={[0, P.hauteur / 2, 0.005]} material={lumiere}>
        <planeGeometry args={[P.largeur, P.hauteur]} />
      </mesh>
      {[0, 1].map((i) => (
        <group key={i} ref={(o) => { battants.current[i] = o; }} position={[(i ? 1 : -1) * P.largeur / 4, 0, 0.03]}>
          <mesh position-y={P.hauteur / 2} material={verre}>
            <boxGeometry args={[P.largeur / 2 - 0.006, P.hauteur, 0.025]} />
          </mesh>
          {/* poignée verticale chromée, près de la jonction */}
          <mesh position={[(i ? -1 : 1) * (P.largeur / 4 - 0.1), 1.1, 0.03]} material={chrome}>
            <capsuleGeometry args={[0.014, 0.55, 4, 12]} />
          </mesh>
        </group>
      ))}
      {/* ligne de lumière entre les battants */}
      <mesh position={[0, P.hauteur / 2, 0.046]} material={fente}>
        <planeGeometry args={[0.012, P.hauteur - 0.1]} />
      </mesh>
      <Bandeau actif={actif} survol={survol} style={s} />
    </group>
  );
}
