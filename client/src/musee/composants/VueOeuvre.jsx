// Vue 2D d'une œuvre (HTML, lisible au lecteur d'écran, zoomable).
// Description floutée/cryptée tant que la carte n'est pas obtenue. Échap pour fermer (Dialog).
import { LockIcon, TabletSmartphoneIcon } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE } from '../regles.js';
import { useMusee } from '../store.js';
import Cadre from './Cadre.jsx';
import { COULEURS_RARETE } from './rarete.js';

// Texte « crypté » de même longueur que la description, pour ne pas la dévoiler dans le DOM.
function crypter(texte) {
  const signes = '▓▒░█▚▞';
  return texte.replace(/\S/g, (_, i) => signes[(i * 7) % signes.length]);
}

export default function VueOeuvre({ oeuvre, onFermer, onOuvrirTablette }) {
  const cartes = useMusee((s) => s.cartes);
  if (!oeuvre) return null;
  const obtenue = cartes.includes(oeuvre.id);

  return (
    <Dialog open onOpenChange={(o) => !o && onFermer()}>
      <DialogContent className="max-h-[90svh] overflow-y-auto sm:max-w-3xl">
        <div className="grid gap-6 md:grid-cols-[1.2fr_1fr] md:pr-4">
          <div className="rounded-sm border-[8px] border-[#5a4632] bg-[#2b2118] p-1 shadow-xl">
            <Cadre oeuvre={oeuvre} className="aspect-[4/3]" />
          </div>
          <div className="grid min-w-0 content-start gap-3">
            <DialogHeader className="text-left">
              <DialogTitle className="text-2xl">{oeuvre.titre}</DialogTitle>
              <DialogDescription>
                {oeuvre.annee}
                {oeuvre.credit ? ` · ${oeuvre.credit}` : ''}
              </DialogDescription>
            </DialogHeader>
            {obtenue ? (
              <>
                <Badge variant="outline" className={cn('w-fit', COULEURS_RARETE[oeuvre.rarete].classe)}>
                  Carte {LIBELLES_RARETE[oeuvre.rarete].toLowerCase()}
                </Badge>
                <p className="m-0 leading-relaxed">{oeuvre.description}</p>
              </>
            ) : (
              <>
                <p className="m-0 font-mono leading-relaxed break-all blur-[3px] select-none" aria-hidden>
                  {crypter(oeuvre.description)}
                </p>
                <p className="m-0 flex items-center gap-2 text-sm text-muted-foreground">
                  <LockIcon className="size-4 shrink-0" aria-hidden />
                  Description verrouillée. Gagnez cette carte à la roue pour la lire.
                </p>
                <Button variant="outline" className="w-fit" onClick={onOuvrirTablette}>
                  <TabletSmartphoneIcon /> Sortir la tablette
                </Button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
