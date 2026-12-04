// 2016–2020 : « le musée instagrammable ». Pop, lisse, avec un premier malaise.
// Étapes faites : ambiance, structure, éclairage, décor (decor.jsx), cadres (cadre.jsx),
// cartes (placement.json), transition (transition.jsx), porte (porte.jsx). Marqueur de retour : moteur.
import { useMemo } from 'react';
import * as THREE from 'three';
import { Cadre } from './cadre';
import { Decor } from './decor';
import { hasard } from './likes';
import { Transition } from './transition';
import { Porte } from './porte';
import { textureCanvas, useJetable } from '../../moteur/outils';

const style = {
  resolution: 0.65,
  couleurFond: '#d6b9c3',     // rose poudré grisé : sert aussi au brouillard
  couleurMurs: '#f0c4cc',     // rose millennial
  couleurSol: '#f2dcd5',      // base du terrazzo, rosée
  couleurPlafond: '#f9e9ec',
  couleurCadre: '#c9a46a',    // laiton
  // Clés propres à la scène.
  couleurNeon: '#ff4f9a',
  couleurCorail: '#ec8f86',   // aplats : bas des murs, arche du fond
  couleurOr: '#d4a95a',       // liserés
  couleurMenthe: '#9ed8c6',   // confettis Memphis
};

/* ------------------------------------------------------------------ textures */

// Mur long : rose en haut, aplat corail en bas, bord ondulé façon Memphis souligné d'or.
// `vagues` : nombre d'ondulations sur la longueur du mur.
function dessinMur(s, vagues) {
  return (g, w, h) => {
    g.fillStyle = s.couleurMurs;
    g.fillRect(0, 0, w, h);
    const base = h * 0.68;          // ~1,3 m du sol sur 4 m
    const amplitude = h * 0.025;
    const onde = (x) => base + Math.sin((x / w) * vagues * Math.PI * 2) * amplitude;
    g.beginPath();
    g.moveTo(0, h);
    for (let x = 0; x <= w; x += 4) g.lineTo(x, onde(x));
    g.lineTo(w, h);
    g.closePath();
    g.fillStyle = s.couleurCorail;
    g.fill();
    g.beginPath();
    for (let x = 0; x <= w; x += 4) g.lineTo(x, onde(x));
    g.strokeStyle = s.couleurOr;
    g.lineWidth = 4;
    g.stroke();
  };
}

// Mur du fond (6 × 4 m, 100 px/m) : grande arche corail autour de la porte,
// et confettis Memphis (triangles, gribouillis, points) tout autour : le « mur à selfie ».
function dessinFond(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurMurs;
    g.fillRect(0, 0, w, h);
    const cx = w / 2, demi = 130, hautDroit = h - 240; // arche de 2,6 m, sommet à ~3,7 m
    const arche = () => {
      g.beginPath();
      g.moveTo(cx - demi, h);
      g.lineTo(cx - demi, hautDroit);
      g.arc(cx, hautDroit, demi, Math.PI, 0);
      g.lineTo(cx + demi, h);
      g.closePath();
    };
    // Confettis, hors de l'arche.
    const r = hasard(2017);
    const couleurs = [s.couleurNeon, s.couleurOr, s.couleurMenthe, s.couleurCorail, '#ffffff'];
    for (let i = 0; i < 70; i++) {
      const x = r() * w, y = 20 + r() * (h - 60);
      if (Math.abs(x - cx) < demi + 25 && y > hautDroit - demi - 25) continue;
      const c = couleurs[Math.floor(r() * couleurs.length)];
      const a = r() * Math.PI * 2;
      g.save();
      g.translate(x, y);
      g.rotate(a);
      const forme = r();
      if (forme < 0.35) {               // triangle
        g.fillStyle = c;
        g.beginPath(); g.moveTo(0, -9); g.lineTo(8, 6); g.lineTo(-8, 6); g.closePath(); g.fill();
      } else if (forme < 0.7) {         // gribouillis
        g.strokeStyle = c; g.lineWidth = 3; g.lineCap = 'round';
        g.beginPath();
        for (let k = 0; k <= 12; k++) g.lineTo(-14 + k * 2.4, Math.sin(k * 1.2) * 4);
        g.stroke();
      } else {                          // point
        g.fillStyle = c;
        g.beginPath(); g.arc(0, 0, 4 + r() * 3, 0, Math.PI * 2); g.fill();
      }
      g.restore();
    }
    arche();
    g.fillStyle = s.couleurCorail;
    g.fill();
    g.strokeStyle = s.couleurOr;
    g.lineWidth = 5;
    g.stroke();
  };
}

// Terrazzo : fond clair rosé, éclats de couleurs de la palette.
function dessinTerrazzo(s) {
  const eclats = ['#f0a9b8', s.couleurNeon, s.couleurCorail, '#b9b2aa', s.couleurMenthe, s.couleurOr, '#ffffff'];
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    const r = hasard(2016);
    for (let i = 0; i < 300; i++) {
      const x = r() * w, y = r() * h;
      const taille = 1 + r() * (r() < 0.15 ? 5 : 2.2);
      g.fillStyle = eclats[Math.floor(r() * eclats.length)];
      g.globalAlpha = 0.55 + r() * 0.45;
      // Éclat irrégulier : polygone à 5 sommets.
      const points = [];
      for (let k = 0; k < 5; k++) {
        const a = (k / 5) * Math.PI * 2 + r() * 0.8;
        const rr = taille * (0.6 + r() * 0.6);
        points.push([Math.cos(a) * rr, Math.sin(a) * rr]);
      }
      // Dessiné aussi décalé d'une texture dans chaque sens : la répétition ne montre pas de couture.
      for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) {
        g.beginPath();
        for (const [px, py] of points) g.lineTo(x + dx + px, y + dy + py);
        g.closePath();
        g.fill();
      }
    }
    g.globalAlpha = 1;
  };
}

function textureLisse(t) {
  t.anisotropy = 8; // reste net quand on le regarde en rasant (sol)
  return t;
}

/* ------------------------------------------------------------------ structure */

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texMur = useJetable(() => textureLisse(textureCanvas(1024, 256, dessinMur(s, Math.round(L / 1.6)))), [s, L]);
  const texFond = useJetable(() => textureLisse(textureCanvas(600, 400, dessinFond(s))), [s]);
  const matMur = useJetable(() => new THREE.MeshStandardMaterial({ map: texMur, roughness: 0.85 }), [texMur]);
  const matFond = useJetable(() => new THREE.MeshStandardMaterial({ map: texFond, roughness: 0.85 }), [texFond]);
  const matEntree = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurMurs, roughness: 0.85 }), [s]);
  // Plinthes et corniche : blanc laqué, comme un musée neuf.
  const matLaque = useJetable(() => new THREE.MeshStandardMaterial({ color: '#fbf6f4', roughness: 0.3 }), []);

  return (
    <group>
      <mesh position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2} material={matMur}>
        <planeGeometry args={[L, H]} />
      </mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2} material={matMur}>
        <planeGeometry args={[L, H]} />
      </mesh>
      <mesh position={[0, H / 2, -L / 2]} material={matFond}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={matEntree}>
        <planeGeometry args={[W, H]} />
      </mesh>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          {/* plinthe */}
          <mesh position={[cote * (W / 2 - 0.015), 0.07, 0]} material={matLaque}>
            <boxGeometry args={[0.03, 0.14, L]} />
          </mesh>
          {/* corniche */}
          <mesh position={[cote * (W / 2 - 0.04), H - 0.05, 0]} material={matLaque}>
            <boxGeometry args={[0.08, 0.1, L]} />
          </mesh>
        </group>
      ))}
      {/* corniche du mur du fond */}
      <mesh position={[0, H - 0.05, -L / 2 + 0.04]} material={matLaque}>
        <boxGeometry args={[W, 0.1, 0.08]} />
      </mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(256, 256, dessinTerrazzo(s), { repetition: [dims.largeur / 2, dims.longueur / 2] })),
    [s, dims.largeur, dims.longueur],
  );
  // Sol poli : peu rugueux, il accrochera les reflets des lampes à l'étape éclairage.
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.35 }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurPlafond, roughness: 0.95 }), [s]);
  return (
    <mesh position-y={dims.hauteur} rotation-x={Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ éclairage */

// Lumière de musée à selfies : douce, partout pareille, flatteuse. Presque trop :
// pas de coin d'ombre, rien n'échappe au regard (le malaise discret).
function Eclairage({ dims, style: s }) {
  const k = s.lumiere ?? 1;
  const { hauteur: H, longueur: L } = dims;
  // Une rangée de lampes au milieu du plafond, tous les 3,5 m.
  const lampes = [];
  for (let z = L / 2 - 2.5; z > -L / 2 + 1; z -= 3.5) lampes.push(z);
  // La cible du projecteur doit être dans la scène pour que sa position compte.
  const cible = useMemo(() => new THREE.Object3D(), []);
  return (
    <>
      {/* Ciel blanc rosé, rebond corail venu du sol : le plafond n'est plus gris. */}
      <hemisphereLight args={['#fff4f6', '#f3b8b4', 1.4 * k]} />
      <ambientLight intensity={0.25 * k} color="#ffe8ee" />
      {lampes.map((z) => (
        <pointLight key={z} position={[0, H - 0.6, z]} intensity={6 * k} distance={9} decay={1.6} color="#ffeef2" />
      ))}
      {/* « Ring light » sur le mur à selfie du fond : l'arche ressort, comme sous un projecteur. */}
      <spotLight
        position={[0, H - 0.4, -L / 2 + 4]}
        target={cible}
        angle={0.6}
        penumbra={0.9}
        intensity={18 * k}
        decay={1.4}
        color="#ffd9e6"
      />
      <primitive object={cible} position={[0, 1.6, -L / 2]} />
    </>
  );
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, Cadre, Porte, Transition };
