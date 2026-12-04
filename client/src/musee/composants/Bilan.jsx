// Fin de visite : le bilan, présenté comme un reçu. Unit-46 dit au revoir (un peu trop gentiment).
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE, RARETES } from '../regles.js';
import { repliqueGuide } from '../mascotte/mascotteApi.js';
import { useMachineAEcrire } from '../mascotte/Mascotte.jsx';
import Robot from '../mascotte/Robot.jsx';
import { actions, fin, nbCartes, oeuvreFinale, oeuvres, sections, useMusee } from '../store.js';
import Cadre from './Cadre.jsx';
import Pastilles from './Pastilles.jsx';

function duree(ms) {
  const min = Math.max(1, Math.round(ms / 60000));
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} h ${String(min % 60).padStart(2, '0')}`;
}

// Citation de fin (musee.json > fin). La dernière proposition, « à condition que… », est mise en avant.
function Citation() {
  if (!fin?.citation) return null;
  const i = fin.citation.indexOf('à condition');
  const debut = i > 0 ? fin.citation.slice(0, i) : fin.citation;
  const chute = i > 0 ? fin.citation.slice(i) : '';
  return (
    <figure className="m-0 border-t border-current/15">
      <div className="mx-auto grid max-w-5xl gap-6 px-6 py-16 md:grid-cols-[10rem_1fr]">
        <p className="etiquette m-0 pt-2 opacity-70">Épilogue</p>
        <div className="grid gap-6">
          <blockquote className="m-0">
            <p className="titre-serif m-0 text-xl leading-relaxed text-balance opacity-85 sm:text-2xl">
              « {debut}
              {chute && <span className="text-[var(--signal)]">{chute}</span>} »
            </p>
          </blockquote>
          <figcaption className="font-mono text-xs opacity-60">
            {fin.auteur}, {fin.source}
          </figcaption>
        </div>
      </div>
    </figure>
  );
}

// La dernière œuvre du musée (musee.json : salleFinale), en attendant sa salle tout au bout du couloir.
function DerniereOeuvre({ obtenue }) {
  const o = oeuvreFinale;
  if (!o) return null;
  return (
    <section aria-labelledby="derniere-oeuvre" className="border-t border-current/15">
      <div className="mx-auto grid max-w-5xl items-center gap-8 px-6 py-16 md:grid-cols-[1.2fr_1fr] md:gap-12">
        <div className="border-[12px] border-[#2a221b] shadow-2xl">
          <Cadre oeuvre={o} className="aspect-[4/3]" />
        </div>
        <div className="grid gap-4">
          <p className="etiquette m-0 opacity-60">Dernière salle · {o.annee}</p>
          <h2 id="derniere-oeuvre" className="titre-serif m-0 text-4xl leading-tight">
            {o.titre}
          </h2>
          {o.inventeur && <p className="m-0 font-serif text-lg italic opacity-75">{o.inventeur}</p>}
          {obtenue ? (
            <p className="m-0 font-serif text-lg leading-relaxed opacity-90">{o.description}</p>
          ) : (
            <p className="m-0 border-l-2 border-[var(--signal)] pl-4 text-sm opacity-80">
              Sa description reste verrouillée : sa carte se gagne à la roue, comme les autres.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Ligne({ libelle, valeur }) {
  return (
    <div className="flex items-baseline gap-2">
      <dt className="shrink-0">{libelle}</dt>
      <span className="flex-1 translate-y-[-3px] border-b border-dotted border-[#161514]/40" aria-hidden />
      <dd className="m-0 shrink-0 tabular-nums">{valeur}</dd>
    </div>
  );
}

export default function Bilan({ onRecommencer }) {
  const e = useMusee();
  const reduire = e.reduireEffets;
  const [adieu] = useState(() => repliqueGuide('fin'));
  const [texte, fini] = useMachineAEcrire(adieu, !reduire);
  const verrouillees = oeuvres.length - nbCartes(e.cartes);

  return (
    <div className="theme-nuit flex min-h-svh flex-col">
      <main className="mx-auto grid w-full max-w-5xl flex-1 items-center gap-12 px-6 py-12 lg:grid-cols-[1fr_24rem]">
        <section className="grid gap-8">
          <p className="etiquette m-0 opacity-60">Fin de la visite</p>
          <div className="flex items-start gap-5">
            <Robot cliquable alerte={1} parle={!fini} anime={!reduire} className="w-24 shrink-0 text-[#ebe7de]" />
            <p className="titre-serif m-0 text-3xl leading-snug text-balance sm:text-4xl" aria-live="polite">
              {texte}
              {!fini && <span className="ml-1 inline-block h-7 w-2 translate-y-1 bg-current" aria-hidden />}
            </p>
          </div>
          {verrouillees > 0 && (
            <p className="m-0 max-w-md border-l-2 border-[var(--signal)] pl-4 text-sm opacity-80">
              {verrouillees} description{verrouillees > 1 ? 's restent verrouillées' : ' reste verrouillée'}. Le musée
              garde le reste de l'histoire pour votre prochaine visite.
            </p>
          )}
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={actions.reprendre}
              className="bg-[#ebe7de] px-6 py-3 font-mono text-xs tracking-[0.18em] text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
              autoFocus
            >
              Rester encore un peu
            </button>
            <button
              type="button"
              onClick={onRecommencer}
              className="border border-current/40 px-6 py-3 font-mono text-xs tracking-[0.18em] uppercase hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
            >
              Recommencer
            </button>
            <Link
              to="/"
              className="px-2 py-3 font-mono text-xs tracking-[0.18em] text-current uppercase no-underline opacity-70 hover:underline hover:opacity-100"
            >
              Quitter le musée
            </Link>
          </div>
        </section>

        {/* Le reçu */}
        <section
          aria-label="Récapitulatif de la visite"
          className={cn(
            'bg-[#f2efe8] p-6 font-mono text-xs text-[#161514] shadow-2xl [mask:conic-gradient(from_-45deg_at_bottom,#0000,#000_1deg_89deg,#0000_90deg)_50%/12px_100%]',
            !reduire && 'animate-in fade-in slide-in-from-top-6 duration-700',
          )}
        >
          <p className="m-0 text-center tracking-[0.2em] uppercase">Musée des réussites</p>
          <p className="m-0 text-center tracking-[0.2em] uppercase">de l'Humanité</p>
          <p className="m-0 mt-1 text-center text-[#615c52]">
            {new Date(e.finVisite ?? Date.now()).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}
          </p>
          <dl className="m-0 mt-5 grid gap-1.5 border-t border-dashed border-[#161514]/50 pt-4">
            <Ligne
              libelle="Durée de la visite"
              valeur={duree((e.finVisite ?? Date.now()) - (e.debutVisite ?? Date.now()))}
            />
            <Ligne libelle="Salles parcourues" valeur={`${e.sectionMax + 1}/${sections.length}`} />
            <Ligne libelle="Œuvres regardées" valeur={`${e.vues.length}/${oeuvres.length}`} />
            <Ligne libelle="Tours de roue" valeur={e.tours} />
            <Ligne libelle="Jetons dépensés" valeur={e.jury ? '∞' : e.jetonsDepenses} />
          </dl>
          <dl className="m-0 mt-4 grid gap-1.5 border-t border-dashed border-[#161514]/50 pt-4">
            {RARETES.map((r) => {
              const tout = oeuvres.filter((o) => o.rarete === r);
              const eues = tout.filter((o) => e.cartes.includes(o.id)).length;
              return (
                <Ligne
                  key={r}
                  libelle={
                    <span className="inline-flex items-center gap-2">
                      <Pastilles rarete={r} /> {LIBELLES_RARETE[r]}
                    </span>
                  }
                  valeur={`${eues}/${tout.length}`}
                />
              );
            })}
          </dl>
          <div className="mt-4 flex items-baseline justify-between border-t border-[#161514] pt-3 text-sm font-medium">
            <span>Cartes obtenues</span>
            <span className="tabular-nums">
              {nbCartes(e.cartes)}/{oeuvres.length}
            </span>
          </div>
          <div className="mt-4 flex items-baseline justify-between text-[#615c52]">
            <span>Données collectées</span>
            <span>oui</span>
          </div>
          <p className="m-0 mt-6 mb-2 text-center tracking-[0.2em] uppercase">Merci, revenez vite</p>
        </section>
      </main>
      <DerniereOeuvre obtenue={oeuvreFinale && e.cartes.includes(oeuvreFinale.id)} />
      <Citation />
    </div>
  );
}
