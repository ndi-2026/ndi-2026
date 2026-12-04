// Derrière la dernière porte du couloir : une salle vide, une seule carte, la Machine Fable Cronos 2.0 (rareté
// mythique). En 3D, la salle IX (scène 2046-2046) pose la carte sur un pupitre, et cette vue s'ouvre quand on
// clique dessus (« Reculer » ramène au pupitre). Sans WebGL, c'est la salle elle-même.
//
//   <SalleFinale ouverte={bool} onRetour={() => …} onFin={() => …} />
//
// - Carte non obtenue : son dos, et le compteur avant qu'elle n'apparaisse sur la roue (« 21/28 »). « Reculer ».
// - Carte obtenue : la carte en grand ; un clic dessus (ou « Voir la description ») la retourne. « Reculer » la
//   première fois : fondu au noir puis onFin() (cinématique de fin). Une fois la fin vue (store : finVue),
//   « Reculer » ramène simplement dans la salle.
import { useState } from 'react';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '@/lib/utils';
import { nbCartes, oeuvreFinale, seuilFin, useMusee } from '../store.js';
import Carte from './Carte.jsx';

const bouton =
  'border border-[#ebe7de]/40 px-5 py-3 font-mono text-xs tracking-[0.18em] text-[#ebe7de] uppercase hover:bg-[#ebe7de]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]';

// Dos de carte : cadre noir et rouge, sablier, numéro. Rien de l'œuvre n'est montré.
function DosCarte({ reduire }) {
  return (
    <div
      data-rarete="mythique"
      className={cn(
        'carte-halo relative aspect-[5/7] w-[min(70vw,17rem,calc((100svh-16rem)*5/7))] overflow-hidden rounded-[18px]',
        !reduire && 'carte-anime',
      )}
    >
      <div data-rarete="mythique" className="carte-face absolute inset-0 rounded-[18px] p-[10px]">
        <div className="flex size-full flex-col items-center justify-center gap-4 rounded-[10px] border border-[#ff4d5e]/40 bg-[#0b0306]/85 text-[#ff8a95]">
          <svg viewBox="0 0 40 56" className="w-16 opacity-80" aria-hidden>
            <path d="M6 3h28M6 53h28M9 3c0 16 22 18 22 25S9 37 9 53M31 3c0 16-22 18-22 25s22 9 22 25" fill="none" stroke="currentColor" strokeWidth="2" />
            <path d="M14 47c3-4 9-4 12 0z" fill="currentColor" />
          </svg>
          <span className="font-mono text-xs tracking-[0.3em] uppercase">N° {String(oeuvreFinale.id).padStart(2, '0')}</span>
          <span className="font-mono text-[10px] tracking-[0.3em] uppercase opacity-70">Mythique</span>
        </div>
      </div>
      <div aria-hidden data-rarete="mythique" className="carte-reflet" />
    </div>
  );
}

export default function SalleFinale({ ouverte, onRetour, onFin }) {
  const cartes = useMusee((s) => s.cartes);
  const finVue = useMusee((s) => s.finVue);
  const reduire = useMusee((s) => s.reduireEffets);
  const [retournee, setRetournee] = useState(false);
  const [fondu, setFondu] = useState(false);
  const o = oeuvreFinale;
  if (!o) return null;
  const obtenue = cartes.includes(o.id);
  const nb = nbCartes(cartes);
  const surLaRoue = nb >= seuilFin;

  function reculer() {
    if (fondu) return;
    setRetournee(false);
    if (!obtenue || finVue) return onRetour();
    // Première fois avec la carte : fondu au noir, puis la cinématique de fin prend le relais.
    setFondu(true);
    setTimeout(
      () => {
        setFondu(false);
        onFin();
      },
      reduire ? 300 : 1200,
    );
  }

  return (
    <DialogPrimitive.Root open={ouverte} onOpenChange={(ouvert) => !ouvert && reculer()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Content
          aria-describedby={undefined}
          className="theme-nuit fixed inset-0 z-[70] flex flex-col items-center justify-center gap-6 overflow-y-auto p-6 text-center outline-none"
          style={{
            background:
              'radial-gradient(ellipse at 50% 38%, rgb(196 30 58 / 0.22), transparent 55%), radial-gradient(ellipse at 50% 110%, rgb(0 0 0 / 0.9), #050304 70%)',
          }}
        >
          <div className="grid gap-2">
            <p className="etiquette m-0 text-[#ff8a95]">Salle IX · après 2046</p>
            <DialogPrimitive.Title className="titre-serif m-0 text-3xl text-[#ebe7de] sm:text-4xl">
              {obtenue ? o.titre : 'Une seule carte'}
            </DialogPrimitive.Title>
          </div>

          {obtenue ? (
            <Carte
              oeuvre={o}
              reduire={reduire}
              retournee={retournee}
              onRetourner={() => setRetournee((r) => !r)}
              className="w-[min(80vw,21rem,calc((100svh-14rem)*5/7))]"
            />
          ) : (
            <>
              <DosCarte reduire={reduire} />
              <div className="grid max-w-sm gap-2 text-sm text-[#ebe7de]/80">
                <p className="m-0 font-mono text-2xl tracking-[0.1em] text-[#ff8a95] tabular-nums">
                  {Math.min(nb, seuilFin)}/{seuilFin}
                </p>
                <p className="m-0">
                  {surLaRoue
                    ? 'Elle est sur la roue. Carte mythique : environ 2 % de chances par tirage.'
                    : `Elle n’apparaîtra sur la roue qu’à ${seuilFin} cartes.`}
                </p>
              </div>
            </>
          )}

          <div className="flex flex-wrap justify-center gap-3">
            <button type="button" className={bouton} onClick={reculer} autoFocus>
              ← Reculer
            </button>
            {obtenue && (
              <button type="button" className={bouton} onClick={() => setRetournee((r) => !r)}>
                {retournee ? 'Voir le recto' : 'Voir la description'}
              </button>
            )}
          </div>

          {/* Fondu au noir avant la cinématique de fin. */}
          <div
            aria-hidden
            className="pointer-events-none fixed inset-0 z-10 bg-black transition-opacity ease-in"
            style={{ opacity: fondu ? 1 : 0, transitionDuration: reduire ? '250ms' : '1100ms' }}
          />
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
