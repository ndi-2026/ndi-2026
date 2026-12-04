// Nova, la mascotte en pixel art (dessin dans novaDessin.js).
// `alerte` (0 → 1) : au-delà de 0,5 (vers 2046), Nova passe en mode énervé.
// `enervee` (facultatif) : true ou false pour forcer l'humeur, quelle que soit l'alerte.
// `croupier` : haut-de-forme, gilet et cartes, pour la roue.
// `parle` : la bouche bouge. `anime` : false = image fixe.
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { HAUTEUR, LARGEUR, rendreNova } from './novaDessin.js';

export default function Robot({ enervee, alerte = 0, parle = false, anime = true, croupier = false, className }) {
  const ref = useRef(null);
  const fachee = enervee ?? alerte > 0.5;

  useEffect(() => {
    const g = ref.current.getContext('2d');
    const options = { enervee: fachee, croupier, parle, anime };
    if (!anime) {
      rendreNova(g, 0, options);
      return;
    }
    // Pixel art : 20 images par seconde suffisent, et rien quand le robot est caché (display: none).
    let id;
    let derniere = -Infinity;
    const boucle = (t) => {
      id = requestAnimationFrame(boucle);
      if (t - derniere < 50 || !ref.current?.getClientRects().length) return;
      derniere = t;
      rendreNova(g, t, options);
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, [fachee, croupier, parle, anime]);

  return (
    <canvas
      ref={ref}
      width={LARGEUR}
      height={HAUTEUR}
      className={cn('h-auto w-16', className)}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden
    />
  );
}
