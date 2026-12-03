// Une carte d'invention, façon carte de collection.
// Design propre à chaque invention : champ `carte` de musee.json (image du recto). null = design par défaut.
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { sections } from '../store.js';
import Cadre from './Cadre.jsx';
import Pastilles from './Pastilles.jsx';
import { COULEUR_RARETE, numeroInventaire } from './rarete.js';

export default function Carte({ oeuvre, className }) {
  const section = sections.find((s) => s.id === oeuvre.sectionId);
  const couleur = COULEUR_RARETE[oeuvre.rarete];

  if (oeuvre.carte) {
    return (
      <img
        src={oeuvre.carte}
        alt={`Carte ${LIBELLES_RARETE[oeuvre.rarete].toLowerCase()} : ${oeuvre.titre}`}
        className={cn('aspect-[5/7] w-56 rounded-md object-cover shadow-xl', className)}
      />
    );
  }
  return (
    <article
      className={cn(
        'relative flex aspect-[5/7] w-56 flex-col rounded-md border-[3px] bg-[#f8f6f1] p-2.5 text-[#161514] shadow-xl [container-type:inline-size]',
        oeuvre.rarete === 'legendaire' && 'ring-1 ring-offset-2 ring-offset-[#f8f6f1]',
        className,
      )}
      style={{ borderColor: couleur, '--tw-ring-color': couleur }}
      aria-label={`Carte ${LIBELLES_RARETE[oeuvre.rarete].toLowerCase()} : ${oeuvre.titre}, ${oeuvre.annee}`}
    >
      <header className="mb-2 flex items-center justify-between">
        <span className="etiquette text-[0.6rem]">{section ? `Salle ${section.numero}` : ''}</span>
        <Pastilles rarete={oeuvre.rarete} />
      </header>
      <div className="aspect-[4/3] w-full overflow-hidden rounded-[2px] [container-type:inline-size]">
        <Cadre oeuvre={oeuvre} miniature className="h-full" />
      </div>
      <div className="mt-2.5 flex flex-1 flex-col">
        <p className="m-0 font-serif text-[1.15rem] leading-[1.1] text-balance">{oeuvre.titre}</p>
        <p className="m-0 mt-1 font-mono text-[0.65rem] text-[#615c52]">{oeuvre.annee}</p>
        <div className="mt-auto flex items-end justify-between border-t border-[#161514]/70 pt-1.5">
          <span className="font-mono text-[0.55rem] tracking-wider text-[#615c52]">{numeroInventaire(oeuvre)}</span>
          <span className="etiquette text-[0.55rem]" style={{ color: couleur }}>
            {LIBELLES_RARETE[oeuvre.rarete]}
          </span>
        </div>
      </div>
    </article>
  );
}
