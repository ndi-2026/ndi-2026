// Compteur de jetons + temps avant le prochain. Recharge toutes les secondes tant qu'il est affiché.
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { secondesAvantJeton } from '../regles.js';
import { actions, reglesRoue, useMusee } from '../store.js';

// Un jeton dessiné (pas d'emoji ni d'icône générique).
export function IconeJeton({ className }) {
  return (
    <svg viewBox="0 0 16 16" className={cn('size-4', className)} aria-hidden>
      <circle cx="8" cy="8" r="7" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="1" strokeDasharray="1.5 1.5" />
      <text x="8" y="10.2" textAnchor="middle" fontSize="5.5" fontFamily="IBM Plex Mono, monospace" fill="currentColor">
        46
      </text>
    </svg>
  );
}

export default function Jetons({ className }) {
  const jetons = useMusee((s) => s.jetons);
  const depuis = useMusee((s) => s.depuis);
  const jury = useMusee((s) => s.jury);
  const reduire = useMusee((s) => s.reduireEffets);
  const [maintenant, setMaintenant] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => {
      actions.recharger();
      setMaintenant(Date.now());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const attente = secondesAvantJeton({ jetons, depuis }, reglesRoue, maintenant);

  return (
    <div className={cn('flex items-center gap-2 font-mono text-xs whitespace-nowrap tabular-nums', className)}>
      <IconeJeton />
      {jury ? (
        <span>
          ∞ <span className="opacity-60">jury</span>
          <span className="sr-only"> : jetons illimités</span>
        </span>
      ) : (
        <>
          <span>
            {/* Le compteur saute à chaque jeton dépensé ou regagné. */}
            <span key={jetons} className={cn('inline-block text-sm font-medium', !reduire && 'anim-bosse')}>
              {jetons}
            </span>
            <span className="opacity-70">/{reglesRoue.jetonsMax}</span>
            <span className="sr-only"> jetons</span>
          </span>
          {attente !== null && (
            <span className="opacity-75" aria-label={`prochain jeton dans ${attente} secondes`}>
              +1 {Math.floor(attente / 60)}:{String(attente % 60).padStart(2, '0')}
            </span>
          )}
        </>
      )}
    </div>
  );
}
