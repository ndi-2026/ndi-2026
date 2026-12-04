// Tablette portée par le joueur : un écran HTML posé en overlay au-dessus de la scène.
// Applis : jeux et plan. Ajouter une appli = une entrée dans APPLIS.
// (Pour une tablette DANS la 3D : mettre <EcranTablette /> dans un <Html transform> de drei.)
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { nbCartes, oeuvres, sections, useMusee } from '../store.js';
import { jouer } from '../son/effets.js';
import Jeux from './Jeux.jsx';

function Vide({ children }) {
  return <p className="m-auto max-w-56 py-16 text-center font-mono text-xs leading-relaxed opacity-60">{children}</p>;
}

function Titre({ children, detail }) {
  return (
    <div className="mb-4 flex items-baseline justify-between border-b border-current/20 pb-2">
      <h2 className="titre-serif m-0 text-2xl">{children}</h2>
      {detail && <span className="font-mono text-xs opacity-60">{detail}</span>}
    </div>
  );
}

// Plan du couloir : progression par salle, retour rapide vers une salle déjà visitée.
function Plan({ onAller }) {
  const { sectionIndex, sectionMax, cartes } = useMusee();
  return (
    <div>
      <Titre detail={`${nbCartes(cartes)}/${oeuvres.length} cartes`}>Plan</Titre>
      <ol className="m-0 grid gap-1 p-0">
        {sections.map((s, i) => {
          const total = oeuvres.filter((o) => o.sectionId === s.id);
          const eues = total.filter((o) => cartes.includes(o.id)).length;
          const ouverte = i <= sectionMax;
          return (
            <li key={s.id} className="list-none">
              <button
                type="button"
                disabled={!ouverte || i === sectionIndex}
                onClick={() => onAller(i)}
                className={cn(
                  'grid w-full grid-cols-[2.2rem_1fr_auto] items-center gap-2 px-2 py-2 text-left hover:bg-current/5 disabled:hover:bg-transparent',
                  i === sectionIndex && 'bg-current/10',
                  !ouverte && 'opacity-55',
                )}
                aria-current={i === sectionIndex ? 'location' : undefined}
              >
                <span className="font-mono text-xs opacity-60">{s.numero}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm">{ouverte ? s.nom : 'Salle non visitée'}</span>
                  <span className="block font-mono text-xs opacity-75">{s.periode}</span>
                </span>
                <span className="font-mono text-xs tabular-nums opacity-80">
                  {i === sectionIndex ? 'vous êtes ici' : `${eues}/${total.length}`}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const APPLIS = [
  { id: 'jeux', nom: 'Jeux', rendu: () => <Jeux compact /> },
  { id: 'plan', nom: 'Plan', rendu: ({ onAller }) => <Plan onAller={onAller} /> },
];

function Heure() {
  const [h, setH] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setH(new Date()), 15000);
    return () => clearInterval(id);
  }, []);
  return <span>{h.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</span>;
}

export function EcranTablette({ onAller = () => {} }) {
  const [appli, setAppli] = useState('jeux');
  const contenu = useRef(null);
  const courante = APPLIS.find((a) => a.id === appli);
  return (
    <div className="theme-nuit flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between px-4 pt-2 pb-1 font-mono text-xs tracking-widest uppercase opacity-75">
        <span>Unit-46 OS</span>
        <Heure />
      </div>
      <div ref={contenu} className="flex min-h-0 flex-1 flex-col overflow-y-auto px-5 py-4">
        {courante.rendu({ onAller })}
      </div>
      <nav aria-label="Applis de la tablette" className="grid shrink-0 grid-cols-2 border-t border-current/15">
        {APPLIS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => {
              setAppli(a.id);
              if (contenu.current) contenu.current.scrollTop = 0;
            }}
            aria-current={a.id === appli ? 'page' : undefined}
            className={cn(
              'relative py-3 font-mono text-xs tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current',
              a.id === appli ? 'opacity-100' : 'opacity-70 hover:opacity-100',
            )}
          >
            {a.id === appli && <span className="absolute inset-x-4 top-0 h-0.5 bg-current" aria-hidden />}
            {a.nom}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function Tablette({ ouverte, onFermer, onAller, onAnimationFin }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const boite = useRef(null);
  const [affichee, setAffichee] = useState(ouverte);
  const avant = useRef(ouverte);
  useEffect(() => {
    if (avant.current === ouverte) return;
    avant.current = ouverte;
    jouer(ouverte ? 'tablette-ouvre' : 'tablette-ferme');
  }, [ouverte]);

  useEffect(() => {
    if (ouverte) {
      setAffichee(true);
      return;
    }
    if (reduire) setAffichee(false);
  }, [ouverte, reduire]);

  useEffect(() => {
    if (!ouverte || !affichee) return;
    const precedent = document.activeElement;
    boite.current
      ?.querySelector('nav[aria-label="Applis de la tablette"] button:not([disabled])')
      ?.focus();
    const clavier = (e) => {
      if (e.key === 'Escape' && !e.defaultPrevented) {
        onFermer();
        return;
      }
      if (e.key !== 'Tab') return;
      const boutons = [...(boite.current?.querySelectorAll('button:not([disabled])') ?? [])];
      const premier = boutons[0];
      const dernier = boutons[boutons.length - 1];
      if (e.shiftKey && document.activeElement === premier) {
        e.preventDefault();
        dernier?.focus();
      } else if (!e.shiftKey && document.activeElement === dernier) {
        e.preventDefault();
        premier?.focus();
      }
    };
    window.addEventListener('keydown', clavier);
    return () => {
      window.removeEventListener('keydown', clavier);
      precedent?.focus?.();
    };
  }, [ouverte, affichee, onFermer]);

  if (!affichee) return null;
  return (
    <div
      ref={boite}
      role="dialog"
      aria-modal={ouverte}
      aria-hidden={!ouverte}
      aria-label="Tablette"
      className={cn(
        'tablette-plein-ecran pointer-events-none fixed inset-y-0 right-0 left-0 z-[60] flex items-center justify-center text-[#ebe7de] lg:left-[17rem] xl:left-[23rem]',
      )}
    >
      <div
        className={cn(
          'pointer-events-auto relative flex h-[min(92svh,820px)] w-[min(88vw,1100px)] max-w-[1100px] flex-col rounded-[2rem] border border-white/20 bg-[#292825] p-2 shadow-[0_24px_100px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.18)] sm:rounded-[2.5rem] sm:p-3 lg:w-[calc(100vw-19rem)] xl:w-[calc(100vw-25rem)]',
          !reduire && ouverte && 'tablette-plein-ecran--animation',
          !reduire && !ouverte && 'tablette-plein-ecran--rangement',
          !ouverte && 'pointer-events-none',
        )}
        onAnimationEnd={(e) => {
          if (e.target !== e.currentTarget) return;
          if (!ouverte) setAffichee(false);
          onAnimationFin?.();
        }}
      >
        <div className="relative flex min-h-0 flex-1 flex-col rounded-[1.55rem] border border-white/10 bg-[#1d1c1a] p-2 shadow-[inset_0_1px_4px_rgba(255,255,255,0.08)] sm:rounded-[2rem] sm:p-3">
          <div
            aria-hidden="true"
            className="absolute top-2 left-1/2 z-10 flex -translate-x-1/2 items-center gap-2"
          >
            <span className="size-1.5 rounded-full bg-[#08090c] ring-1 ring-white/10 shadow-[0_0_4px_rgba(80,140,220,0.5)]" />
            <span className="h-1 w-8 rounded-full bg-[#10100f] shadow-inner" />
          </div>
          <div className="mt-4 min-h-0 flex-1 overflow-hidden rounded-[1.1rem] border border-black/80 bg-[#0f0f0e] shadow-[inset_0_2px_8px_rgba(0,0,0,0.8)]">
            <EcranTablette onAller={onAller} />
          </div>
        </div>
        <div className="relative flex h-11 shrink-0 items-center justify-between px-3">
          <span className="font-mono text-[10px] tracking-widest text-white/55 uppercase sm:text-xs">
            T ou Échap
          </span>
          <span
            aria-hidden="true"
            className="absolute left-1/2 top-1/2 size-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/15 bg-[#242320] shadow-[inset_0_1px_3px_rgba(255,255,255,0.12),0_1px_2px_rgba(0,0,0,0.6)]"
          >
            <span className="absolute inset-1 rounded-full border border-black/50" />
          </span>
          <button
            type="button"
            onClick={onFermer}
            className="relative z-10 rounded-full border border-white/15 bg-white/5 px-3 py-1 font-mono text-[10px] tracking-wider text-white/85 uppercase hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white sm:text-xs"
          >
            Ranger
          </button>
        </div>
      </div>
    </div>
  );
}
