// Une carte d'invention (révélation de la roue, doublons).
// Design propre à chaque invention : champ `carte` de musee.json (image du recto). null = design par défaut ci-dessous.
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { sections } from '../store.js';
import { COULEURS_RARETE } from './rarete.js';
import Cadre from './Cadre.jsx';

export default function Carte({ oeuvre, className }) {
  if (oeuvre.carte) {
    return (
      <img
        src={oeuvre.carte}
        alt={`Carte ${LIBELLES_RARETE[oeuvre.rarete].toLowerCase()} : ${oeuvre.titre}`}
        className={cn('w-56 rounded-xl shadow-lg', className)}
      />
    );
  }
  const section = sections.find((s) => s.id === oeuvre.sectionId);
  return (
    <div
      className={cn(
        'grid w-56 gap-2 rounded-xl border-2 bg-card p-3 shadow-lg',
        COULEURS_RARETE[oeuvre.rarete].classe,
        className,
      )}
    >
      <Cadre oeuvre={oeuvre} className="aspect-[4/3]" />
      <div className="grid gap-1 text-foreground">
        <Badge variant="outline" className={cn('w-fit', COULEURS_RARETE[oeuvre.rarete].classe)}>
          {LIBELLES_RARETE[oeuvre.rarete]}
        </Badge>
        <p className="m-0 font-semibold leading-tight">{oeuvre.titre}</p>
        <p className="m-0 text-xs text-muted-foreground">
          {oeuvre.annee} · section {section?.periode}
        </p>
      </div>
    </div>
  );
}
