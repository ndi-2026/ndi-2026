// Couloir en 2D : remplaçant de la scène 3D (React Three Fiber), avec la MÊME interface.
// Quand le couloir 3D est prêt, il prend ces props et remplace ce composant dans pages/Musee.jsx :
//
//   <Couloir3D section={...} oeuvres={[...]} cartes={[...]} reduireEffets={bool}
//              onChoisirOeuvre={(oeuvre) => …} onSuivante={() => …} onPrecedente={() => …}
//              estPremiere={bool} estDerniere={bool} />
//
// section.style (musee.json) pilote le rendu : resolution, filtreRetro, palette, eclairage, decor.
// Ici on l'imite avec des filtres CSS ; la 3D l'utilisera pour la résolution de rendu, les shaders, etc.
import { ArrowLeftIcon, DoorOpenIcon, LockIcon } from 'lucide-react';
import { cn } from '@/lib/utils';
import Cadre from './Cadre.jsx';

// Flèches gauche/droite/haut/bas : passer d'un tableau (ou de la porte) au suivant.
function naviguerAuClavier(e) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const cibles = [...e.currentTarget.querySelectorAll('[data-cible]')];
  const i = cibles.indexOf(document.activeElement);
  if (i === -1) return;
  e.preventDefault();
  const pas = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
  cibles[(i + pas + cibles.length) % cibles.length].focus();
}

function Tableau({ oeuvre, obtenue, onClick, mur }) {
  return (
    <button
      type="button"
      data-cible
      onClick={() => onClick(oeuvre)}
      className={cn(
        'group relative block w-full max-w-72 rounded-sm border-[6px] border-[#5a4632] bg-[#2b2118] p-1 shadow-xl transition-transform',
        'hover:scale-[1.03] focus-visible:scale-[1.03] focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ring',
        mur === 'gauche' ? 'origin-right justify-self-end' : 'origin-left justify-self-start',
      )}
      aria-label={`${oeuvre.titre}, ${oeuvre.annee}${obtenue ? '' : ', description verrouillée'}`}
    >
      <Cadre oeuvre={oeuvre} className="aspect-[4/3]" />
      {!obtenue && (
        <span className="absolute top-2 right-2 rounded-full bg-black/60 p-1 text-white" aria-hidden>
          <LockIcon className="size-3" />
        </span>
      )}
    </button>
  );
}

export default function Couloir2D({
  section,
  oeuvres,
  cartes,
  reduireEffets,
  onChoisirOeuvre,
  onSuivante,
  onPrecedente,
  estPremiere,
  estDerniere,
}) {
  const { style } = section;
  const [c1, c2, c3] = style.palette;
  const gauche = oeuvres.filter((o) => o.mur === 'gauche');
  const droite = oeuvres.filter((o) => o.mur === 'droite');
  const retro = reduireEffets ? 0 : style.filtreRetro;

  // Imitation de l'évolution visuelle : plus filtreRetro est fort, plus c'est « PS1 » (pixelisé, peu de couleurs).
  const filtre = retro
    ? `contrast(${1 + retro * 0.3}) saturate(${1 - retro * 0.3}) blur(${retro * 0.4}px)`
    : style.decor === 'dystopie'
      ? 'saturate(0.6) contrast(1.15)'
      : 'none';

  return (
    <div
      onKeyDown={naviguerAuClavier}
      className="relative flex flex-1 items-stretch overflow-hidden"
      style={{
        background: `radial-gradient(ellipse at center, ${c2}22 0%, ${c3} 70%), linear-gradient(${c3}, ${c1}55)`,
        filter: filtre,
        imageRendering: retro > 0.5 ? 'pixelated' : 'auto',
      }}
    >
      {/* Sol en perspective */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3"
        style={{
          background: `repeating-linear-gradient(90deg, ${c3} 0 40px, ${c1}33 40px 80px)`,
          transform: 'perspective(400px) rotateX(60deg)',
          transformOrigin: 'bottom',
          opacity: 0.6,
        }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl grid-cols-[1fr_auto_1fr] items-center gap-6 px-6 py-8 [perspective:900px]">
        {/* Mur gauche */}
        <section aria-label="Mur de gauche" className="grid gap-6 [transform:rotateY(25deg)]">
          {gauche.map((o) => (
            <Tableau key={o.id} oeuvre={o} mur="gauche" obtenue={cartes.includes(o.id)} onClick={onChoisirOeuvre} />
          ))}
        </section>

        {/* Fond du couloir : portes */}
        <div className="flex flex-col items-center gap-3">
          <button
            type="button"
            data-cible
            onClick={onSuivante}
            disabled={estDerniere}
            className="flex h-56 w-32 flex-col items-center justify-center gap-2 rounded-t-full border-4 bg-black/40 text-white shadow-2xl transition hover:bg-black/60 focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-ring disabled:opacity-40 sm:h-72 sm:w-40"
            style={{ borderColor: c2 }}
          >
            <DoorOpenIcon className="size-8" aria-hidden />
            <span className="px-2 text-center text-sm font-semibold">
              {estDerniere ? 'Fin du couloir' : 'Section suivante'}
            </span>
          </button>
          {!estPremiere && (
            <button
              type="button"
              data-cible
              onClick={onPrecedente}
              className="inline-flex items-center gap-1 rounded-md bg-black/40 px-3 py-1.5 text-xs text-white hover:bg-black/60 focus-visible:outline-2 focus-visible:outline-ring"
            >
              <ArrowLeftIcon className="size-3" aria-hidden /> Revenir en arrière
            </button>
          )}
        </div>

        {/* Mur droit */}
        <section aria-label="Mur de droite" className="grid gap-6 [transform:rotateY(-25deg)]">
          {droite.map((o) => (
            <Tableau key={o.id} oeuvre={o} mur="droite" obtenue={cartes.includes(o.id)} onClick={onChoisirOeuvre} />
          ))}
        </section>
      </div>
    </div>
  );
}
