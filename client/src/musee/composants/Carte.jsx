// Une carte d'invention façon carte à collectionner, qu'on retourne.
// Recto : numéro, rareté, image, année, titre, auteur. Verso : la description (même longue, elle défile) et l'article.
// Pas de salle sur la carte. Le design dépend seulement de la rareté (cadre, pastilles, bandeau).
// Clic, Entrée ou Espace sur la carte : la retourne. « Réduire les effets » : pas de rotation, simple bascule.
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import Cadre from './Cadre.jsx';
import { COULEUR_RARETE, NIVEAU_RARETE, numeroCarte } from './rarete.js';

function Pips({ rarete }) {
  const n = NIVEAU_RARETE[rarete];
  return (
    <span aria-hidden className="flex gap-[3px]">
      {[1, 2, 3, 4].map((i) => (
        <span
          key={i}
          className="size-[7px] rotate-45 border"
          style={{ borderColor: 'currentColor', background: i <= n ? 'currentColor' : 'transparent' }}
        />
      ))}
    </span>
  );
}

// Le cadre commun aux deux faces : liseré de la couleur de la rareté, filet intérieur, papier.
function Face({ couleur, legendaire, pied, className, children }) {
  return (
    <div
      className={cn(
        'absolute inset-0 flex flex-col rounded-[18px] p-[10px] pb-0 shadow-[0_30px_80px_rgba(0,0,0,0.6)] [backface-visibility:hidden]',
        className,
      )}
      style={{ background: couleur }}
    >
      <div
        className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] bg-[#f4f0e6] pb-4 text-[#161514]"
        style={{
          boxShadow: legendaire
            ? `inset 0 0 0 5px #f4f0e6, inset 0 0 0 6px ${couleur}, inset 0 0 0 8px #f4f0e6, inset 0 0 0 9px ${couleur}`
            : `inset 0 0 0 5px #f4f0e6, inset 0 0 0 6px ${couleur}`,
        }}
      >
        {children}
      </div>
      <div className="flex h-9 shrink-0 items-center justify-between px-2 font-mono text-[10px] tracking-[0.18em] text-[#f4f0e6] uppercase">
        {pied}
      </div>
    </div>
  );
}

export default function Carte({ oeuvre, retournee = false, onRetourner, reduire = false, className }) {
  const couleur = COULEUR_RARETE[oeuvre.rarete];
  const legendaire = oeuvre.rarete === 'legendaire';
  const libelle = LIBELLES_RARETE[oeuvre.rarete];

  return (
    <div className={cn('aspect-[5/7] w-[min(88vw,23rem,calc((100svh-9rem)*5/7))] [perspective:1400px]', className)}>
      <div
        role="button"
        tabIndex={0}
        aria-pressed={retournee}
        aria-label={
          retournee
            ? `Verso de la carte ${oeuvre.titre} : retourner`
            : `Carte ${oeuvre.titre} : retourner pour lire la description`
        }
        onClick={onRetourner}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onRetourner?.();
          }
        }}
        className="relative size-full cursor-pointer rounded-[18px] outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-[#ebe7de] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505]"
        style={{
          transform: !reduire && retournee ? 'rotateY(180deg)' : 'none',
          transition: reduire ? 'none' : 'transform 600ms cubic-bezier(0.3, 0.7, 0.2, 1)',
        }}
      >
        {/* --- Recto --- */}
        <Face
          couleur={couleur}
          legendaire={legendaire}
          pied={
            <>
              <span>Musée 2006–2046</span>
              <span aria-hidden>Retourner ↻</span>
            </>
          }
          className={cn(reduire && retournee && 'invisible')}
        >
          <header className="flex items-center justify-between px-4 pt-4 pb-2.5 font-mono text-[11px] tracking-[0.16em] uppercase">
            <span>{numeroCarte(oeuvre)}</span>
            <span className="flex items-center gap-2" style={{ color: couleur }}>
              {libelle}
              <Pips rarete={oeuvre.rarete} />
            </span>
          </header>
          <div className="mx-4 aspect-[4/3.4] shrink-0 overflow-hidden rounded-[4px] border border-[#161514]/80">
            <Cadre oeuvre={oeuvre} miniature className="h-full" />
          </div>
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-3.5">
            <p className="m-0 font-mono text-[13px] tracking-[0.2em]" style={{ color: couleur }}>
              {oeuvre.annee}
            </p>
            <h2 className="titre-serif m-0 mt-1 text-[1.7rem] leading-[1.02] text-balance">{oeuvre.titre}</h2>
            {oeuvre.inventeur && (
              <p className="m-0 mt-2 line-clamp-2 text-[13px] leading-snug text-[#4a463f]">par {oeuvre.inventeur}</p>
            )}
          </div>
        </Face>

        {/* --- Verso --- */}
        <Face
          couleur={couleur}
          legendaire={legendaire}
          pied={
            <>
              <span className="flex items-center gap-2">
                {libelle} <Pips rarete={oeuvre.rarete} />
              </span>
              <span aria-hidden>↻</span>
            </>
          }
          className={cn(!reduire && '[transform:rotateY(180deg)]', reduire && !retournee && 'invisible')}
        >
          <header
            className="flex items-center justify-between border-b px-4 pt-4 pb-2.5 font-mono text-[11px] tracking-[0.16em] uppercase"
            style={{ borderColor: couleur }}
          >
            <span>{numeroCarte(oeuvre)}</span>
            <span>{oeuvre.annee}</span>
          </header>
          <div className="flex min-h-0 flex-1 flex-col px-4 pt-3">
            <p className="titre-serif m-0 text-xl leading-tight">{oeuvre.titre}</p>
            <div className="mt-3 min-h-0 flex-1 overflow-y-auto pr-1 font-serif text-[1.05rem] leading-relaxed">
              <p className="m-0">{oeuvre.description}</p>
            </div>
            {oeuvre.article && (
              <a
                href={oeuvre.article}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                onKeyDown={(e) => e.stopPropagation()}
                className="mt-3 self-start font-mono text-[11px] tracking-[0.16em] text-[#161514] uppercase underline underline-offset-4"
              >
                Lire l’article ↗
              </a>
            )}
          </div>
        </Face>
      </div>
    </div>
  );
}
