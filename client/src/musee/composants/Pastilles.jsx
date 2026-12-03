// Rareté en pastilles ●●○○ (+ libellé pour les lecteurs d'écran).
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { COULEUR_RARETE, NIVEAU_RARETE } from './rarete.js';

export default function Pastilles({ rarete, avecTexte = false, className }) {
  const n = NIVEAU_RARETE[rarete];
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full border"
            style={{ borderColor: COULEUR_RARETE[rarete], background: i <= n ? COULEUR_RARETE[rarete] : 'transparent' }}
          />
        ))}
      </span>
      <span className={cn('etiquette', !avecTexte && 'sr-only')} style={{ color: COULEUR_RARETE[rarete] }}>
        {LIBELLES_RARETE[rarete]}
      </span>
    </span>
  );
}
