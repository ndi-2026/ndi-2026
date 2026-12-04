// <Roue /> : la roue de la fortune, composant autonome (table de casino, sans le croupier).
// Il lit/écrit le store (jetons, cartes) ; Unit-46 écrit dans le chat au lancer, pas au résultat.
// On peut le poser n'importe où : écran titre, tablette, overlay, <Html> de drei.
//
//   <Roue />            taille normale
//   <Roue compact />    version tablette
//   <Roue croupier />   Unit-46 en croupier, debout derrière la table (le tapis cache le bas du robot)
//
// Règles (regles.js) : probabilités fixes, pas de doublon. Une rareté dont toutes les cartes sont obtenues
// disparaît de la roue. La carte gagnée s'ouvre en plein écran (CartePopup).
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { annonceCroupier, repliqueCroupier, useStatutMascotte } from '../mascotte/mascotteApi.js';
import Robot from '../mascotte/Robot.jsx';
import { jouer } from '../son/effets.js';
import { croupierEnerve, LIBELLES_RARETE, MYTHIQUE, RARETES, TOUTES_RARETES } from '../regles.js';
import { actions, oeuvres, probabilitesRoue, reglesRoue, useMusee } from '../store.js';
import CartePopup from './CartePopup.jsx';
import Jetons from './Jetons.jsx';
import { COULEUR_RARETE, NIVEAU_RARETE } from './rarete.js';

// Secteurs : chaque rareté en jeu occupe une part proportionnelle à sa probabilité, répétée 3 fois (effet « casino »).
const REPETITIONS = 3;
function secteurs(probabilites) {
  const enJeu = TOUTES_RARETES.filter((r) => probabilites[r] > 0);
  const total = enJeu.reduce((s, r) => s + probabilites[r], 0);
  const liste = [];
  let angle = 0;
  for (let k = 0; k < REPETITIONS; k++) {
    for (const r of enJeu) {
      const taille = (probabilites[r] / total) * (360 / REPETITIONS);
      liste.push({ rarete: r, debut: angle, fin: angle + taille });
      angle += taille;
    }
  }
  return liste;
}

const rad = (a) => ((a - 90) * Math.PI) / 180;
function arc(debut, fin, rayon = 84) {
  if (fin - debut >= 359.99)
    return `M0 ${-rayon} A${rayon} ${rayon} 0 1 1 0 ${rayon} A${rayon} ${rayon} 0 1 1 0 ${-rayon} Z`;
  const [x1, y1] = [rayon * Math.cos(rad(debut)), rayon * Math.sin(rad(debut))];
  const [x2, y2] = [rayon * Math.cos(rad(fin)), rayon * Math.sin(rad(fin))];
  return `M0 0 L${x1} ${y1} A${rayon} ${rayon} 0 ${fin - debut > 180 ? 1 : 0} 1 ${x2} ${y2} Z`;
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

// Ralentissement de la roue (cubic-bezier CSS de la rotation).
const COURBE = [0.12, 0.8, 0.18, 1];

// Instants (s) où un clou (24, tous les 15°) passe sous l'index pendant un tour : on inverse la courbe pour savoir
// quand la roue franchit chaque multiple de 15°. Les tics sont programmés d'avance sur l'horloge audio : ils
// ralentissent avec la roue et tombent juste, même quand le navigateur affiche peu d'images par seconde.
function instantsDesClous(depart, arrivee, duree) {
  const [x1, y1, x2, y2] = COURBE;
  const bezier = (s, a, b) => 3 * a * s * (1 - s) ** 2 + 3 * b * s * s * (1 - s) + s ** 3;
  const instants = [];
  let dernier = -1;
  for (let clou = Math.floor(depart / 15) + 1; clou * 15 <= arrivee; clou++) {
    const avancee = (clou * 15 - depart) / (arrivee - depart);
    let bas = 0;
    let haut = 1;
    for (let i = 0; i < 24; i++) {
      const milieu = (bas + haut) / 2;
      if (bezier(milieu, y1, y2) < avancee) bas = milieu;
      else haut = milieu;
    }
    const t = bezier((bas + haut) / 2, x1, x2) * duree;
    if (t - dernier >= 0.03) {
      instants.push(t); // au plus un tic toutes les 30 ms : au début, la roue file trop vite pour les entendre tous
      dernier = t;
    }
  }
  return instants;
}

export default function Roue({ compact = false, croupier = false, className }) {
  const { ecrit } = useStatutMascotte();
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const reduire = useMusee((s) => s.reduireEffets);
  const cartes = useMusee((s) => s.cartes);
  const tirageEnAttente = useMusee((s) => s.enAttente != null);
  const [rotation, setRotation] = useState(0);
  const [enCours, setEnCours] = useState(false);
  const [carte, setCarte] = useState(null);
  // La roue garde son dessin pendant le tour ; elle se redessine (rareté vide retirée) une fois la carte gagnée.
  const [cartesDessin, setCartesDessin] = useState(null);

  const probas = useMemo(() => probabilitesRoue(cartesDessin ?? cartes), [cartes, cartesDessin]);
  // La mythique (Fable Cronos) n'apparaît dans la légende qu'une fois sur la roue.
  const legende = MYTHIQUE in probas ? TOUTES_RARETES : RARETES;
  const SECTEURS = useMemo(() => secteurs(probas), [probas]);
  const complete = SECTEURS.length === 0;

  const duree = reduire ? 300 : 4200;
  // Après l'arrêt de la roue, on laisse le temps de voir où elle s'est arrêtée avant d'ouvrir la carte.
  const pause = reduire ? 400 : 1500;
  const peutJouer = !enCours && !tirageEnAttente && !complete && (jury || jetons > 0);
  const vide = !jury && jetons <= 0 && !enCours && !tirageEnAttente && !complete;

  function tourner() {
    const res = actions.tournerRoue();
    if (!res) {
      actions.messageMascotte(repliqueCroupier('vide'), 'croupier');
      return;
    }
    if (!res.oeuvre) return;
    // On vise l'intérieur d'un secteur de la rareté tirée, sous l'index en haut.
    const choix = SECTEURS.filter((s) => s.rarete === res.rarete);
    const s = choix[Math.floor(Math.random() * choix.length)];
    const cible = s.debut + (s.fin - s.debut) * (0.2 + Math.random() * 0.6);
    const tours = reduire ? 1 : 7;
    const base = rotation - (rotation % 360);
    const arrivee = base + tours * 360 + (360 - cible);
    instantsDesClous(rotation, arrivee, duree / 1000).forEach((t) => jouer('tic', t));
    setCartesDessin(cartes);
    setRotation(arrivee);
    setEnCours(true);
    annonceCroupier('tour'); // « Rien ne va plus » du LLM, ou réplique écrite s'il tarde
    // Pas lié au montage du composant : si on range la tablette en plein tour, la carte est quand même gagnée.
    setTimeout(() => {
      actions.validerTirage(res); // pas de message au résultat : la carte parle d'elle-même
      setEnCours(false);
      setCarte(res.oeuvre);
    }, duree + pause);
  }

  function fermerCarte() {
    setCarte(null);
    setCartesDessin(null);
    setRotation((r) => r - (r % 360)); // la roue redessinée repart d'un angle propre
  }

  const taille = compact ? 'size-56' : 'size-72';

  return (
    <div className={cn('flex w-full flex-col items-center gap-3', className)}>
      {croupier && (
        <Robot
          croupier
          vivant
          cliquable
          enervee={croupierEnerve(cartes, oeuvres)}
          parle={ecrit > 0}
          anime={!reduire}
          className="-mb-14 w-32"
        />
      )}
      <div
        className="raretes-nuit relative z-[1] grid w-full justify-items-center gap-4 rounded-[18px] border border-black/60 px-4 pt-5 pb-4 text-[#ebe7de] shadow-[inset_0_0_60px_rgba(0,0,0,0.55)]"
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
          {/* Ampoules fixes autour de la roue : chenillard lent au repos, qui s'emballe pendant le tour. */}
          <svg
            viewBox="-100 -100 200 200"
            className={cn('absolute -inset-[9%] size-[118%]', enCours && 'ampoules--vite')}
            aria-hidden
          >
            {Array.from({ length: 20 }, (_, i) => (
              <circle
                key={i}
                cx={96 * Math.cos(rad(i * 18))}
                cy={96 * Math.sin(rad(i * 18))}
                r="2.6"
                fill="#ffd76a"
                className={cn(!reduire && 'ampoule')}
                style={{ '--i': i % 4 }}
              />
            ))}
          </svg>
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
              transition: enCours ? `transform ${duree}ms cubic-bezier(${COURBE})` : 'none',
            }}
            role="img"
            aria-label={
              complete
                ? 'Roue vide : toutes les cartes sont obtenues'
                : `Roue : ${Object.entries(probas)
                    .map(([r, p]) => `${LIBELLES_RARETE[r]} ${p} %`)
                    .join(', ')}`
            }
          >
            {/* jante en bois */}
            <circle r="99" fill="#2b1d13" />
            <circle r="99" fill="none" stroke="#4a3220" strokeWidth="2" />
            <circle r="90" fill="none" stroke="#c9a14a" strokeWidth="1.5" />
            <circle r="84" fill="#1d2b24" />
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
            {SECTEURS.length > 1 &&
              SECTEURS.map((s, i) => (
                <line
                  key={i}
                  x1="0"
                  y1="0"
                  x2={84 * Math.cos(rad(s.debut))}
                  y2={84 * Math.sin(rad(s.debut))}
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
          data-son="aucun"
          onClick={tourner}
          disabled={!peutJouer}
          className="min-w-52 rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono tracking-wide text-[#0f0f0e] transition-[transform,background-color] duration-150 hover:-translate-y-px hover:bg-white active:translate-y-0 active:scale-95"
        >
          {complete
            ? 'Collection complète'
            : enCours
              ? 'Rien ne va plus…'
              : tirageEnAttente
                ? 'Une carte arrive…'
                : jury
                  ? 'Lancer la roue'
                  : 'Lancer · 1 jeton'}
        </Button>

        {/* Probabilités fixes ; une rareté épuisée est barrée (elle n'est plus sur la roue).
            Fond assombri sous les petits libellés colorés : contraste ≥ 5:1. */}
        <dl
          className={cn(
            'm-0 grid w-full rounded-md bg-black/30 py-2 text-center',
            legende.length > 4 ? 'grid-cols-5' : 'grid-cols-4',
          )}
        >
          {legende.map((r) => {
            const epuisee = !(r in probas);
            return (
              <div key={r} className={cn('grid gap-0.5', epuisee && 'opacity-40')}>
                <dt className="etiquette text-[0.7rem]" style={{ color: COULEUR_RARETE[r] }}>
                  {LIBELLES_RARETE[r]}
                </dt>
                <dd className={cn('m-0 font-mono text-xs tabular-nums opacity-80', epuisee && 'line-through')}>
                  {reglesRoue.probabilites[r]} %
                </dd>
              </div>
            );
          })}
        </dl>
      </div>

      {vide && <p className="m-0 text-center text-sm opacity-85">Plus de jetons : un nouveau arrive chaque minute.</p>}
      {complete && <p className="m-0 text-center text-sm opacity-85">Toutes les cartes sont à vous.</p>}

      <CartePopup oeuvre={carte} onFermer={fermerCarte} reduire={reduire} />
    </div>
  );
}
