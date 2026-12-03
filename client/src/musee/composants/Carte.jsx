// Une carte d'invention, en grand et lisible : année, titre, image, auteur, description, numéro, rareté, article.
// Pas de salle sur la carte. Le design dépend seulement de la rareté (couleur du cadre, bandeau, pastilles).
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import Cadre from './Cadre.jsx';
import { COULEUR_RARETE, NIVEAU_RARETE, numeroCarte } from './rarete.js';

export default function Carte({ oeuvre, titreId, className }) {
  const couleur = COULEUR_RARETE[oeuvre.rarete];
  const legendaire = oeuvre.rarete === 'legendaire';
  return (
    <article
      className={cn(
        'grid w-full overflow-hidden rounded-xl border-[6px] bg-[#f8f6f1] text-[#161514] shadow-2xl md:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]',
        legendaire && 'outline-2 outline-offset-4',
        className,
      )}
      style={{ borderColor: couleur, outlineColor: couleur }}
      aria-labelledby={titreId}
    >
      <div className="aspect-[4/3] bg-[#1b1a18] md:aspect-auto md:min-h-[26rem]">
        <Cadre oeuvre={oeuvre} className="h-full" />
      </div>

      <div className="flex min-w-0 flex-col gap-4 p-6 sm:p-8">
        <header className="flex items-center justify-between gap-3">
          <span className="font-mono text-sm tracking-wider">{numeroCarte(oeuvre)}</span>
          <span
            className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-xs font-medium tracking-[0.14em] text-white uppercase"
            style={{ background: couleur }}
          >
            {LIBELLES_RARETE[oeuvre.rarete]}
            <span aria-hidden className="tracking-normal">
              {'●'.repeat(NIVEAU_RARETE[oeuvre.rarete])}
              {'○'.repeat(4 - NIVEAU_RARETE[oeuvre.rarete])}
            </span>
          </span>
        </header>

        <div className="border-t-2 pt-4" style={{ borderColor: couleur }}>
          <p className="m-0 font-mono text-2xl tabular-nums">{oeuvre.annee}</p>
          <h2 id={titreId} className="titre-serif m-0 mt-1 text-[clamp(1.9rem,4vw,2.8rem)] leading-[1.02] text-balance">
            {oeuvre.titre}
          </h2>
          {oeuvre.inventeur && (
            <p className="m-0 mt-2 font-mono text-sm text-[#3b3833]">
              Par <span className="text-[#161514]">{oeuvre.inventeur}</span>
            </p>
          )}
        </div>

        <p className="m-0 font-serif text-[1.15rem] leading-relaxed">{oeuvre.description}</p>

        {oeuvre.article && (
          <a
            href={oeuvre.article}
            target="_blank"
            rel="noreferrer"
            className="mt-auto self-start font-mono text-xs tracking-wider text-[#161514] uppercase underline underline-offset-4"
          >
            Lire l’article ↗
          </a>
        )}
      </div>
    </article>
  );
}
