// Salle de jeu : la roue, la machine à sous et le blackjack, en onglets. Mêmes jetons et mêmes cartes partout.
// Unit-46 tient chaque table (prop croupier) : il accueille le joueur quand il change de table et parle au lancer,
// jamais au résultat. Ses messages arrivent dans le chat (Chat.jsx), au fil des mots.
//
//   <Jeux compact croupier />   écran titre (chat du croupier à côté)
//   <Jeux compact />            tablette du musée
//
// Les trois jeux restent montés (l'onglet inactif est seulement caché) : changer d'onglet en pleine main de
// blackjack ou pendant que les rouleaux tournent ne perd ni la mise ni la carte gagnée.
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { useMusee } from '../store.js';
import { annonceCroupier, definirJeu } from '../mascotte/mascotteApi.js';
import Blackjack from './Blackjack.jsx';
import MachineASous from './MachineASous.jsx';
import Roue from './Roue.jsx';

const JEUX = [
  { id: 'roue', nom: 'Roue' },
  { id: 'machine', nom: 'Machine à sous' },
  { id: 'blackjack', nom: 'Blackjack' },
];

export default function Jeux({ compact = false, croupier = false, className }) {
  const [jeu, setJeu] = useState('roue');
  const reduire = useMusee((s) => s.reduireEffets);
  const index = JEUX.findIndex((item) => item.id === jeu);

  // Le croupier sait à quelle table il se trouve (contexte du LLM, répliques écrites) ; il revient à la roue en sortant.
  useEffect(() => {
    definirJeu(jeu);
  }, [jeu]);
  useEffect(() => () => definirJeu('roue'), []);

  function choisir(id) {
    if (id === jeu) return;
    setJeu(id);
    annonceCroupier('arrivee', id);
  }

  return (
    <section aria-label="Jeux de casino" className={cn('flex min-h-0 w-full flex-1 flex-col gap-3', className)}>
      <nav
        role="tablist"
        aria-label="Choisir un jeu"
        className="relative grid shrink-0 grid-cols-3 border-b border-current/20"
      >
        {/* Le trait de l'onglet actif glisse d'un jeu à l'autre. */}
        <span
          aria-hidden
          className={cn(
            'absolute bottom-[-1px] left-0 h-0.5 w-1/3 bg-current',
            !reduire && 'transition-transform duration-300 ease-[cubic-bezier(.2,.8,.2,1)]',
          )}
          style={{ transform: `translateX(${index * 100}%)` }}
        />
        {JEUX.map((item) => (
          <button
            key={item.id}
            id={`onglet-${item.id}`}
            type="button"
            role="tab"
            data-son="menu"
            aria-selected={jeu === item.id}
            aria-controls={`panneau-${item.id}`}
            onClick={() => choisir(item.id)}
            className={cn(
              'px-2 py-2 font-mono text-xs tracking-wider uppercase transition-opacity focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-current',
              jeu !== item.id && 'opacity-60 hover:opacity-100',
            )}
          >
            {item.nom}
          </button>
        ))}
      </nav>
      {JEUX.map((item) => (
        <div
          key={item.id}
          id={`panneau-${item.id}`}
          role="tabpanel"
          aria-labelledby={`onglet-${item.id}`}
          hidden={jeu !== item.id}
          className={cn('min-h-0 flex-1 flex-col [&:not([hidden])]:flex', !reduire && 'anim-fondu')}
        >
          {item.id === 'roue' && <Roue compact={compact} croupier={croupier} className="w-full" />}
          {item.id === 'machine' && <MachineASous croupier={croupier} />}
          {item.id === 'blackjack' && <Blackjack croupier={croupier} />}
        </div>
      ))}
    </section>
  );
}
