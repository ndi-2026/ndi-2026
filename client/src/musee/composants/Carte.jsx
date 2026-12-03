// Une carte d'invention façon carte à collectionner, qu'on retourne.
// Recto : numéro, rareté, image, année, titre, auteur. Verso : la description (même longue, elle défile) et l'article.
// Pas de salle sur la carte. Le design dépend seulement de la rareté (cadre, pastilles, reflets : index.css, .carte-face).
// Clic, Entrée ou Espace sur la carte : la retourne. « Réduire les effets » : pas de rotation, simple bascule.
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import Cadre from './Cadre.jsx';
import { COULEUR_RARETE, ENCRE_RARETE, NIVEAU_RARETE, numeroCarte } from './rarete.js';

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

// Le cadre commun aux deux faces : cadre de la rareté (uni, guilloché, losanges, feuille d'or), filet intérieur, papier.
function Face({ rarete, couleur, encre, pied, className, children }) {
  const legendaire = rarete === 'legendaire';
  return (
    <div
      data-rarete={rarete}
      className={cn(
        'carte-face absolute inset-0 flex flex-col overflow-hidden rounded-[18px] p-[10px] pb-0 [-webkit-backface-visibility:hidden] [backface-visibility:hidden]',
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
      <div aria-hidden className="carte-lueur" />
    </div>
  );
}

export default function Carte({ oeuvre, retournee = false, onRetourner, reduire = false, className }) {
  const rarete = oeuvre.rarete;
  const encre = ENCRE_RARETE[rarete]; // texte de rareté sur le papier
  // Cadre : la même encre foncée (le pied de carte, écrit en clair dessus, reste lisible quel que soit le thème) ;
  // la légendaire garde sa feuille d'or, avec un pied écrit en sombre.
  const couleur = rarete === 'legendaire' ? COULEUR_RARETE.legendaire : encre;
  const libelle = LIBELLES_RARETE[oeuvre.rarete];

  // Face affichée : l'autre face est masquée à mi-rotation, quand la carte est de profil (transition symétrique,
  // 300 ms sur 600). On ne compte pas seulement sur backface-visibility, que certains navigateurs ignorent
  // (on voyait alors le recto à l'envers).
  const [faceVerso, setFaceVerso] = useState(retournee);
  useEffect(() => {
    if (reduire) return setFaceVerso(retournee);
    const id = setTimeout(() => setFaceVerso(retournee), 300);
    return () => clearTimeout(id);
  }, [retournee, reduire]);

  // Survol : la carte penche vers la souris et une lueur suit le pointeur (variables CSS lues par index.css).
  const inclinaison = useRef(null);
  function pencher(e) {
    const el = inclinaison.current;
    if (reduire || !el || e.pointerType === 'touch') return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    const y = (e.clientY - r.top) / r.height;
    el.style.setProperty('--ry', `${(x - 0.5) * 18}deg`);
    el.style.setProperty('--rx', `${(0.5 - y) * 14}deg`);
    el.style.setProperty('--mx', `${x * 100}%`);
    el.style.setProperty('--my', `${y * 100}%`);
    el.dataset.survol = '';
  }
  function redresser() {
    const el = inclinaison.current;
    if (!el) return;
    ['--ry', '--rx'].forEach((v) => el.style.setProperty(v, '0deg'));
    delete el.dataset.survol;
  }

  return (
    <div
      className={cn(
        'aspect-[5/7] w-[min(88vw,23rem,calc((100svh-9rem)*5/7))] [perspective:1400px]',
        !reduire && 'carte-anime',
        className,
      )}
    >
      <div
        ref={inclinaison}
        onPointerMove={pencher}
        onPointerLeave={redresser}
        className="carte-inclinaison size-full [transform-style:preserve-3d]"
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
          className="carte-halo relative size-full cursor-pointer rounded-[18px] shadow-[0_30px_80px_rgba(0,0,0,0.6)] outline-none [transform-style:preserve-3d] focus-visible:ring-2 focus-visible:ring-[#ebe7de] focus-visible:ring-offset-4 focus-visible:ring-offset-[#050505]"
          style={{
            transform: !reduire && retournee ? 'rotateY(180deg)' : 'none',
            transition: reduire ? 'none' : 'transform 600ms cubic-bezier(0.65, 0, 0.35, 1)',
          }}
        >
          {/* --- Recto --- */}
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
            className={cn(faceVerso && 'invisible')}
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

          {/* --- Verso --- */}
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
            className={cn(!reduire && '[transform:rotateY(180deg)]', !faceVerso && 'invisible')}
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
                  className="mt-3 self-start font-mono text-xs tracking-[0.14em] text-[#161514] uppercase underline underline-offset-4"
                >
                  Lire l’article ↗
                </a>
              )}
            </div>
          </Face>
        </div>
      </div>
    </div>
  );
}
