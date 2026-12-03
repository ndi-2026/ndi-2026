// Le couloir en 3D (React Three Fiber). Scènes et moteur repris du dépôt de l'équipe design-couloirs,
// dans musee/couloir3d/ : sections/AAAA-AAAA/ = une salle, moteur/ = caméra, placement, morceaux par défaut.
// Même interface que l'ancien placeholder Couloir2D (gardé en secours si WebGL est indisponible) :
//
//   <Couloir3D section={...} oeuvres={[...]} cartes={[...]} reduireEffets={bool} oeuvreOuverte={oeuvre|null}
//              onChoisirOeuvre={(oeuvre) => …} onSuivante={() => …} onPrecedente={() => …}
//              estPremiere={bool} estDerniere={bool} />
//
// La scène gère la caméra (elle s'approche du tableau cliqué) et sa propre transition entre salles ;
// le site garde le jeu (salle courante, cartes, vue de l'œuvre).
import { useEffect, useMemo } from 'react';
import { Canvas } from '@react-three/fiber';
import { CameraRig, Resolution } from '../couloir3d/moteur/Camera';
import Couloir from '../couloir3d/moteur/Couloir';
import { SECTIONS } from '../couloir3d/moteur/sections';
import { useScene } from '../couloir3d/moteur/store';
import '../couloir3d/moteur/couloir3d.css';

// Le clavier ne pilote la scène que si personne n'écrit et qu'aucune fenêtre n'est ouverte.
function clavierLibre(e) {
  if (e.ctrlKey || e.metaKey || e.altKey) return false;
  if (e.target.closest?.('input, textarea, select, [contenteditable], [role="dialog"], [role="menu"]')) return false;
  return !document.querySelector('[role="dialog"][data-state="open"]');
}

// Accès clavier et lecteurs d'écran : la liste des tableaux et des portes, visible au focus.
function AccesClavier({ oeuvres, cartes, estPremiere, estDerniere }) {
  const aller = (sens) => useScene.getState().allerSection(sens);
  const bouton =
    'border border-white/30 bg-[#0c0c0b]/90 px-3 py-1.5 text-left font-mono text-xs hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white';
  return (
    <nav
      aria-label="Tableaux de la salle"
      className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:top-3 focus-within:left-3 focus-within:z-10 focus-within:grid focus-within:max-w-sm focus-within:gap-1"
    >
      {oeuvres.map((o) => (
        <button key={o.id} type="button" className={bouton} onClick={() => useScene.getState().rappels.onChoisirOeuvre?.(o)}>
          {o.titre}, {o.annee}
          {cartes.includes(o.id) ? '' : ' (description verrouillée)'}
        </button>
      ))}
      {!estPremiere && (
        <button type="button" className={bouton} onClick={() => aller(-1)}>
          ← Salle précédente
        </button>
      )}
      <button type="button" className={bouton} onClick={() => aller(1)}>
        {estDerniere ? 'Sortie du musée →' : 'Porte : salle suivante →'}
      </button>
    </nav>
  );
}

export default function Couloir3D({
  section,
  oeuvres,
  cartes,
  reduireEffets,
  oeuvreOuverte = null,
  onChoisirOeuvre,
  onSuivante,
  onPrecedente,
  estPremiere,
  estDerniere,
}) {
  const scene = SECTIONS.find((s) => s.id === section.id) ?? SECTIONS[0];
  const mode = useScene((s) => s.mode);
  const transition = useScene((s) => s.transition);
  const changerSection = useScene((s) => s.changerSection);
  const terminer = useScene((s) => s.terminerTransition);
  // Les œuvres changent seulement avec la salle : placement et textures restent stables.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const oeuvresSalle = useMemo(() => oeuvres, [section.id, oeuvres.length]);

  // Les actions de la scène remontent au site.
  useEffect(() => {
    useScene.getState().setRappels({ sectionId: section.id, onChoisirOeuvre, onSuivante, onPrecedente, reduireEffets });
  }, [section.id, onChoisirOeuvre, onSuivante, onPrecedente, reduireEffets]);

  // Salle changée hors de la scène (tablette, recommencer) : on oublie la transition en cours.
  useEffect(() => {
    const s = useScene.getState();
    if (s.transition && s.transition.vers.id !== section.id) s.reinitialiser();
  }, [section.id]);

  // La vue de l'œuvre (site) s'est fermée : la caméra revient au point de départ.
  useEffect(() => {
    if (!oeuvreOuverte) useScene.getState().fermerOeuvre();
  }, [oeuvreOuverte]);

  // Démontage (sortie, bilan) : on repart propre.
  useEffect(
    () => () => {
      useScene.getState().reinitialiser();
      document.body.style.cursor = 'default';
    },
    [],
  );

  // ↑ salle suivante, ↓ salle précédente (comme dans design-couloirs).
  useEffect(() => {
    const touche = (e) => {
      if (!clavierLibre(e)) return;
      if (e.key === 'ArrowUp') useScene.getState().allerSection(1);
      else if (e.key === 'ArrowDown') useScene.getState().allerSection(-1);
      else return;
      e.preventDefault();
    };
    window.addEventListener('keydown', touche);
    return () => window.removeEventListener('keydown', touche);
  }, []);

  // La transition jouée est celle de la salle dans laquelle on entre.
  const Transition = transition?.vers.Transition;
  const resolution = reduireEffets ? Math.max(scene.style.resolution, 0.5) : scene.style.resolution;

  return (
    <div className={'couloir3d relative min-h-0 flex-1 bg-black' + (resolution < 1 ? ' pixelise' : '')}>
      <Canvas camera={{ fov: 60, near: 0.1, far: 200 }} aria-label={`Couloir 3D, salle ${section.periode}`}>
        <Resolution facteur={resolution} />
        <CameraRig />
        <Couloir key={scene.id} section={scene} oeuvres={oeuvresSalle} />
      </Canvas>

      <AccesClavier oeuvres={oeuvresSalle} cartes={cartes} estPremiere={estPremiere} estDerniere={estDerniere} />

      <p
        className={
          'pointer-events-none absolute bottom-4 left-1/2 m-0 hidden -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 font-mono text-xs whitespace-nowrap text-[#ebe7de]/85 transition-opacity lg:block ' +
          (mode === 'couloir' ? 'opacity-100' : 'opacity-0')
        }
      >
        Cliquez sur un tableau · Porte au fond ou ↑ : salle suivante · Flèche au sol ou ↓ : salle précédente
      </p>

      {Transition && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <Transition key={transition.vers.id} {...transition} changerSection={changerSection} terminer={terminer} />
        </div>
      )}
    </div>
  );
}
