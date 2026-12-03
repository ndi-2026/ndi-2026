// La carte débloquée s'affiche en plein écran, par-dessus tout (roue de l'écran titre ou de la tablette).
// Entrée, Échap ou le bouton ferment la popup.
import { Dialog as DialogPrimitive } from 'radix-ui';
import { LIBELLES_RARETE } from '../regles.js';
import Carte from './Carte.jsx';
import { COULEUR_RARETE } from './rarete.js';

export default function CartePopup({ oeuvre, onFermer, reduire = false }) {
  return (
    <DialogPrimitive.Root open={!!oeuvre} onOpenChange={(o) => !o && onFermer()}>
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-[80] bg-[#050505]/90 backdrop-blur-sm" />
        <DialogPrimitive.Content
          className="fixed inset-0 z-[81] flex flex-col items-center justify-center gap-5 overflow-y-auto p-4 outline-none sm:p-8"
          aria-describedby={undefined}
        >
          {oeuvre && (
            <>
              <p
                className="etiquette m-0 text-center text-[#ebe7de]"
                style={{ color: oeuvre.rarete === 'commune' ? undefined : COULEUR_RARETE[oeuvre.rarete] }}
              >
                Nouvelle carte · {LIBELLES_RARETE[oeuvre.rarete]}
              </p>
              <DialogPrimitive.Title className="sr-only">Nouvelle carte : {oeuvre.titre}</DialogPrimitive.Title>
              <div
                className={reduire ? 'w-full max-w-4xl' : 'w-full max-w-4xl animate-in fade-in zoom-in-95 duration-300'}
              >
                <Carte oeuvre={oeuvre} titreId={`carte-${oeuvre.id}`} />
              </div>
              <DialogPrimitive.Close
                autoFocus
                className="bg-[#ebe7de] px-8 py-3.5 font-mono text-xs tracking-[0.2em] text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#ebe7de]"
              >
                Continuer
              </DialogPrimitive.Close>
            </>
          )}
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
