// Réglages du son : interrupteur (raccourci M) et volumes musique / effets (de 0 à 100 %, enregistrés).
//   <ReglagesSon />                      menu « Son » du jeu
//   <CurseurVolume canal="musique" />    seul, dans les Options de l'écran titre
import { useId } from 'react';
import { cn } from '@/lib/utils';
import { actions, useMusee } from '../store.js';
import { jouer } from './effets.js';

export function CurseurVolume({ canal, className }) {
  const id = useId();
  const valeur = useMusee((s) => (canal === 'musique' ? s.volumeMusique : s.volumeEffets));
  const actif = useMusee((s) => s.sonActif);
  const pourcent = Math.round(valeur * 100);
  // Lâcher le curseur des effets fait entendre le nouveau volume.
  const apercu = () => canal === 'effets' && jouer('clic');
  return (
    <div className={cn('grid gap-1.5', !actif && 'opacity-60', className)}>
      <label htmlFor={id} className="flex items-baseline justify-between gap-4">
        <span>{canal === 'musique' ? 'Musique' : 'Effets sonores'}</span>
        <span className="tabular-nums opacity-80">{pourcent} %</span>
      </label>
      <input
        id={id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={pourcent}
        disabled={!actif}
        onChange={(e) => actions.reglerVolume(canal, Number(e.target.value) / 100)}
        onPointerUp={apercu}
        onKeyUp={apercu}
        className="h-5 w-full cursor-pointer accent-current disabled:cursor-not-allowed"
      />
    </div>
  );
}

export default function ReglagesSon({ className }) {
  const id = useId();
  const actif = useMusee((s) => s.sonActif);
  return (
    <div className={cn('grid gap-4 font-mono text-xs tracking-[0.08em]', className)}>
      <div className="flex items-center justify-between gap-4">
        <label htmlFor={id} className="uppercase">
          Son <kbd className="ml-1 border border-current/30 px-1 text-[11px]">M</kbd>
        </label>
        <button
          id={id}
          type="button"
          role="switch"
          aria-checked={actif}
          onClick={actions.basculerSon}
          className="border border-current/40 px-2.5 py-1 uppercase hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current"
        >
          {actif ? 'Activé' : 'Coupé'}
        </button>
      </div>
      <CurseurVolume canal="musique" />
      <CurseurVolume canal="effets" />
    </div>
  );
}
