// Tablette portée par le joueur : un écran HTML posé en overlay au-dessus de la scène.
// Elle héberge des « applis » ; pour l'instant la roue. Ajouter une appli = une entrée dans APPLIS.
// (Pour une tablette DANS la 3D : mettre <EcranTablette /> dans un <Html transform> de drei.)
import { useEffect, useRef, useState } from 'react';
import { DicesIcon, MapIcon, MessageSquareIcon, XIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useMusee } from '../store.js';
import Roue from './Roue.jsx';

const APPLIS = [
  { id: 'roue', nom: 'Roue', icone: DicesIcon, rendu: () => <Roue compact /> },
  { id: 'plan', nom: 'Plan', icone: MapIcon, rendu: () => <BientotDispo nom="Le plan du couloir" /> },
  {
    id: 'messages',
    nom: 'Messages',
    icone: MessageSquareIcon,
    rendu: () => <BientotDispo nom="Les messages de la mascotte" />,
  },
];

function BientotDispo({ nom }) {
  return (
    <p className="m-auto max-w-48 py-16 text-center text-sm text-muted-foreground">
      {nom} arrive bientôt sur la tablette.
    </p>
  );
}

export function EcranTablette() {
  const [appli, setAppli] = useState('roue');
  const courante = APPLIS.find((a) => a.id === appli);
  return (
    <div className="flex h-full flex-col">
      <div className="flex-1 overflow-y-auto p-4">{courante.rendu()}</div>
      <nav aria-label="Applis de la tablette" className="flex justify-around border-t bg-muted/50 px-1 pt-1 pb-3">
        {APPLIS.map((a) => (
          <button
            key={a.id}
            type="button"
            onClick={() => setAppli(a.id)}
            aria-current={a.id === appli ? 'page' : undefined}
            className={cn(
              'flex flex-col items-center gap-0.5 rounded-md px-3 py-1 text-xs focus-visible:outline-2 focus-visible:outline-ring',
              a.id === appli ? 'text-primary' : 'text-muted-foreground hover:text-foreground',
            )}
          >
            <a.icone className="size-4" aria-hidden />
            {a.nom}
          </button>
        ))}
      </nav>
    </div>
  );
}

export default function Tablette({ ouverte, onFermer }) {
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
        'fixed right-4 bottom-4 z-50 flex h-[min(640px,calc(100svh-6rem))] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden rounded-[2rem] border-[10px] border-zinc-900 bg-background shadow-2xl',
        !reduire && 'animate-in slide-in-from-bottom-8 fade-in duration-300',
      )}
    >
      <div className="flex items-center justify-between bg-zinc-900 px-3 pb-2 text-xs text-zinc-400">
        <span>Tablette · musée 2046</span>
        <Button
          size="icon"
          variant="ghost"
          className="size-6 text-zinc-300 hover:bg-zinc-800"
          onClick={onFermer}
          aria-label="Ranger la tablette"
        >
          <XIcon />
        </Button>
      </div>
      <EcranTablette />
    </div>
  );
}
