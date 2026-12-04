// Une carte d'invention façon carte à collectionner, qu'on retourne.
// Recto : numéro, rareté, image, année, titre, auteur. Verso : la description (même longue, elle défile) et l'article.
// Pas de salle sur la carte. Le design dépend seulement de la rareté (cadre, pastilles, reflet : index.css, .carte-face).
// Clic, Entrée ou Espace sur la carte : la retourne. Pas de 3D : la carte se replie sur la largeur, on change de face,
// elle se déplie (une seule face existe à la fois : rien ne peut apparaître à l'envers ou transparent, et c'est léger).
// « Réduire les effets » : bascule immédiate.
import { useEffect, useState } from 'react';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import Cadre from './Cadre.jsx';
import { COULEUR_RARETE, ENCRE_RARETE, NIVEAU_RARETE, numeroCarte, sourceArticle } from './rarete.js';

function Pips({ rarete }) {
  const n = NIVEAU_RARETE[rarete];
  return (
    <span aria-hidden className="flex gap-[3px]">
      {(n > 4 ? [1, 2, 3, 4, 5] : [1, 2, 3, 4]).map((i) => (
        <span
          key={i}
          className="size-[7px] rotate-45 border"
          style={{ borderColor: 'currentColor', background: i <= n ? 'currentColor' : 'transparent' }}
        />
      ))}
    </span>
  );
}

// Le cadre commun aux deux faces : cadre de la rareté (uni, guilloché, losanges, feuille d'or), filet intérieur, papier.
function Face({ rarete, couleur, encre, pied, className, children }) {
  const legendaire = rarete === 'legendaire';
  return (
    <div
      data-rarete={rarete}
      className={cn(
        'carte-face absolute inset-0 flex flex-col overflow-hidden rounded-[18px] p-[10px] pb-0',
        className,
      )}
      style={{ backgroundColor: couleur }}
    >
      <div
        className="relative flex min-h-0 flex-1 flex-col overflow-hidden rounded-[10px] pb-4 text-[#161514]"
        style={{
          background: legendaire ? '#f7f0dc' : '#f4f0e6',
          boxShadow:
            rarete === 'commune'
              ? `inset 0 0 0 5px #f4f0e6, inset 0 0 0 6px ${couleur}`
              : `inset 0 0 0 5px transparent, inset 0 0 0 6px ${encre}, inset 0 0 0 8px transparent, inset 0 0 0 9px ${encre}`,
        }}
      >
        {children}
      </div>
      <div
        className="flex h-9 shrink-0 items-center justify-between px-2 font-mono text-[11px] tracking-[0.14em] uppercase"
        style={{ color: legendaire ? '#2b1d03' : '#f4f0e6' }}
      >
        {pied}
      </div>
      <div aria-hidden data-rarete={rarete} className="carte-reflet" />
    </div>
  );
}

const DEMI_TOUR_MS = 170;

export default function Carte({ oeuvre, retournee = false, onRetourner, reduire = false, className }) {
  const rarete = oeuvre.rarete;
  const encre = ENCRE_RARETE[rarete]; // texte de rareté sur le papier
  // Cadre : la même encre foncée (le pied de carte, écrit en clair dessus, reste lisible quel que soit le thème) ;
  // la légendaire garde sa feuille d'or, avec un pied écrit en sombre.
  const couleur = rarete === 'legendaire' ? COULEUR_RARETE.legendaire : encre;
  const libelle = LIBELLES_RARETE[oeuvre.rarete];

  // Face affichée et repli en cours. Au clic : repli (scaleX → 0), changement de face, dépli.
  const [verso, setVerso] = useState(retournee);
  const [plie, setPlie] = useState(false);
  useEffect(() => {
    if (retournee === verso || reduire) {
      setVerso(retournee);
      setPlie(false);
      return;
    }
    setPlie(true);
    const id = setTimeout(() => {
      setVerso(retournee);
      setPlie(false);
    }, DEMI_TOUR_MS);
    return () => clearTimeout(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [retournee, reduire]);

  return (
    <div
      className={cn(
        'carte-survol aspect-[5/7] w-[min(88vw,23rem,calc((100svh-9rem)*5/7))]',
        !reduire && 'carte-anime',
        className,
      )}
    >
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
        data-rarete={rarete}
        className="carte-halo relative size-full cursor-pointer rounded-[18px] outline-none focus-visible:ring-2 focus-visible:ring-[#ebe7de] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505]"
        style={{
          transform: plie ? 'scaleX(0.02)' : 'none',
          transition: reduire
            ? 'none'
            : `transform ${DEMI_TOUR_MS}ms ${plie ? 'cubic-bezier(0.5, 0, 0.9, 0.6)' : 'cubic-bezier(0.1, 0.4, 0.5, 1)'}`,
        }}
      >
        {/* --- Recto --- */}
        {!verso && (
          <Face
            rarete={rarete}
            couleur={couleur}
            encre={encre}
            pied={
              <>
                <span>Musée 2006–2046</span>
                <span aria-hidden>Retourner ↻</span>
              </>
            }
          >
            <header className="flex items-center justify-between px-4 pt-4 pb-2.5 font-mono text-xs tracking-[0.14em] uppercase">
              <span>{numeroCarte(oeuvre)}</span>
              <span className="flex items-center gap-2" style={{ color: encre }}>
                {libelle}
                <Pips rarete={rarete} />
              </span>
            </header>
            <div className="mx-4 aspect-[4/3.4] shrink-0 overflow-hidden rounded-[4px] border border-[#161514]/80">
              <Cadre oeuvre={oeuvre} miniature className="h-full" />
            </div>
            <div className="flex min-h-0 flex-1 flex-col px-4 pt-3.5">
              <p className="m-0 font-mono text-[13px] tracking-[0.2em]" style={{ color: encre }}>
                {oeuvre.annee}
              </p>
              <h2 className="titre-serif m-0 mt-1 text-[1.7rem] leading-[1.02] text-balance">{oeuvre.titre}</h2>
              {oeuvre.inventeur && (
                <p className="m-0 mt-2 line-clamp-2 text-[13px] leading-snug text-[#4a463f]">par {oeuvre.inventeur}</p>
              )}
            </div>
          </Face>
        )}

        {/* --- Verso --- */}
        {verso && (
          <Face
            rarete={rarete}
            couleur={couleur}
            encre={encre}
            pied={
              <>
                <span className="flex items-center gap-2">
                  {libelle} <Pips rarete={rarete} />
                </span>
                <span aria-hidden>↻</span>
              </>
            }
          >
            <header
              className="flex items-center justify-between border-b px-4 pt-4 pb-2.5 font-mono text-xs tracking-[0.14em] uppercase"
              style={{ borderColor: encre }}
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
                  className="mt-3 mb-1 flex items-center justify-between gap-2 border-2 px-3 py-2 font-mono text-xs tracking-[0.14em] text-[#161514] uppercase no-underline hover:bg-[#161514]/5"
                  style={{ borderColor: encre }}
                >
                  <span>
                    Lire l’article <span className="normal-case opacity-70">· {sourceArticle(oeuvre.article)}</span>
                  </span>
                  <span aria-hidden>↗</span>
                </a>
              )}
            </div>
          </Face>
        )}
      </div>
    </div>
  );
}
