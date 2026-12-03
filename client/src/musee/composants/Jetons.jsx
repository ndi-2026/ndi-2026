// Compteur de jetons + temps avant le prochain. Recharge toutes les secondes tant qu'il est affiché.
import { useEffect, useState } from 'react';
import { CoinsIcon, InfinityIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import { secondesAvantJeton } from '../regles.js';
import { actions, reglesRoue, useMusee } from '../store.js';

export default function Jetons({ className }) {
  const jetons = useMusee((s) => s.jetons);
  const depuis = useMusee((s) => s.depuis);
  const jury = useMusee((s) => s.jury);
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
    <div className={cn('flex items-center gap-2 text-sm', className)}>
      <CoinsIcon className="size-4 text-amber-500" aria-hidden />
      {jury ? (
        <span className="inline-flex items-center gap-1 font-semibold">
          <InfinityIcon className="size-4" aria-hidden />
          <span className="sr-only">Jetons illimités</span>
          <span className="text-xs font-normal text-muted-foreground">mode jury</span>
        </span>
      ) : (
        <>
          <span className="font-semibold tabular-nums">
            {jetons}
            <span className="text-muted-foreground">/{reglesRoue.jetonsMax}</span>
            <span className="sr-only"> jetons</span>
          </span>
          {attente !== null && (
            <span className="text-xs text-muted-foreground tabular-nums">
              +1 dans {Math.floor(attente / 60)}:{String(attente % 60).padStart(2, '0')}
            </span>
          )}
        </>
      )}
    </div>
  );
}
