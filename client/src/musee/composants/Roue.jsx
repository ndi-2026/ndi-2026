// <Roue /> : la roue de la fortune, composant autonome.
// Il ne dépend pas de la scène 3D : il lit/écrit le store (jetons, cartes) et le store émet
// 'carte-gagnee' / 'doublon'. On peut donc le poser n'importe où : page, tablette, overlay, <Html> de drei.
//
//   <Roue />            taille normale
//   <Roue compact />    version tablette
import { useState } from 'react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE, RARETES } from '../regles.js';
import { actions, oeuvres, reglesRoue, sections, useMusee } from '../store.js';
import Carte from './Carte.jsx';
import Jetons, { IconeJeton } from './Jetons.jsx';
import { COULEUR_RARETE } from './rarete.js';

// Secteurs : chaque rareté occupe une part proportionnelle à sa probabilité, répétée 3 fois (effet « casino »).
const REPETITIONS = 3;
const total = RARETES.reduce((s, r) => s + reglesRoue.probabilites[r], 0);
const SECTEURS = [];
{
  let angle = 0;
  for (let k = 0; k < REPETITIONS; k++) {
    for (const r of RARETES) {
      const taille = (reglesRoue.probabilites[r] / total) * (360 / REPETITIONS);
      SECTEURS.push({ rarete: r, debut: angle, fin: angle + taille });
      angle += taille;
    }
  }
}

const rad = (a) => ((a - 90) * Math.PI) / 180;
function arc(debut, fin, rayon = 92) {
  const [x1, y1] = [rayon * Math.cos(rad(debut)), rayon * Math.sin(rad(debut))];
  const [x2, y2] = [rayon * Math.cos(rad(fin)), rayon * Math.sin(rad(fin))];
  return `M0 0 L${x1} ${y1} A${rayon} ${rayon} 0 ${fin - debut > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
}

// Revendre un doublon contre des jetons (prix selon la rareté, musee.json > roue.prixRevente).
export function BoutonVendre({ id, size = 'sm', court = false }) {
  const n = useMusee((s) => s.doublons[id] ?? 0);
  const oeuvre = oeuvres.find((o) => o.id === id);
  const prix = reglesRoue.prixRevente?.[oeuvre.rarete] ?? 1;
  if (!n) return null;
  return (
    <Button
      size={size}
      variant="outline"
      className="shrink-0 font-mono"
      onClick={() => actions.vendreDoublon(id)}
      aria-label={`Revendre ${oeuvre.titre} contre ${prix} jeton${prix > 1 ? 's' : ''}`}
    >
      <IconeJeton />
      {court ? `+${prix}` : `Revendre · +${prix}`}
    </Button>
  );
}

export default function Roue({ compact = false, className }) {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const reduire = useMusee((s) => s.reduireEffets);
  const [rotation, setRotation] = useState(0);
  const [enCours, setEnCours] = useState(false);
  const [resultat, setResultat] = useState(null);

  const duree = reduire ? 300 : 4200;
  const peutJouer = !enCours && (jury || jetons > 0);

  function tourner() {
    const res = actions.tournerRoue();
    if (!res) return;
    if (!res.oeuvre) {
      toast('Toutes les cartes sont à vous. Jeton rendu.');
      return;
    }
    // On vise l'intérieur d'un secteur de la rareté tirée, sous l'index en haut.
    const choix = SECTEURS.filter((s) => s.rarete === res.tiree);
    const s = choix[Math.floor(Math.random() * choix.length)];
    const cible = s.debut + (s.fin - s.debut) * (0.2 + Math.random() * 0.6);
    const tours = reduire ? 1 : 7;
    const base = rotation - (rotation % 360);
    setRotation(base + tours * 360 + (360 - cible));
    setResultat(null);
    setEnCours(true);
    // Pas lié au montage du composant : si on range la tablette en plein tour, la carte est quand même gagnée.
    setTimeout(() => {
      actions.validerTirage(res);
      setResultat(res);
      setEnCours(false);
    }, duree);
  }

  const taille = compact ? 'size-52' : 'size-72';

  return (
    <div className={cn('flex flex-col items-center gap-5', className)}>
      <div className="flex w-full items-baseline justify-between gap-2 border-b border-current/20 pb-2">
        <h2 className={cn('titre-serif m-0', compact ? 'text-2xl' : 'text-3xl')}>La roue</h2>
        <Jetons />
      </div>

      <div className={cn('relative', taille)}>
        {/* index */}
        <svg viewBox="0 0 20 24" className="absolute -top-2 left-1/2 z-10 w-5 -translate-x-1/2" aria-hidden>
          <path d="M10 24 L1 4 Q10 -2 19 4 Z" fill="currentColor" />
        </svg>
        <svg
          viewBox="-100 -100 200 200"
          className="size-full"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${duree}ms cubic-bezier(0.12, 0.8, 0.18, 1)`,
          }}
          role="img"
          aria-label={`Roue : ${RARETES.map((r) => `${LIBELLES_RARETE[r]} ${reglesRoue.probabilites[r]} %`).join(', ')}`}
        >
          <circle r="99" fill="none" stroke="currentColor" strokeWidth="1.5" />
          {/* graduations */}
          {Array.from({ length: 72 }, (_, i) => (
            <line
              key={i}
              x1="0"
              y1={-99}
              x2="0"
              y2={i % 6 === 0 ? -93 : -96}
              stroke="currentColor"
              strokeWidth={i % 6 === 0 ? 1 : 0.5}
              transform={`rotate(${i * 5})`}
            />
          ))}
          {SECTEURS.map((s, i) => (
            <path
              key={i}
              d={arc(s.debut, s.fin)}
              fill={COULEUR_RARETE[s.rarete]}
              stroke="var(--background)"
              strokeWidth="1.2"
            />
          ))}
          <circle r="92" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        {/* moyeu fixe (ne tourne pas) */}
        <span
          aria-hidden
          className="absolute top-1/2 left-1/2 flex size-[22%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[1.5px] border-current bg-[var(--background)] font-mono text-sm"
        >
          46
        </span>
      </div>

      <Button size="lg" onClick={tourner} disabled={!peutJouer} className="min-w-48 font-mono tracking-wide">
        {enCours ? 'La roue tourne…' : jury ? 'Tourner' : 'Tourner · 1 jeton'}
      </Button>
      {!jury && jetons <= 0 && !enCours && (
        <p className="m-0 text-center text-sm opacity-70">
          Plus de jetons. La machine vous en redonne un chaque minute.
        </p>
      )}

      <dl className="m-0 grid w-full grid-cols-4 gap-px border border-current/20 text-center">
        {RARETES.map((r) => (
          <div key={r} className="grid gap-0.5 py-2">
            <dt className="etiquette text-[0.6rem]" style={{ color: COULEUR_RARETE[r] }}>
              {LIBELLES_RARETE[r]}
            </dt>
            <dd className="m-0 font-mono text-sm tabular-nums">{reglesRoue.probabilites[r]} %</dd>
          </div>
        ))}
      </dl>

      <div aria-live="polite" className="flex w-full flex-col items-center gap-3">
        {resultat && (
          <>
            <p className="etiquette m-0">
              {resultat.doublon ? 'Doublon : vous l’aviez déjà' : 'Nouvelle carte'}
              {resultat.donnee !== resultat.tiree && ` · ${LIBELLES_RARETE[resultat.tiree]} complète`}
            </p>
            <div className={cn(!reduire && 'animate-in fade-in zoom-in-90 duration-500')}>
              <Carte oeuvre={resultat.oeuvre} className={cn(compact && 'w-48', resultat.doublon && 'opacity-80')} />
            </div>
            {resultat.doublon ? (
              <BoutonVendre id={resultat.oeuvre.id} />
            ) : (
              <p className="m-0 max-w-64 text-center text-sm opacity-70">
                Description déverrouillée. Le tableau est en salle{' '}
                {sections.find((x) => x.id === resultat.oeuvre.sectionId)?.numero} (
                {sections.find((x) => x.id === resultat.oeuvre.sectionId)?.periode}).
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
