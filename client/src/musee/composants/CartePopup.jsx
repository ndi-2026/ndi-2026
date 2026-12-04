// La carte débloquée s'affiche en plein écran, par-dessus tout (roue de l'écran titre ou de la tablette).
// On retourne la carte (clic dessus ou bouton) pour lire la description au verso. Échap ou « Continuer » ferment.
import { useState } from 'react';
import { cn } from '@/lib/utils';
import { Dialog as DialogPrimitive } from 'radix-ui';
import { LIBELLES_RARETE } from '../regles.js';
import { jouer } from '../son/effets.js';
import Carte from './Carte.jsx';
import { COULEUR_RARETE } from './rarete.js';

// Éclats dorés autour d'une carte légendaire : positions et rythmes fixés une fois pour toutes.
const ECLATS = Array.from({ length: 8 }, (_, i) => ({
  gauche: (i * 29 + 7) % 100,
  bas: 10 + ((i * 53) % 70),
  delai: ((i * 0.37) % 3).toFixed(2),
  duree: (2.4 + ((i * 0.29) % 1.6)).toFixed(2),
  taille: 4 + (i % 3) * 2,
}));

// etiquette / boutonFermer : textes de la popup (par défaut, carte tout juste gagnée).
export default function CartePopup({ oeuvre, onFermer, reduire = false, etiquette, boutonFermer = 'Continuer' }) {
  const [retournee, setRetournee] = useState(false);
  const brillante = oeuvre?.rarete === 'legendaire' || oeuvre?.rarete === 'mythique';
  const fermer = () => {
    setRetournee(false);
    onFermer();
  };
  const retourner = () => {
    jouer('retourner');
    setRetournee((r) => !r);
  };
  return (
    <DialogPrimitive.Root open={!!oeuvre} onOpenChange={(o) => !o && fermer()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-[#050505]/95" />
        <DialogPrimitive.Content
          className={cn(
            'raretes-nuit fixed inset-0 z-[81] flex flex-col items-center justify-center gap-5 overflow-x-hidden overflow-y-auto p-4 outline-none sm:p-8',
            !reduire && 'carte-anime',
          )}
          aria-describedby={undefined}
        >
          {oeuvre && (
            <>
              {/* Légendaire : éclair, puis rayons dorés derrière la carte. */}
              {brillante && !reduire && (
                <>
                  <div aria-hidden className="carte-rayons" />
                  <div aria-hidden className="carte-eclair" />
                </>
              )}
              <p
                className="etiquette relative m-0 text-center text-[#ebe7de]"
                style={{ color: oeuvre.rarete === 'commune' ? undefined : COULEUR_RARETE[oeuvre.rarete] }}
              >
                {etiquette ?? `Nouvelle carte · ${LIBELLES_RARETE[oeuvre.rarete]}`}
              </p>
              <DialogPrimitive.Title className="sr-only">Nouvelle carte : {oeuvre.titre}</DialogPrimitive.Title>
              <div data-rarete={oeuvre.rarete} className="carte-arrivee relative">
                {brillante &&
                  !reduire &&
                  ECLATS.map((e, i) => (
                    <span
                      key={i}
                      aria-hidden
                      className="carte-eclat"
                      style={{
                        left: `${e.gauche}%`,
                        bottom: `${e.bas}%`,
                        width: e.taille,
                        height: e.taille,
                        '--delai': `${e.delai}s`,
                        '--duree': `${e.duree}s`,
                      }}
                    />
                  ))}
                <Carte
                  oeuvre={oeuvre}
                  retournee={retournee}
                  onRetourner={retourner}
                  reduire={reduire}
                />
              </div>
              <div className="relative flex gap-3">
                <button
                  type="button"
                  data-son="aucun"
                  onClick={retourner}
                  className="border border-[#ebe7de]/40 px-6 py-3.5 font-mono text-xs tracking-[0.2em] text-[#ebe7de] uppercase hover:bg-[#ebe7de]/10 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
                >
                  {retournee ? 'Voir le recto' : 'Lire la description'}
                </button>
                <DialogPrimitive.Close
                  autoFocus
                  className="bg-[#ebe7de] px-8 py-3.5 font-mono text-xs tracking-[0.2em] text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
                >
                  {boutonFermer}
                </DialogPrimitive.Close>
              </div>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
