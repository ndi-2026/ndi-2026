// Vue 2D d'une œuvre, mise en page comme un cartel de musée (HTML : lecteur d'écran, zoom).
// Description cryptée tant que la carte n'est pas obtenue. Échap pour revenir au couloir.
import { useEffect } from 'react';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { actions, sections, useMusee } from '../store.js';
import Cadre from './Cadre.jsx';
import Pastilles from './Pastilles.jsx';
import { numeroCarte } from './rarete.js';

// Texte « crypté » de même longueur : la vraie description n'est pas dans la page.
function crypter(texte) {
  const signes = '▓▒░█▚▞▙▟';
  return texte.replace(/\S/g, (_, i) => signes[(i * 7) % signes.length]);
}

export default function VueOeuvre({ oeuvre, onFermer, onOuvrirTablette }) {
  const cartes = useMusee((s) => s.cartes);
  const doublons = useMusee((s) => s.doublons);
  useEffect(() => {
    if (oeuvre) actions.regarder(oeuvre.id);
  }, [oeuvre]);
  if (!oeuvre) return null;
  const obtenue = cartes.includes(oeuvre.id);
  const section = sections.find((s) => s.id === oeuvre.sectionId);

  return (
    <Dialog open onOpenChange={(o) => !o && onFermer()}>
      <DialogContent
        className="max-h-[92svh] gap-0 overflow-y-auto rounded-none border-0 bg-[#f2efe8] p-0 text-[#161514] sm:max-w-5xl"
        showCloseButton={false}
      >
        <div className="grid md:grid-cols-[1.35fr_1fr]">
          <div className="flex items-center justify-center bg-[#1b1a18] p-8 md:p-12">
            <div className="w-full border-[14px] border-[#2a221b] shadow-2xl">
              <Cadre oeuvre={oeuvre} className="aspect-[4/3]" />
            </div>
          </div>

          <div className="flex flex-col gap-6 p-8 md:p-10">
            <p className="etiquette m-0 text-[#615c52]">
              Salle {section?.numero} · {section?.nom}
            </p>
            <div className="filet pt-4">
              <DialogTitle className="titre-serif m-0 text-4xl leading-[1.05]">{oeuvre.titre}</DialogTitle>
              <DialogDescription className="m-0 mt-2 font-mono text-sm text-[#615c52]">
                {oeuvre.annee}
                {oeuvre.inventeur ? ` · ${oeuvre.inventeur}` : ''}
                {oeuvre.credit ? ` · ${oeuvre.credit}` : ''}
              </DialogDescription>
            </div>

            {obtenue ? (
              <div className="grid gap-3">
                <p className="m-0 font-serif text-lg leading-relaxed">{oeuvre.description}</p>
                {oeuvre.article && (
                  <a
                    href={oeuvre.article}
                    target="_blank"
                    rel="noreferrer"
                    className="justify-self-start font-mono text-xs tracking-wider text-[#161514] uppercase underline underline-offset-4"
                  >
                    Lire l’article ↗
                  </a>
                )}
              </div>
            ) : (
              <div className="grid gap-3">
                <p
                  className="m-0 font-mono text-sm leading-relaxed break-all text-[#161514]/35 select-none"
                  aria-hidden
                >
                  {crypter(oeuvre.description)}
                </p>
                <p className="m-0 border-l-2 border-[var(--signal)] pl-3 text-sm">
                  Description verrouillée. Obtenez la carte de cette œuvre à la roue pour la lire.
                </p>
              </div>
            )}

            <dl className="mt-auto grid grid-cols-2 gap-x-6 gap-y-3 border-t border-[#161514]/20 pt-4 font-mono text-xs">
              <div>
                <dt className="etiquette text-[#615c52]">N° de carte</dt>
                <dd className="m-0 mt-0.5">{numeroCarte(oeuvre)}</dd>
              </div>
              <div>
                <dt className="etiquette text-[#615c52]">Carte</dt>
                <dd className="m-0 mt-0.5">
                  {obtenue ? <Pastilles rarete={oeuvre.rarete} avecTexte /> : 'non obtenue'}
                  {doublons[oeuvre.id] ? ` · ${doublons[oeuvre.id]} doublon(s)` : ''}
                </dd>
              </div>
            </dl>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="rounded-none border-[#161514] bg-transparent" onClick={onFermer}>
                ← Retour au couloir
              </Button>
              {!obtenue && (
                <Button
                  className="rounded-none bg-[#161514] text-[#f2efe8] hover:bg-[#161514]/90"
                  onClick={onOuvrirTablette}
                >
                  Sortir la tablette <kbd className="font-mono text-xs opacity-60">T</kbd>
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
