// Assemble une section : structure, cadres placés selon placement.json (voir placement.js), porte, marqueur de retour.
// Le moteur gère le placement et les clics ; la section ne fait que le rendu de chaque morceau.
// Repris du dépôt design-couloirs : les œuvres viennent du site (musee.json) par la prop `oeuvres`.
import { useLayoutEffect, useMemo, useState } from 'react';
import { useScene } from './store';
import { SECTIONS, dimensions } from './sections';
import { placerCartes } from './placement';
import { texteTexture, useJetable, useTextureOeuvre } from './outils';
import { jouer } from '../../son/effets.js';

const HAUTEUR_YEUX = 1.7;

function useSurvol(actif = true) {
  const [survol, setSurvol] = useState(false);
  const libre = () => useScene.getState().mode === 'couloir';
  return [survol, {
    onPointerOver: (e) => {
      e.stopPropagation();
      if (!actif || !libre()) return;
      setSurvol(true);
      jouer('survol-3d'); // un tintement très léger quand le pointeur se pose sur un tableau ou une porte
      document.body.style.cursor = 'pointer';
    },
    onPointerOut: () => { setSurvol(false); document.body.style.cursor = 'default'; },
  }];
}

// Repère de dev : contour filaire du cadre et étiquette « #n · mur · z » (ne capte pas les clics).
function Repere({ texte }) {
  const tex = useJetable(() => texteTexture(texte, { couleur: '#00e5ff', fond: 'rgba(0,0,0,.75)' }), [texte]);
  return (
    <group raycast={() => null}>
      <mesh raycast={() => null}>
        <boxGeometry args={[1.95, 1.55, 0.12]} />
        <meshBasicMaterial color="#00e5ff" wireframe toneMapped={false} />
      </mesh>
      <mesh position={[0, 1, 0.07]} raycast={() => null}>
        <planeGeometry args={[1.6, 0.3]} />
        <meshBasicMaterial map={tex} transparent toneMapped={false} depthTest={false} />
      </mesh>
    </group>
  );
}

function Emplacement({ oeuvre, cote, z, dims, section, repere }) {
  const [survol, survolProps] = useSurvol();
  const texture = useTextureOeuvre(oeuvre);
  const x = cote * (dims.largeur / 2 - 0.06);         // cote : -1 gauche, +1 droite
  const y = section.style.hauteurCadres;
  // Vue rapprochée : le tableau est décalé vers la gauche de l'écran, le cartel (HTML) s'ouvre à droite.
  const dz = cote * 0.75;
  const vue = { pos: [x - cote * 2.4, y, z + dz], look: [x, y, z + dz] };
  const { Cadre } = section;
  return (
    <group
      position={[x, y, z]}
      rotation-y={cote < 0 ? Math.PI / 2 : -Math.PI / 2}
      {...survolProps}
      onClick={(e) => { e.stopPropagation(); useScene.getState().ouvrirOeuvre(oeuvre, vue); }}
    >
      <Cadre oeuvre={oeuvre} texture={texture} survol={survol} style={section.style} section={section} />
      {repere && <Repere texte={repere} />}
    </group>
  );
}

export default function Couloir({ section, oeuvres, emplacementsVisibles = false }) {
  const index = SECTIONS.indexOf(section);
  const emplacements = useMemo(() => placerCartes(section.id, oeuvres), [section.id, oeuvres]);
  const dims = useMemo(() => dimensions(section.style), [section.style]);
  const L = dims.longueur;

  // Point de vue de départ, posé sans animation à l'arrivée dans la section.
  useLayoutEffect(() => {
    useScene.getState().setAccueil({ pos: [0, HAUTEUR_YEUX, L / 2 - 0.6], look: [0, HAUTEUR_YEUX - 0.15, -L / 2] });
  }, [L]);

  // Sur le site, la dernière porte mène à la salle IX (Fable Cronos) : toutes les portes s'ouvrent.
  const suivante = true;
  const [survolPorte, porteProps] = useSurvol();
  const [survolRetour, retourProps] = useSurvol();

  const { Murs, Sol, Plafond, Eclairage, Decor, Porte, MarqueurRetour, PostEffets } = section;
  const p = { dims, style: section.style, section };

  return (
    <>
      <color attach="background" args={[section.style.couleurFond]} />
      <Murs {...p} />
      <Sol {...p} />
      <Plafond {...p} />
      <Eclairage {...p} />
      {Decor && <Decor {...p} />}

      {emplacements.map(({ carte, mur, z }, i) => (
        <Emplacement key={carte.id} oeuvre={carte} cote={mur === 'gauche' ? -1 : 1} dims={dims} section={section}
          z={L / 2 - dims.margeEntree - z * (L - dims.margeEntree - dims.margeFond)}
          repere={emplacementsVisibles ? `#${i + 1} · ${mur} · z ${z}` : null} />
      ))}

      <group position={[0, 0, -L / 2 + 0.02]} {...porteProps}
        onClick={(e) => { e.stopPropagation(); useScene.getState().allerSection(1); }}>
        <Porte actif={suivante} survol={survolPorte} {...p} />
      </group>

      {index > 0 && (
        <group position={[0, 0, L / 2 - 4.6]} {...retourProps}
          onClick={(e) => { e.stopPropagation(); useScene.getState().allerSection(-1); }}>
          <MarqueurRetour survol={survolRetour} {...p} />
        </group>
      )}

      {PostEffets && <PostEffets {...p} />}
    </>
  );
}
