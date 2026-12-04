// Habillage commun aux jeux de la salle de jeu (machine à sous, blackjack) : tapis vert, plaque en laiton,
// jetons, et Unit-46 en croupier debout derrière la table (prop croupier), comme à la roue.
//
//   <TableCasino titre="Blackjack" detail="Le croupier reste à 17" croupier>…</TableCasino>
//   <Button className={BOUTON_CASINO}>Jouer</Button>
import { cn } from '@/lib/utils';
import Robot from '../mascotte/Robot.jsx';
import { useStatutMascotte } from '../mascotte/mascotteApi.js';
import { croupierEnerve } from '../regles.js';
import { oeuvres, useMusee } from '../store.js';
import Jetons from './Jetons.jsx';

// Couleurs de la table (les mêmes qu'à la roue).
export const TAPIS = '#14392b';
export const LAITON = '#c9a14a';
export const LAITON_CLAIR = '#e2c36e';

// Bouton principal (ivoire) et bouton secondaire (laiton) des tables.
export const BOUTON_CASINO =
  'h-11 rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono tracking-wide text-[#0f0f0e] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-white active:translate-y-0 active:scale-95';
export const BOUTON_LAITON =
  'h-11 rounded-full border border-[#c9a14a] bg-[#c9a14a] font-mono tracking-wide text-[#0f0f0e] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-[#e2c36e] active:translate-y-0 active:scale-95';

export default function TableCasino({ titre, detail, croupier = false, className, children }) {
  const { ecrit } = useStatutMascotte();
  const reduire = useMusee((s) => s.reduireEffets);
  const enerve = useMusee((s) => croupierEnerve(s.cartes, oeuvres));

  return (
    <div className={cn('flex w-full flex-1 flex-col items-center', className)}>
      {croupier && (
        <Robot croupier vivant cliquable enervee={enerve} parle={ecrit > 0} anime={!reduire} className="-mb-14 w-32 shrink-0" />
      )}
      <div
        className="relative z-[1] flex w-full flex-1 flex-col gap-3 rounded-[18px] border border-black/60 p-3 text-[#ebe7de] shadow-[inset_0_0_60px_rgba(0,0,0,0.55)] sm:p-4"
        style={{ backgroundColor: TAPIS }}
      >
        <div className="flex shrink-0 items-center justify-between gap-2">
          <span
            className="border bg-[#0f0f0e] px-3 py-1 font-mono text-xs tracking-[0.25em] uppercase"
            style={{ borderColor: `${LAITON}b3`, color: LAITON_CLAIR }}
          >
            {titre}
          </span>
          <Jetons className="rounded-sm bg-black/35 px-2 py-1" />
        </div>
        {detail && <p className="m-0 -mt-1 shrink-0 font-mono text-xs opacity-75">{detail}</p>}
        {children}
      </div>
    </div>
  );
}
