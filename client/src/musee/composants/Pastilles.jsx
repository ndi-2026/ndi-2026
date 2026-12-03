// Rareté en pastilles ●●○○ (+ libellé pour les lecteurs d'écran). Toujours posée sur le papier : encre foncée.
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { ENCRE_RARETE, NIVEAU_RARETE } from './rarete.js';

export default function Pastilles({ rarete, avecTexte = false, className }) {
  const n = NIVEAU_RARETE[rarete];
  return (
    <span className={cn('inline-flex items-center gap-1.5', className)}>
      <span className="inline-flex gap-0.5" aria-hidden>
        {[1, 2, 3, 4].map((i) => (
          <span
            key={i}
            className="size-1.5 rounded-full border"
            style={{ borderColor: ENCRE_RARETE[rarete], background: i <= n ? ENCRE_RARETE[rarete] : 'transparent' }}
          />
        ))}
      </span>
      <span className={cn('etiquette', !avecTexte && 'sr-only')} style={{ color: ENCRE_RARETE[rarete] }}>
        {LIBELLES_RARETE[rarete]}
      </span>
    </span>
  );
}
