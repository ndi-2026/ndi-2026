// Le cartel d'une œuvre, comme l'étiquette posée à côté d'un tableau dans un musée.
// - Dans le couloir 3D (`dansLaScene`) : la caméra s'est approchée du tableau, qui reste visible à gauche ;
//   le cartel glisse depuis la droite, sans voile sur la scène. Clic à côté ou Échap : on recule.
// - Sinon (vue 2D, accès clavier) : même cartel, avec l'image de l'œuvre au-dessus.
// La description reste cryptée tant que la carte n'est pas obtenue (la vraie n'est pas dans la page).
import { useEffect, useRef } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { jouer } from '../son/effets.js';
import { useAttenuation } from '../son/musique.js';
import { actions, sections, useMusee } from '../store.js';
import Cadre from './Cadre.jsx';
import Pastilles from './Pastilles.jsx';
import { numeroCarte, sourceArticle } from './rarete.js';

function crypter(texte) {
  const signes = '▓▒░█▚▞▙▟';
  return texte.replace(/\S/g, (_, i) => signes[(i * 7) % signes.length]);
}

const lien =
  'inline-flex items-center gap-2 font-mono text-[11px] tracking-[0.14em] uppercase text-[#161514] underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161514]';

export default function VueOeuvre({ oeuvre, dansLaScene = false, onFermer, onOuvrirTablette }) {
  const cartes = useMusee((s) => s.cartes);
  // On garde la dernière œuvre affichée pour que le cartel puisse s'effacer en douceur à la fermeture.
  const derniere = useRef(oeuvre);
  if (oeuvre) derniere.current = oeuvre;
  const o = derniere.current;

  useAttenuation(!!oeuvre, 0.5);
  useEffect(() => {
    if (oeuvre) jouer('oeuvre');
  }, [oeuvre]);
  useEffect(() => {
    if (oeuvre) actions.regarder(oeuvre.id);
  }, [oeuvre]);
  if (!o) return null;

  const obtenue = cartes.includes(o.id);
  const section = sections.find((s) => s.id === o.sectionId);

  return (
    <DialogPrimitive.Root open={!!oeuvre} onOpenChange={(ouvert) => !ouvert && onFermer()}>
      <DialogPrimitive.Portal>
        {/* Voile invisible dans la scène (le tableau reste visible), léger sinon. Un clic dessus ferme. */}
        <DialogPrimitive.Overlay
          className={cn(
            'fixed inset-0 z-50 duration-300 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0',
            dansLaScene ? 'bg-linear-to-l from-black/45 via-black/0 to-black/0' : 'bg-black/60',
          )}
        />
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className={cn(
            'fixed top-1/2 right-4 z-50 flex max-h-[calc(100svh-2rem)] w-[min(24rem,calc(100vw-2rem))] -translate-y-1/2 flex-col overflow-y-auto bg-[#f2efe8] text-[#161514] shadow-[0_24px_60px_-20px_rgba(0,0,0,.7)] outline-none sm:right-10',
            'duration-300 ease-out data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:slide-out-to-right-6 data-[state=open]:animate-in data-[state=open]:fade-in-0 data-[state=open]:slide-in-from-right-6',
            dansLaScene && 'data-[state=open]:delay-150',
          )}
        >
          {!dansLaScene && (
            <div className="border-b-[10px] border-[#2a221b] bg-[#2a221b]">
              <Cadre oeuvre={o} className="aspect-[4/3]" />
            </div>
          )}

          <div className="flex flex-col gap-5 px-7 pt-6 pb-7">
            <p className="m-0 flex justify-between font-mono text-[11px] tracking-[0.14em] text-[#615c52] uppercase">
              <span>Salle {section?.numero}</span>
              <span>{numeroCarte(o)}</span>
            </p>

            <div>
              <DialogPrimitive.Title className="titre-serif m-0 text-[2rem] leading-[1.05]">
                {o.titre}
              </DialogPrimitive.Title>
              <p className="m-0 mt-2 font-serif text-lg text-[#3d3a35] italic">
                {[o.inventeur, o.annee].filter(Boolean).join(', ')}
              </p>
            </div>

            <div className="h-px bg-[#161514]/25" />

            {obtenue ? (
              <p className="m-0 font-serif text-[1.05rem] leading-relaxed">{o.description}</p>
            ) : (
              <div className="grid gap-3">
                <p
                  className="m-0 font-mono text-sm leading-relaxed break-all text-[#161514]/30 select-none"
                  aria-hidden
                >
                  {crypter(o.description)}
                </p>
                <p className="m-0 text-sm text-[#3d3a35]">
                  Texte illisible tant que vous n'avez pas la carte. Elle se gagne à la roue.
                </p>
              </div>
            )}

            {/* L'article réel (Wikipédia, presse) : toujours visible, c'est le pont vers le vrai monde. */}
            {o.article && (
              <a
                href={o.article}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 bg-[#161514] px-4 py-3 text-[#f2efe8] no-underline hover:bg-[#2d2a26] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#161514]"
              >
                <span className="grid">
                  <span className="font-mono text-[11px] tracking-[0.14em] uppercase">En savoir plus</span>
                  <span className="text-sm opacity-75">Lire l’article · {sourceArticle(o.article)}</span>
                </span>
                <span
                  aria-hidden
                  className="text-lg transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                >
                  ↗
                </span>
              </a>
            )}

            <div className="flex items-center justify-between gap-4 text-[#615c52]">
              {obtenue ? (
                <Pastilles rarete={o.rarete} avecTexte />
              ) : (
                <span className="font-mono text-[11px] tracking-[0.14em] uppercase">Carte non obtenue</span>
              )}
              {o.credit && <span className="truncate font-mono text-[10px]">{o.credit}</span>}
            </div>

            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-[#161514]/15 pt-4">
              <DialogPrimitive.Close className={lien}>
                ← Reculer <kbd className="opacity-50">Échap</kbd>
              </DialogPrimitive.Close>
              {!obtenue && (
                <button type="button" onClick={onOuvrirTablette} className={lien}>
                  La roue <kbd className="opacity-50">T</kbd>
                </button>
              )}
            </div>
          </div>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
