import { useState } from 'react';
import { cn } from '@/lib/utils';
import Blackjack from './Blackjack.jsx';
import MachineASous from './MachineASous.jsx';
import Roue from './Roue.jsx';

const JEUX = [
  { id: 'roue', nom: 'Roue' },
  { id: 'jackpot', nom: 'Jackpot' },
  { id: 'blackjack', nom: 'Blackjack' },
];

export default function Jeux({ compact = false, croupier = false, className }) {
  const [jeu, setJeu] = useState('roue');
  const actif = JEUX.find((item) => item.id === jeu);

  return (
    <section aria-label="Jeux de casino" className={cn('flex min-h-0 w-full flex-1 flex-col gap-2', className)}>
      <nav role="tablist" aria-label="Choisir un jeu" className="grid shrink-0 grid-cols-3 border-b border-current/20">
        {JEUX.map((item) => (
          <button
            key={item.id}
            id={`jeu-${item.id}`}
            type="button"
            role="tab"
            aria-selected={jeu === item.id}
            aria-controls="panneau-jeu-actif"
            onClick={() => setJeu(item.id)}
            className={cn(
              'border-b-2 px-2 py-2 font-mono text-[10px] uppercase tracking-wider transition-colors sm:text-xs',
              jeu === item.id ? 'border-current opacity-100' : 'border-transparent opacity-60 hover:opacity-100',
            )}
          >
            {item.nom}
          </button>
        ))}
      </nav>
      <div id="panneau-jeu-actif" role="tabpanel" aria-labelledby={`jeu-${actif.id}`} className="flex min-h-0 flex-1">
        {jeu === 'roue' ? (
          <Roue compact={compact} croupier={croupier} className="w-full" />
        ) : jeu === 'jackpot' ? (
          <MachineASous />
        ) : (
          <Blackjack />
        )}
      </div>
    </section>
  );
}
