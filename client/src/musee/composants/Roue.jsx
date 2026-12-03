// <Roue /> : la roue de la fortune, composant autonome.
// Il ne dépend pas de la scène 3D : il lit/écrit le store (jetons, cartes) et le store émet
// 'carte-gagnee' / 'doublon'. On peut donc le poser n'importe où : page, tablette, overlay, <Html> de drei.
//
//   <Roue />            taille normale
//   <Roue compact />    version tablette
import { useState } from 'react';
import Robot from '../mascotte/Robot.jsx';
import { replique } from '../mascotte/mascotteApi.js';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE, RARETES } from '../regles.js';
import { actions, oeuvres, reglesRoue, sections, useMusee } from '../store.js';
import Carte from './Carte.jsx';
import Jetons, { IconeJeton } from './Jetons.jsx';
import { COULEUR_RARETE, NIVEAU_RARETE } from './rarete.js';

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
function arc(debut, fin, rayon = 84) {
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

// Pile de jetons dessinée (au plus 10 visibles).
function PileJetons({ n, jury }) {
  const visibles = jury ? 10 : Math.min(n, 10);
  return (
    <svg viewBox="0 0 28 44" className="h-11 w-7" aria-hidden>
      {Array.from({ length: visibles }, (_, i) => (
        <g key={i} transform={`translate(0 ${38 - i * 3.4})`}>
          <ellipse cx="14" cy="3" rx="12" ry="3.2" fill="#ebe7de" stroke="#0f0f0e" strokeWidth="0.8" />
          <path d="M5 1.2 h2 M21 1.2 h2 M13 0 h2" stroke="var(--signal)" strokeWidth="1.2" />
        </g>
      ))}
    </svg>
  );
}

// `cote` : le résultat s'affiche à droite de la table (salle de jeu plein écran) plutôt que dessous.
export default function Roue({ compact = false, cote = false, className }) {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const reduire = useMusee((s) => s.reduireEffets);
  const [rotation, setRotation] = useState(0);
  const [enCours, setEnCours] = useState(false);
  const [resultat, setResultat] = useState(null);
  const [parole, setParole] = useState(() => replique('croupier.attente'));
  const [paroleVide] = useState(() => replique('croupier.vide'));

  const duree = reduire ? 300 : 4200;
  const peutJouer = !enCours && (jury || jetons > 0);
  const vide = !jury && jetons <= 0 && !enCours;

  function tourner() {
    const res = actions.tournerRoue();
    if (!res) {
      setParole(replique('croupier.vide'));
      return;
    }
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
    setParole(replique('croupier.lance'));
    // Pas lié au montage du composant : si on range la tablette en plein tour, la carte est quand même gagnée.
    setTimeout(() => {
      actions.validerTirage(res);
      setResultat(res);
      setEnCours(false);
      setParole(replique(res.doublon ? 'croupier.doublon' : `croupier.${res.donnee}`));
    }, duree);
  }

  const taille = compact ? 'size-56' : 'size-72';
  const n = SECTEURS.length;

  return (
    <div
      className={cn(
        cote ? 'grid items-center gap-8 md:grid-cols-[minmax(0,26rem)_15rem]' : 'flex flex-col items-center gap-4',
        className,
      )}
    >
      <div className="flex w-full flex-col items-center gap-4">
        {/* Le croupier */}
        <div
          className={cn(
            'flex w-full items-end gap-3',
            enCours && !reduire && '[&>svg]:animate-[tremble_0.5s_ease-in-out_infinite]',
          )}
        >
          <Robot
            croupier
            parle={enCours}
            anime={!reduire}
            className={cn('shrink-0 text-[#ebe7de]', compact ? 'w-14' : 'w-20')}
          />
          <div className="relative min-w-0 flex-1 border border-current/20 bg-black/40 px-3 py-2 font-mono text-xs leading-relaxed text-[#ebe7de]">
            <span className="etiquette mb-0.5 block text-[10px] opacity-50">Unit-46 · croupier</span>
            <span aria-live="polite">{vide ? paroleVide : parole}</span>
            <span
              aria-hidden
              className="absolute -left-[7px] bottom-3 size-3 rotate-45 border-b border-l border-current/20 bg-[#141414]"
            />
          </div>
        </div>

        {/* La table */}
        <div
          className="relative grid w-full justify-items-center gap-4 rounded-[18px] border border-black/60 px-4 pt-5 pb-4 text-[#ebe7de] shadow-[inset_0_0_60px_rgba(0,0,0,0.55)]"
          style={{
            backgroundColor: '#14392b',
            backgroundImage:
              'radial-gradient(ellipse at 50% 40%, rgba(255,255,255,0.07), transparent 65%), repeating-linear-gradient(45deg, rgba(0,0,0,0.05) 0 2px, transparent 2px 4px)',
          }}
        >
          <div className="absolute top-3 right-3 left-3 flex items-start justify-between">
            <PileJetons n={jetons} jury={jury} />
            <Jetons className="rounded-sm bg-black/35 px-2 py-1" />
          </div>

          <div className={cn('pointer-events-none relative mt-6', taille)}>
            {/* index en laiton */}
            <svg
              viewBox="0 0 20 26"
              className="absolute -top-3 left-1/2 z-10 w-5 -translate-x-1/2 drop-shadow"
              aria-hidden
            >
              <path d="M10 26 L1 5 Q10 -2 19 5 Z" fill="#c9a14a" stroke="#6b5220" strokeWidth="1" />
            </svg>
            <svg
              viewBox="-100 -100 200 200"
              className="size-full drop-shadow-[0_10px_18px_rgba(0,0,0,0.55)]"
              style={{
                transform: `rotate(${rotation}deg)`,
                transition: `transform ${duree}ms cubic-bezier(0.12, 0.8, 0.18, 1)`,
              }}
              role="img"
              aria-label={`Roue : ${RARETES.map((r) => `${LIBELLES_RARETE[r]} ${reglesRoue.probabilites[r]} %`).join(', ')}`}
            >
              {/* jante en bois */}
              <circle r="99" fill="#2b1d13" />
              <circle r="99" fill="none" stroke="#4a3220" strokeWidth="2" />
              <circle r="90" fill="none" stroke="#c9a14a" strokeWidth="1.5" />
              {SECTEURS.map((s, i) => (
                <path
                  key={i}
                  d={arc(s.debut, s.fin)}
                  fill={COULEUR_RARETE[s.rarete]}
                  stroke="#1a120c"
                  strokeWidth="0.8"
                />
              ))}
              {/* clous en laiton sur la jante, à intervalles réguliers */}
              {Array.from({ length: 24 }, (_, i) => (
                <circle
                  key={i}
                  cx={94.5 * Math.cos(rad(i * 15))}
                  cy={94.5 * Math.sin(rad(i * 15))}
                  r="1.8"
                  fill="#e0c27a"
                />
              ))}
              {Array.from({ length: n }, (_, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                  x2={84 * Math.cos(rad(SECTEURS[i].debut))}
                  y2={84 * Math.sin(rad(SECTEURS[i].debut))}
                  stroke="#c9a14a"
                  strokeWidth="0.9"
                />
              ))}
              {/* pastilles de rareté dans chaque secteur */}
              {SECTEURS.map((s, i) => {
                const m = (s.debut + s.fin) / 2;
                return s.fin - s.debut > 6 ? (
                  <text
                    key={i}
                    x={66 * Math.cos(rad(m))}
                    y={66 * Math.sin(rad(m))}
                    textAnchor="middle"
                    dominantBaseline="central"
                    fontSize="7"
                    fontFamily="IBM Plex Mono, monospace"
                    fill="#0f0f0e"
                    opacity="0.75"
                    transform={`rotate(${m} ${66 * Math.cos(rad(m))} ${66 * Math.sin(rad(m))})`}
                  >
                    {'●'.repeat(NIVEAU_RARETE[s.rarete])}
                  </text>
                ) : null;
              })}
              <circle r="84" fill="none" stroke="#1a120c" strokeWidth="1.2" />
            </svg>
            {/* moyeu fixe en laiton (ne tourne pas) */}
            <span
              aria-hidden
              className="absolute top-1/2 left-1/2 flex size-[20%] -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-[#6b5220] font-mono text-sm text-[#2b1d13] shadow-md"
              style={{ background: 'radial-gradient(circle at 35% 30%, #f3dc9a, #c9a14a 60%, #8a6a2a)' }}
            >
              46
            </span>
          </div>

          <Button
            size="lg"
            onClick={tourner}
            disabled={!peutJouer}
            className="min-w-52 rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono tracking-wide text-[#0f0f0e] hover:bg-white"
          >
            {enCours ? 'Rien ne va plus…' : jury ? 'Lancer la roue' : 'Lancer · 1 jeton'}
          </Button>

          <dl className="m-0 grid w-full grid-cols-4 border-t border-white/15 pt-3 text-center">
            {RARETES.map((r) => (
              <div key={r} className="grid gap-0.5">
                <dt className="etiquette text-[0.6rem]" style={{ color: COULEUR_RARETE[r] }}>
                  {LIBELLES_RARETE[r]}
                </dt>
                <dd className="m-0 font-mono text-xs tabular-nums opacity-80">{reglesRoue.probabilites[r]} %</dd>
              </div>
            ))}
          </dl>
        </div>

        {vide && (
          <p className="m-0 text-center text-sm opacity-70">Plus de jetons : un nouveau arrive chaque minute.</p>
        )}
      </div>

      <div
        aria-live="polite"
        className={cn('flex w-full flex-col items-center gap-3', cote && 'min-h-[24rem] justify-center')}
      >
        {!resultat && cote && (
          <div className="etiquette flex aspect-[5/7] w-56 items-center justify-center rounded-md border border-dashed border-current/25 opacity-50">
            {enCours ? 'Tirage…' : 'Votre carte'}
          </div>
        )}
        {resultat && (
          <>
            <p className="etiquette m-0">
              {resultat.doublon ? 'Doublon : vous l’aviez déjà' : 'Nouvelle carte'}
              {resultat.donnee !== resultat.tiree && ` · ${LIBELLES_RARETE[resultat.tiree]} complète`}
            </p>
            <div className={cn(!reduire && 'animate-in fade-in slide-in-from-top-6 duration-500')}>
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
