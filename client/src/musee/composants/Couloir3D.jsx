// Le couloir en 3D (React Three Fiber). Scènes et moteur repris du dépôt de l'équipe design-couloirs,
// dans musee/couloir3d/ : sections/AAAA-AAAA/ = une salle, moteur/ = caméra, placement, morceaux par défaut.
// Même interface que l'ancien placeholder Couloir2D (gardé en secours si WebGL est indisponible) :
//
//   <Couloir3D section={...} oeuvres={[...]} cartes={[...]} reduireEffets={bool} oeuvreOuverte={oeuvre|null}
//              onPret={() => …} onChoisirOeuvre={(oeuvre, { sansCamera }) => …} onSuivante={() => …} onPrecedente={() => …}
//              estPremiere={bool} estDerniere={bool} salleFinale={bool} />
//
// salleFinale : on est derrière la dernière porte, dans la salle IX (scène 2046-2046) ; `oeuvres` ne contient
// alors que la carte de la salle finale, posée sur le pupitre.
//
// La scène gère la caméra (elle s'approche du tableau cliqué) et sa propre transition entre salles ;
// le site garde le jeu (salle courante, cartes, vue de l'œuvre).
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PerformanceMonitor } from '@react-three/drei';
import { CameraRig } from '../couloir3d/moteur/Camera';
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

// Scène 3D de la salle IX, derrière la dernière porte.
export const SALLE_FINALE = '2046-2046';

// Accès clavier et lecteurs d'écran : la liste des tableaux et des portes, visible au focus.
function AccesClavier({ oeuvres, cartes, estPremiere, estDerniere, salleFinale, verrouPorte }) {
  const aller = (sens) => useScene.getState().allerSection(sens);
  const bouton =
    'border border-white/30 bg-[#0c0c0b]/90 px-3 py-1.5 text-left font-mono text-xs hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-white';
  return (
    <nav
      aria-label="Tableaux de la salle"
      className="sr-only focus-within:not-sr-only focus-within:absolute focus-within:top-3 focus-within:left-3 focus-within:z-10 focus-within:grid focus-within:max-w-sm focus-within:gap-1"
    >
      {oeuvres.map((o) => (
        <button
          key={o.id}
          type="button"
          className={bouton}
          onClick={() => useScene.getState().rappels.onChoisirOeuvre?.(o, { sansCamera: true })}
        >
          {o.titre}, {o.annee}
          {cartes.includes(o.id) ? '' : ' (description verrouillée)'}
        </button>
      ))}
      {!estPremiere && (
        <button type="button" className={bouton} onClick={() => aller(-1)}>
          ← Salle précédente
        </button>
      )}
      {!salleFinale && (
        <button type="button" className={bouton} onClick={() => aller(1)}>
          {estDerniere ? (verrouPorte ? `Porte : salle IX, verrouillée (${verrouPorte} cartes)` : 'Porte : salle IX →') : 'Porte : salle suivante →'}
        </button>
      )}
    </nav>
  );
}

// Rendu piloté ici (priorité 1) : à l'arrivée dans une salle, ses shaders sont d'abord compilés en
// arrière-plan (compileAsync, extension KHR_parallel_shader_compile), et la salle n'est dessinée
// qu'ensuite. Sans ça, la première image d'une salle bloquait le navigateur 0,5 à 3 s (gel de la
// transition). Pendant la compilation, l'écran garde la dernière image (couverte par la transition).
// Prévient aussi le site quand la salle a vraiment été dessinée, pour effacer l'écran de chargement.
function RenduCompile({ salle, onPret }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const pret = useRef(false);
  const images = useRef(0);
  const signale = useRef(false);

  useEffect(() => {
    pret.current = false;
    let annule = false;
    // Une image d'attente laisse React monter toute la salle avant de compiler.
    const id = requestAnimationFrame(() => {
      // Les objets cachés au départ (survol, animations) sont compilés aussi : sinon ils figeaient
      // l'image la première fois qu'ils apparaissaient. Les lumières ne bougent pas (leur nombre
      // fait partie des shaders).
      const caches = [];
      scene.traverse((o) => {
        if (!o.visible && !o.isLight) {
          caches.push(o);
          o.visible = true;
        }
      });
      let compilation;
      try {
        compilation = gl.compileAsync(scene, camera);
      } finally {
        for (const o of caches) o.visible = false;
      }
      compilation
        .catch(() => {})
        .then(() => {
          if (annule) return;
          // Textures envoyées au GPU tout de suite, pas au premier regard vers elles (gel en pleine visite).
          const vues = new Set();
          scene.traverse((o) => {
            for (const m of o.material ? [].concat(o.material) : []) {
              for (const v of Object.values(m)) {
                if (v?.isTexture && !vues.has(v) && v.image && !v.isRenderTargetTexture) {
                  vues.add(v);
                  try {
                    gl.initTexture(v);
                  } catch {
                    /* texture pas encore prête : elle partira au premier rendu */
                  }
                }
              }
            }
          });
          pret.current = true;
        });
    });
    // Filet de sécurité : on dessine quoi qu'il arrive au bout de 4 s.
    const secours = setTimeout(() => (pret.current = true), 4000);
    return () => {
      annule = true;
      cancelAnimationFrame(id);
      clearTimeout(secours);
    };
  }, [salle, gl, scene, camera]);

  useFrame(() => {
    if (!pret.current) return;
    gl.render(scene, camera);
    images.current += 1;
    if (images.current >= 3 && !signale.current) {
      signale.current = true;
      onPret?.();
    }
  }, 1);
  return null;
}

// Antialiasing coûteux sur les petits GPU, et inutile sur un écran haute densité.
const ANTIALIAS = typeof window === 'undefined' || window.devicePixelRatio < 1.5;

export default function Couloir3D({
  section,
  oeuvres,
  cartes,
  reduireEffets,
  oeuvreOuverte = null,
  onPret,
  onChoisirOeuvre,
  onSuivante,
  onPrecedente,
  estPremiere,
  estDerniere,
  salleFinale = false,
  verrouPorte = null,
  onPorteVerrouillee,
}) {
  // Salle affichée : celle du site, ou la salle IX derrière la dernière porte.
  const idSalle = salleFinale ? SALLE_FINALE : section.id;
  const scene = SECTIONS.find((s) => s.id === idSalle) ?? SECTIONS[0];
  const mode = useScene((s) => s.mode);
  const transition = useScene((s) => s.transition);
  const changerSection = useScene((s) => s.changerSection);
  const terminer = useScene((s) => s.terminerTransition);
  // Les œuvres changent seulement avec la salle : placement et textures restent stables.
  // (Salle IX : la carte change d'image quand elle est obtenue ou que le compteur avance.)
  const cleOeuvres = oeuvres.map((o) => `${o.id}:${o.image}`).join('|');
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const oeuvresSalle = useMemo(() => oeuvres, [idSalle, cleOeuvres]);

  // Les actions de la scène remontent au site.
  useEffect(() => {
    // verrouPorte : compteur (« 21/28 ») tant que la porte de la salle VIII est fermée, sinon null.
    useScene.getState().setRappels({
      sectionId: idSalle,
      onChoisirOeuvre,
      onSuivante,
      onPrecedente,
      reduireEffets,
      verrouPorte: salleFinale ? null : verrouPorte,
      onPorteVerrouillee,
    });
  }, [idSalle, onChoisirOeuvre, onSuivante, onPrecedente, reduireEffets, salleFinale, verrouPorte, onPorteVerrouillee]);

  // Salle changée hors de la scène (tablette, recommencer) : on oublie la transition en cours.
  useEffect(() => {
    const s = useScene.getState();
    if (s.transition && s.transition.vers.id !== idSalle) s.reinitialiser();
  }, [idSalle]);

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
  const resolutionSalle = reduireEffets ? Math.max(scene.style.resolution, 0.5) : scene.style.resolution;
  // Résolution adaptative : si les images par seconde chutent, on dessine moins de pixels (jusqu’à 65 %).
  const [qualite, setQualite] = useState(1);
  const resolution = resolutionSalle * qualite;
  // Densité de pixels du rendu, passée en prop au Canvas. Plafond à 1,5 : au-delà, la différence ne se
  // voit pas et le coût double (écrans Retina, 4K). Elle doit passer par la prop et non par setDpr :
  // R3F remet le DPR à la valeur de sa prop (défaut [1, 2]) à chaque rendu du Canvas, ce qui annulait la
  // résolution des salles une à deux secondes après chaque entrée (tout se dessinait en DPR 2).
  const dpr = Math.min(typeof window === 'undefined' ? 1 : window.devicePixelRatio, 1.5) * resolution;
  // Œuvre ouverte : la caméra est arrivée, la scène ne bouge plus derrière le cartel. On ne redessine
  // qu'à la demande (rien ne tourne pour rien), et on reprend à la fermeture.
  const [pause, setPause] = useState(false);
  useEffect(() => {
    if (!oeuvreOuverte) return setPause(false);
    const t = setTimeout(() => setPause(true), 1200);
    return () => clearTimeout(t);
  }, [oeuvreOuverte]);

  return (
    <div className={'couloir3d relative min-h-0 flex-1 bg-black' + (resolutionSalle < 1 ? ' pixelise' : '')}>
      <Canvas
        camera={{ fov: 60, near: 0.1, far: 200 }}
        gl={{ antialias: ANTIALIAS, powerPreference: 'high-performance' }}
        dpr={dpr}
        frameloop={pause ? 'demand' : 'always'}
        onCreated={(etat) => {
          // Verre dépoli (transmission, salle V) : il floute de toute façon ce qu'il y a derrière,
          // une passe de transmission à demi-résolution suffit (4 fois moins de pixels).
          etat.gl.transmissionResolutionScale = 0.5;
          if (import.meta.env.DEV) window.__r3f = etat; // mesures de perf en dev
        }}
        aria-label={salleFinale ? 'Salle IX, après 2046' : `Couloir 3D, salle ${section.periode}`}
      >
        <PerformanceMonitor
          flipflops={3}
          onChange={({ factor }) => setQualite(Math.round((0.65 + 0.35 * factor) * 20) / 20)}
          onFallback={() => setQualite(0.65)}
        />
        <RenduCompile salle={scene.id} onPret={onPret} />
        <CameraRig />
        <Couloir key={scene.id} section={scene} oeuvres={oeuvresSalle} />
      </Canvas>

      <AccesClavier
        oeuvres={oeuvresSalle}
        cartes={cartes}
        estPremiere={estPremiere}
        estDerniere={estDerniere}
        salleFinale={salleFinale}
        verrouPorte={verrouPorte}
      />

      <p
        className={
          'pointer-events-none absolute bottom-4 left-1/2 m-0 hidden -translate-x-1/2 rounded-full bg-black/60 px-4 py-2 font-mono text-xs whitespace-nowrap text-[#ebe7de]/85 transition-opacity lg:block ' +
          (mode === 'couloir' ? 'opacity-100' : 'opacity-0')
        }
      >
        {salleFinale
          ? 'Cliquez sur la carte · Flèche au sol ou ↓ : salle VIII'
          : verrouPorte
            ? `Cliquez sur un tableau · Porte du fond verrouillée : ${verrouPorte} cartes · Flèche au sol ou ↓ : salle précédente`
            : 'Cliquez sur un tableau · Porte au fond ou ↑ : salle suivante · Flèche au sol ou ↓ : salle précédente'}
      </p>

      {Transition && (
        <div className="pointer-events-none fixed inset-0 z-50">
          <Transition key={transition.vers.id} {...transition} changerSection={changerSection} terminer={terminer} />
        </div>
      )}
    </div>
  );
}
