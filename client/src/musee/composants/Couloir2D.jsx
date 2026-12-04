// PLACEHOLDER de la scène 3D (React Three Fiber, faite par l'équipe) : une vue 2D à plat, volontairement simple.
// Il a la MÊME interface que le futur couloir 3D, qui le remplacera dans pages/Musee.jsx :
//
//   <Couloir3D section={...} oeuvres={[...]} cartes={[...]} reduireEffets={bool}
//              onChoisirOeuvre={(oeuvre) => …} onSuivante={() => …} onPrecedente={() => …}
//              estPremiere={bool} estDerniere={bool} />
//
// section.style (musee.json) est pour la 3D : resolution, filtreRetro, palette, eclairage, decor.
// Ici on n'en utilise que la palette, pour distinguer les salles.
import { sections } from '../store.js';
import Cadre from './Cadre.jsx';

// Flèches : passer d'un tableau (ou de la porte) au suivant.
function naviguerAuClavier(e) {
  if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) return;
  const cibles = [...e.currentTarget.querySelectorAll('[data-cible]:not([disabled])')];
  const i = cibles.indexOf(document.activeElement);
  if (i === -1) return;
  e.preventDefault();
  const pas = e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? -1 : 1;
  cibles[(i + pas + cibles.length) % cibles.length].focus();
}

function Mur({ titre, oeuvres, cartes, onChoisirOeuvre }) {
  return (
    <section aria-label={titre} className="grid gap-3">
      <h2 className="etiquette m-0 opacity-70">{titre}</h2>
      <ul className="m-0 grid grid-cols-2 gap-5 p-0 @3xl:grid-cols-4">
        {oeuvres.map((o) => {
          const obtenue = cartes.includes(o.id);
          return (
            <li key={o.id} className="min-w-0 list-none">
              <button
                type="button"
                data-cible
                onClick={() => onChoisirOeuvre(o)}
                className="group grid w-full gap-2 text-left focus-visible:outline-none"
                aria-label={`${o.titre}, ${o.annee}${obtenue ? '' : ', description verrouillée'}`}
              >
                <span className="block border-[6px] border-[#2a221b] transition-[outline-color] outline-2 outline-offset-4 outline-transparent group-hover:outline-current/60 group-focus-visible:outline-current">
                  <Cadre oeuvre={o} className="aspect-[4/3]" />
                </span>
                <span className="flex items-baseline justify-between gap-2 font-mono text-[13px] leading-snug">
                  <span className="line-clamp-2">{o.titre}</span>
                  <span className="shrink-0 opacity-75">{obtenue ? o.annee : 'verrouillé'}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

export default function Couloir2D({
  section,
  oeuvres,
  cartes,
  onChoisirOeuvre,
  onSuivante,
  onPrecedente,
  estPremiere,
  estDerniere,
  verrouPorte = null, // « 21/28 » tant que la porte de la salle IX est fermée
}) {
  const suivante = sections[sections.findIndex((s) => s.id === section.id) + 1];
  const [, , c3] = section.style.palette;

  return (
    <div
      onKeyDown={naviguerAuClavier}
      className="@container min-h-0 flex-1 overflow-y-auto"
      style={{ background: `color-mix(in oklab, ${c3} 35%, #0f0f0e)` }}
    >
      <div className="mx-auto grid max-w-6xl gap-10 px-6 pt-8 pb-56 lg:pb-12">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-current/15 pb-5">
          <div>
            <p className="etiquette m-0 opacity-70">
              Salle {section.numero} · {section.periode}
            </p>
            <h2 className="titre-serif m-0 mt-1 text-4xl">{section.nom}</h2>
            <p className="m-0 mt-2 max-w-xl text-base leading-relaxed opacity-85">{section.texte}</p>
          </div>
          <p className="m-0 border border-dashed border-current/30 px-2.5 py-1 font-mono text-[11px] tracking-wider uppercase opacity-75">
            Aperçu 2D · la scène 3D arrive
          </p>
        </div>

        <Mur
          titre="Mur de gauche"
          oeuvres={oeuvres.filter((o) => o.mur === 'gauche')}
          cartes={cartes}
          onChoisirOeuvre={onChoisirOeuvre}
        />
        <Mur
          titre="Mur de droite"
          oeuvres={oeuvres.filter((o) => o.mur === 'droite')}
          cartes={cartes}
          onChoisirOeuvre={onChoisirOeuvre}
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-current/15 pt-6">
          {estPremiere ? (
            <span />
          ) : (
            <button
              type="button"
              data-cible
              onClick={onPrecedente}
              className="border border-current/30 px-4 py-2.5 font-mono text-xs tracking-wider uppercase hover:bg-current/10 focus-visible:outline-2 focus-visible:outline-current"
            >
              ← Salle précédente
            </button>
          )}
          <button
            type="button"
            data-cible
            onClick={onSuivante}
            className="bg-[#ebe7de] px-5 py-2.5 font-mono text-xs tracking-wider text-[#0f0f0e] uppercase hover:bg-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#ebe7de]"
            aria-label={
              estDerniere ? 'Porte vers la salle IX, après 2046' : `Porte vers la salle ${suivante?.numero}, ${suivante?.periode}`
            }
          >
            {estDerniere
              ? verrouPorte
                ? `Porte verrouillée · ${verrouPorte}`
                : 'Porte · Salle IX →'
              : `Porte · Salle ${suivante?.numero} · ${suivante?.periode} →`}
          </button>
        </div>
      </div>
    </div>
  );
}
