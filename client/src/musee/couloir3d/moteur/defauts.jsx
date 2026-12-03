// Version par défaut de chaque morceau du couloir.
// Une section qui ne définit pas un morceau utilise celui-ci.
// Tous les composants 3D reçoivent { dims, style, section } ; voir README pour le contrat complet.
import { useEffect, useState } from 'react';
import { texteTexture, textureCanvas, useJetable } from './outils';

export const STYLE_DEFAUT = {
  resolution: 1,            // 1 = pleine résolution ; 0.25 = 4× moins de pixels (look rétro)
  couleurFond: '#0d0b09',
  couleurMurs: '#2f4a43',
  couleurSol: '#6b4a2f',
  couleurPlafond: '#e8e2d6',
  couleurCadre: '#3b2716',
  lumiere: 1,               // multiplicateur global de l'éclairage par défaut
  largeur: 6,               // dimensions du couloir (m)
  hauteur: 4,
  longueur: 14,             // longueur du couloir (m) ; les cartes sont placées par placement.json
  hauteurCadres: 1.8,       // hauteur du centre des cadres
};

/* ------------------------------------------------------------------ structure */

export function Murs({ dims, style }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  return (
    <group>
      <mesh position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2}>
        <planeGeometry args={[L, H]} />
        <meshStandardMaterial color={style.couleurMurs} roughness={0.9} />
      </mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2}>
        <planeGeometry args={[L, H]} />
        <meshStandardMaterial color={style.couleurMurs} roughness={0.9} />
      </mesh>
      <mesh position={[0, H / 2, -L / 2]}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={style.couleurMurs} roughness={0.9} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI}>
        <planeGeometry args={[W, H]} />
        <meshStandardMaterial color={style.couleurMurs} roughness={0.9} />
      </mesh>
    </group>
  );
}

export function Sol({ dims, style }) {
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
      <meshStandardMaterial color={style.couleurSol} roughness={0.6} />
    </mesh>
  );
}

export function Plafond({ dims, style }) {
  return (
    <mesh position-y={dims.hauteur} rotation-x={Math.PI / 2}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
      <meshStandardMaterial color={style.couleurPlafond} roughness={1} />
    </mesh>
  );
}

export function Eclairage({ dims, style }) {
  const k = style.lumiere;
  const lampes = [];
  for (let z = dims.longueur / 2 - 3; z > -dims.longueur / 2; z -= 5) lampes.push(z);
  return (
    <>
      <hemisphereLight args={['#fff3e0', '#3a2a1a', 1.1 * k]} />
      <ambientLight intensity={0.35 * k} />
      {lampes.map((z) => (
        <pointLight key={z} position={[0, dims.hauteur - 0.3, z]} intensity={9 * k} decay={2} color="#ffe6c0" />
      ))}
    </>
  );
}

/* ------------------------------------------------------------------ cadre */

// Dessiné à l'origine, face à +z, centré verticalement. Le moteur le place sur le mur.
export function Cadre({ texture, survol, style }) {
  return (
    <group>
      <mesh>
        <boxGeometry args={[1.84, 1.44, 0.08]} />
        <meshStandardMaterial color={style.couleurCadre} roughness={0.5} metalness={0.2}
          emissive={survol ? '#5a3f12' : '#000000'} />
      </mesh>
      <mesh position-z={0.045}>
        <boxGeometry args={[1.68, 1.28, 0.01]} />
        <meshStandardMaterial color="#b8914a" metalness={0.6} roughness={0.35} />
      </mesh>
      <mesh position-z={0.051}>
        <planeGeometry args={[1.6, 1.2]} />
        <meshStandardMaterial map={texture} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.3} roughness={0.85} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ navigation */

// Dessinée au sol (y = 0), face à +z, au centre du mur du fond.
export function Porte({ actif, survol }) {
  const bois = useJetable(() => textureCanvas(256, 416, (g, w, h) => {
    g.fillStyle = '#4a2f1c'; g.fillRect(0, 0, w, h);
    g.strokeStyle = '#2a1a0e'; g.lineWidth = 10; g.strokeRect(5, 5, w - 10, h - 10);
    g.lineWidth = 6;
    for (const [x, y] of [[30, 30], [w / 2 + 10, 30], [30, h / 2 + 10], [w / 2 + 10, h / 2 + 10]]) g.strokeRect(x, y, w / 2 - 40, h / 2 - 40);
    g.fillStyle = '#d8b26a'; g.beginPath(); g.arc(w - 30, h / 2, 8, 0, Math.PI * 2); g.fill();
  }), []);
  const enseigne = useJetable(
    () => texteTexture(actif ? 'SECTION SUIVANTE  →' : 'FIN DU COULOIR', { couleur: actif ? '#d8b26a' : '#7d7466' }),
    [actif],
  );
  return (
    <group>
      <mesh position-y={1.3}>
        <planeGeometry args={[1.6, 2.6]} />
        <meshStandardMaterial map={bois} emissive={survol ? '#3a2a10' : '#000000'} />
      </mesh>
      <mesh position-y={2.95}>
        <planeGeometry args={[1.6, 0.3]} />
        <meshBasicMaterial map={enseigne} toneMapped={false} />
      </mesh>
    </group>
  );
}

// Dessiné à plat sur le sol, près du point de vue de départ.
export function MarqueurRetour({ survol }) {
  const tex = useJetable(() => textureCanvas(512, 256, (g, w) => {
    g.strokeStyle = '#d8b26a'; g.lineWidth = 14; g.lineCap = 'round'; g.lineJoin = 'round';
    for (const y of [50, 100]) { g.beginPath(); g.moveTo(w / 2 - 70, y); g.lineTo(w / 2, y + 45); g.lineTo(w / 2 + 70, y); g.stroke(); }
    g.fillStyle = '#d8b26a'; g.font = '600 34px system-ui, sans-serif'; g.textAlign = 'center';
    g.fillText('SECTION PRÉCÉDENTE', w / 2, 220);
  }), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={0.01}>
      <planeGeometry args={[2, 1]} />
      <meshBasicMaterial map={tex} transparent opacity={survol ? 1 : 0.8} depthWrite={false} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ transition (HTML) */

/**
 * Transition par défaut : fondu au noir, l'année défile, fondu retour.
 * Contrat : appeler `changerSection()` quand l'écran est couvert, puis `terminer()` à la fin.
 */
export function Transition({ de, vers, changerSection, terminer }) {
  const [visible, setVisible] = useState(false);
  const [annee, setAnnee] = useState(de.debut);

  useEffect(() => {
    let raf;
    const minuteurs = [
      setTimeout(() => setVisible(true), 20),
      setTimeout(() => {
        changerSection();
        const t0 = performance.now();
        const pas = (t) => {
          const k = Math.min(1, (t - t0) / 900);
          setAnnee(Math.round(de.debut + (vers.debut - de.debut) * k));
          if (k < 1) raf = requestAnimationFrame(pas);
        };
        raf = requestAnimationFrame(pas);
      }, 450),
      setTimeout(() => setVisible(false), 1500),
      setTimeout(terminer, 1950),
    ];
    return () => { minuteurs.forEach(clearTimeout); cancelAnimationFrame(raf); };
  }, [de, vers, changerSection, terminer]);

  return (
    <div className={'transition-defaut' + (visible ? ' visible' : '')} aria-live="polite">
      <span>{annee}</span>
    </div>
  );
}

export const DEFAUTS = {
  style: STYLE_DEFAUT,
  Murs, Sol, Plafond, Eclairage, Cadre, Porte, MarqueurRetour, Transition,
  Decor: null,
  PostEffets: null,
};

