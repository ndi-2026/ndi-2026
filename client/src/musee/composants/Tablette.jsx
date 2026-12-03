// Tablette portée par le joueur : un écran HTML posé en overlay au-dessus de la scène.
// Applis : Roue, Plan, Chat (avec Unit-46). Ajouter une appli = une entrée dans APPLIS.
// (Pour une tablette DANS la 3D : mettre <EcranTablette /> dans un <Html transform> de drei.)
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { oeuvres, sections, useMusee } from '../store.js';
import Chat from '../mascotte/Chat.jsx';
import Roue from './Roue.jsx';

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
      <Titre detail={`${cartes.length}/${oeuvres.length} cartes`}>Plan</Titre>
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
                  !ouverte && 'opacity-40',
                )}
                aria-current={i === sectionIndex ? 'location' : undefined}
              >
                <span className="font-mono text-xs opacity-60">{s.numero}</span>
                <span className="min-w-0">
                  <span className="block truncate text-sm">{ouverte ? s.nom : 'Salle non visitée'}</span>
                  <span className="block font-mono text-[11px] opacity-60">{s.periode}</span>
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
  { id: 'roue', nom: 'Roue', rendu: () => <Roue compact /> },
  { id: 'plan', nom: 'Plan', rendu: ({ onAller }) => <Plan onAller={onAller} /> },
  { id: 'chat', nom: 'Chat', rendu: () => <Chat className="flex-1 border-0 bg-transparent shadow-none" /> },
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
  const [appli, setAppli] = useState('roue');
  const courante = APPLIS.find((a) => a.id === appli);
  return (
    <div className="theme-nuit flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between px-4 pt-2 pb-1 font-mono text-[10px] tracking-widest uppercase opacity-60">
        <span>Unit-46 OS</span>
        <Heure />
      </div>
      <div className={cn('min-h-0 flex-1', appli === 'chat' ? 'flex flex-col' : 'overflow-y-auto px-5 py-4')}>
        {courante.rendu({ onAller })}
      </div>
      <nav aria-label="Applis de la tablette" className="grid shrink-0 grid-cols-3 border-t border-current/15">
        {APPLIS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAppli(a.id)}
            aria-current={a.id === appli ? 'page' : undefined}
            className={cn(
              'relative py-3 font-mono text-[11px] tracking-wider uppercase transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current',
              a.id === appli ? 'opacity-100' : 'opacity-50 hover:opacity-80',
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

export default function Tablette({ ouverte, onFermer, onAller }) {
  const reduire = useMusee((s) => s.reduireEffets);
  const boite = useRef(null);

  useEffect(() => {
    if (!ouverte) return;
    const precedent = document.activeElement;
    boite.current?.querySelector('button:not([disabled])')?.focus();
    const echap = (e) => e.key === 'Escape' && !e.defaultPrevented && onFermer();
    window.addEventListener('keydown', echap);
    return () => {
      window.removeEventListener('keydown', echap);
      precedent?.focus?.();
    };
  }, [ouverte, onFermer]);

  if (!ouverte) return null;
  return (
    <div
      ref={boite}
      role="dialog"
      aria-modal="false"
      aria-label="Tablette"
      className={cn(
        'fixed right-5 bottom-5 z-50 flex h-[min(700px,calc(100svh-5.5rem))] w-[min(400px,calc(100vw-2.5rem))] flex-col rounded-[22px] bg-[#232220] p-2.5 shadow-[0_30px_80px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/10',
        !reduire && 'animate-in slide-in-from-bottom-10 fade-in duration-300',
      )}
    >
      <div className="relative flex-1 overflow-hidden rounded-[14px] ring-1 ring-black">
        <EcranTablette onAller={onAller} />
      </div>
      <div className="flex shrink-0 items-center justify-between px-2 pt-2">
        <span className="font-mono text-[10px] tracking-widest text-white/40 uppercase">Échap pour ranger</span>
        <button
          type="button"
          onClick={onFermer}
          className="rounded-full px-3 py-1 font-mono text-[11px] tracking-wider text-white/70 uppercase hover:bg-white/10 hover:text-white focus-visible:outline-2 focus-visible:outline-white"
        >
          Ranger
        </button>
      </div>
    </div>
  );
}
