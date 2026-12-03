// <Roue /> : la roue de la fortune, composant autonome.
// Il ne dépend pas de la scène 3D : il lit/écrit le store (jetons, cartes) et le store émet
// 'carte-gagnee'. On peut donc le poser n'importe où : page, tablette, overlay, <Html> de drei.
//
//   <Roue />            taille normale
//   <Roue compact />    version tablette
import { useRef, useState } from 'react';
import { CoinsIcon, SparklesIcon } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE, RARETES } from '../regles.js';
import { actions, oeuvres, reglesRoue, useMusee } from '../store.js';
import Carte from './Carte.jsx';
import Jetons from './Jetons.jsx';
import { COULEURS_RARETE } from './rarete.js';

// Secteurs de la roue : chaque rareté occupe une part proportionnelle à sa probabilité,
// répétée 2 fois pour que la roue paraisse plus « casino ».
const REPETITIONS = 2;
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

function arc(debut, fin, rayon = 100) {
  const rad = (a) => ((a - 90) * Math.PI) / 180;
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
      className="shrink-0"
      onClick={() => actions.vendreDoublon(id)}
      aria-label={`Revendre ${oeuvre.titre} contre ${prix} jeton${prix > 1 ? 's' : ''}`}
    >
      <CoinsIcon /> {court ? `+${prix}` : `Revendre · +${prix} jeton${prix > 1 ? 's' : ''}`}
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
  const annonce = useRef(null);

  const duree = reduire ? 400 : 4200;
  const peutJouer = !enCours && (jury || jetons > 0);

  function tourner() {
    const res = actions.tournerRoue();
    if (!res) return;
    if (!res.oeuvre) {
      toast('Vous avez déjà toutes les cartes. Jeton remboursé.');
      return;
    }
    // On vise le milieu (± un peu) d'un secteur de la rareté tirée, sous le pointeur en haut.
    const choix = SECTEURS.filter((s) => s.rarete === res.tiree);
    const s = choix[Math.floor(Math.random() * choix.length)];
    const cible = s.debut + (s.fin - s.debut) * (0.25 + Math.random() * 0.5);
    const tours = reduire ? 1 : 6;
    const base = rotation - (rotation % 360);
    setRotation(base + tours * 360 + (360 - cible));
    setResultat(null);
    setEnCours(true);
    // Pas lié au montage du composant : si on ferme la tablette en plein tour, la carte est quand même gagnée.
    setTimeout(() => {
      actions.validerTirage(res);
      setResultat(res);
      setEnCours(false);
    }, duree);
  }

  const taille = compact ? 'size-48' : 'size-64 sm:size-72';

  return (
    <div className={cn('flex flex-col items-center gap-4', className)}>
      <div className="flex w-full items-center justify-between gap-2">
        <h2 className={cn('m-0 font-semibold', compact ? 'text-base' : 'text-xl')}>La roue</h2>
        <Jetons />
      </div>

      <div className={cn('relative', taille)}>
        {/* pointeur */}
        <div
          aria-hidden
          className="absolute -top-1 left-1/2 z-10 size-0 -translate-x-1/2 border-x-[10px] border-t-[16px] border-x-transparent border-t-foreground"
        />
        <svg
          viewBox="-105 -105 210 210"
          className="size-full drop-shadow-lg"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: `transform ${duree}ms cubic-bezier(0.15, 0.85, 0.2, 1)`,
          }}
          role="img"
          aria-label={`Roue : ${RARETES.map((r) => `${LIBELLES_RARETE[r]} ${reglesRoue.probabilites[r]} %`).join(', ')}`}
        >
          <circle r="104" fill="var(--foreground)" />
          {SECTEURS.map((s, i) => (
            <path
              key={i}
              d={arc(s.debut, s.fin)}
              fill={COULEURS_RARETE[s.rarete].fond}
              stroke="var(--background)"
              strokeWidth="1"
            />
          ))}
          <circle r="14" fill="var(--background)" stroke="var(--foreground)" strokeWidth="2" />
        </svg>
      </div>

      <Button size={compact ? 'default' : 'lg'} onClick={tourner} disabled={!peutJouer} className="min-w-40">
        <SparklesIcon />
        {enCours ? 'Ça tourne…' : jury ? 'Tourner (jury)' : 'Tourner · 1 jeton'}
      </Button>
      {!jury && jetons <= 0 && !enCours && (
        <p className="m-0 text-center text-sm text-muted-foreground">Plus de jetons. Revenez dans un instant.</p>
      )}

      <ul
        className="m-0 flex flex-wrap justify-center gap-x-3 gap-y-1 p-0 text-xs text-muted-foreground"
        aria-label="Probabilités"
      >
        {RARETES.map((r) => (
          <li key={r} className="flex list-none items-center gap-1">
            <span className="size-2.5 rounded-full" style={{ background: COULEURS_RARETE[r].fond }} aria-hidden />
            {LIBELLES_RARETE[r]} {reglesRoue.probabilites[r]} %
          </li>
        ))}
      </ul>

      <div ref={annonce} aria-live="polite" className="flex flex-col items-center gap-2">
        {resultat && (
          <>
            {resultat.donnee !== resultat.tiree && (
              <p className="m-0 text-center text-xs text-muted-foreground">
                Toutes les cartes {LIBELLES_RARETE[resultat.tiree].toLowerCase()}s sont déjà à vous : voici une carte{' '}
                {LIBELLES_RARETE[resultat.donnee].toLowerCase()}.
              </p>
            )}
            {resultat.doublon ? (
              <div className="grid justify-items-center gap-2">
                <p className="m-0 text-sm font-medium">Doublon ! Vous l'aviez déjà.</p>
                <BoutonVendre id={resultat.oeuvre.id} />
              </div>
            ) : (
              <p className="m-0 text-sm font-medium">Carte obtenue !</p>
            )}
            <Carte
              oeuvre={resultat.oeuvre}
              className={cn(!reduire && 'animate-in zoom-in-75 fade-in duration-500', compact && 'w-48')}
            />
          </>
        )}
      </div>
    </div>
  );
}
