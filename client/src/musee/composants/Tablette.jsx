// Tablette portée par le joueur : un écran HTML posé en overlay au-dessus de la scène.
// Applis : Roue, Doublons, Plan, Journal. Ajouter une appli = une entrée dans APPLIS.
// (Pour une tablette DANS la 3D : mettre <EcranTablette /> dans un <Html transform> de drei.)
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { actions, oeuvres, sections, useMusee } from '../store.js';
import Cadre from './Cadre.jsx';
import Pastilles from './Pastilles.jsx';
import Roue, { BoutonVendre } from './Roue.jsx';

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

// Les cartes en double, revendables contre des jetons.
function Doublons() {
  const doublons = useMusee((s) => s.doublons);
  const liste = oeuvres.filter((o) => doublons[o.id] > 0);
  const total = liste.reduce((n, o) => n + doublons[o.id], 0);
  return (
    <div>
      <Titre detail={total ? `${total} carte${total > 1 ? 's' : ''}` : null}>Doublons</Titre>
      {!liste.length ? (
        <Vide>
          Aucun doublon. Quand la roue vous redonne une carte, elle arrive ici et se revend contre des jetons.
        </Vide>
      ) : (
        <ul className="m-0 grid gap-2 p-0">
          {liste.map((o) => (
            <li key={o.id} className="flex list-none items-center gap-3 border border-current/15 p-2">
              <Cadre oeuvre={o} miniature className="size-11 shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="m-0 truncate text-sm">{o.titre}</p>
                <p className="m-0 flex items-center gap-2 font-mono text-[11px] opacity-70">
                  <Pastilles rarete={o.rarete} /> {LIBELLES_RARETE[o.rarete]} · ×{doublons[o.id]}
                </p>
              </div>
              <BoutonVendre id={o.id} court />
            </li>
          ))}
        </ul>
      )}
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

// Ce qu'a dit la mascotte (le plus récent en haut).
function Journal() {
  const journal = useMusee((s) => s.journal);
  return (
    <div>
      <Titre>Journal</Titre>
      {!journal.length ? (
        <Vide>Unit-46 n'a encore rien dit.</Vide>
      ) : (
        <ol className="m-0 grid gap-3 p-0 font-mono text-xs leading-relaxed" reversed>
          {[...journal].reverse().map((l) => (
            <li key={l.date + l.texte} className="list-none border-l border-current/25 pl-3">
              <span className="block opacity-50">
                {new Date(l.date).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
              </span>
              {l.texte}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

const APPLIS = [
  { id: 'roue', nom: 'Roue', rendu: () => <Roue compact /> },
  { id: 'doublons', nom: 'Doublons', rendu: () => <Doublons /> },
  { id: 'plan', nom: 'Plan', rendu: ({ onAller }) => <Plan onAller={onAller} /> },
  { id: 'journal', nom: 'Journal', rendu: () => <Journal /> },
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
  const nbDoublons = useMusee((s) => Object.values(s.doublons).reduce((a, b) => a + b, 0));
  const courante = APPLIS.find((a) => a.id === appli);
  return (
    <div className="theme-nuit flex h-full flex-col">
      <div className="flex shrink-0 items-center justify-between px-4 pt-2 pb-1 font-mono text-[10px] tracking-widest uppercase opacity-60">
        <span>Unit-46 OS</span>
        <Heure />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4">{courante.rendu({ onAller })}</div>
      <nav aria-label="Applis de la tablette" className="grid shrink-0 grid-cols-4 border-t border-current/15">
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
            {a.id === 'doublons' && nbDoublons > 0 && (
              <span className="ml-1 rounded-sm bg-[var(--signal)] px-1 text-[9px] text-white">{nbDoublons}</span>
            )}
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
    const echap = (e) => e.key === 'Escape' && onFermer();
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
