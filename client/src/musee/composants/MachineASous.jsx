import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Crown } from 'lucide-react';
import { LIBELLES_RARETE, probabilitesEnJeu, RARETES } from '../regles.js';
import { actions, oeuvres, reglesRoue, useMusee } from '../store.js';
import CartePopup from './CartePopup.jsx';
import Jetons from './Jetons.jsx';
import { COULEUR_RARETE } from './rarete.js';

const SYMBOLES = {
  cercle: { dessin: '●', couleur: 'var(--commune)' },
  diamant: { dessin: '◆', couleur: 'var(--rare)' },
  etoile: { dessin: '✦', couleur: 'var(--epique)' },
  legendaire: { icone: Crown, couleur: 'var(--legendaire)' },
};
const LIBELLES_SYMBOLES = {
  cercle: 'commun',
  diamant: 'rare',
  etoile: 'épique',
  legendaire: 'légendaire',
};
const FACES_ROULEAU = ['cercle', 'diamant', 'etoile', 'legendaire', 'cercle', 'etoile', 'diamant', 'legendaire'];

const COMBINAISONS = {
  commune: ['cercle', 'diamant', 'etoile'],
  rare: ['diamant', 'diamant', 'cercle'],
  epique: ['etoile', 'etoile', 'etoile'],
  legendaire: ['legendaire', 'legendaire', 'legendaire'],
};

function Symbole({ id, petit = false }) {
  const { dessin, icone: Icone, couleur } = SYMBOLES[id];
  const taille = petit ? 'size-3' : 'size-14 sm:size-20 md:size-24';
  const dimensions = petit
    ? {}
    : {
        width: 'clamp(2rem, 8svh, 5rem)',
        height: 'clamp(2rem, 8svh, 5rem)',
        fontSize: 'clamp(2rem, 8svh, 5rem)',
      };
  return Icone ? (
    <Icone
      aria-hidden="true"
      className={cn(taille, 'shrink-0')}
      style={{ color: couleur, ...dimensions }}
      strokeWidth={2.5}
    />
  ) : (
    <span
      aria-hidden="true"
      className={cn(taille, 'inline-flex shrink-0 items-center justify-center font-mono font-bold', !petit && 'text-5xl sm:text-6xl md:text-7xl')}
      style={{ color: couleur, ...dimensions }}
    >
      {dessin}
    </span>
  );
}

export default function MachineASous() {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const cartes = useMusee((s) => s.cartes);
  const reduire = useMusee((s) => s.reduireEffets);
  const tirageEnAttente = useMusee((s) => s.enAttente != null);
  const [symboles, setSymboles] = useState(['cercle', 'etoile', 'diamant']);
  const [rouleaux, setRouleaux] = useState([false, false, false]);
  const [enCours, setEnCours] = useState(false);
  const [message, setMessage] = useState('1 jeton par lancer · mêmes chances que la roue.');
  const [carte, setCarte] = useState(null);
  const probas = probabilitesEnJeu(oeuvres, cartes, reglesRoue.probabilites);
  const complete = Object.keys(probas).length === 0;
  const peutJouer = !enCours && !tirageEnAttente && !complete && (jury || jetons > 0);

  function lancer() {
    if (!peutJouer) return;
    const resultat = actions.tirerMachine();
    if (!resultat?.oeuvre) {
      setMessage(resultat ? 'La collection est complète.' : 'Il ne reste plus de jeton.');
      return;
    }

    const combinaison = COMBINAISONS[resultat.rarete];
    const delais = reduire ? [400, 800, 1200] : [850, 1650, 2450];
    setEnCours(true);
    setMessage('Les rouleaux tournent…');
    setRouleaux([true, true, true]);

    combinaison.forEach((symbole, index) => {
      window.setTimeout(() => {
        setSymboles((anciens) => anciens.map((ancien, i) => (i === index ? symbole : ancien)));
        setRouleaux((anciens) => anciens.map((roule, i) => (i === index ? false : roule)));
        if (index === combinaison.length - 1) {
          actions.validerTirage(resultat);
          setEnCours(false);
          setMessage(`Gagné : ${LIBELLES_RARETE[resultat.rarete]} !`);
          setCarte(resultat.oeuvre);
        }
      }, delais[index]);
    });
  }

  return (
    <div className="mx-auto flex min-h-full w-full flex-1 flex-col gap-3">
      <div className="flex w-full shrink-0 items-center justify-between">
        <div>
          <h2 className="titre-serif m-0 text-xl sm:text-2xl">Machine à sous</h2>
        </div>
        <Jetons className="rounded-sm bg-black/20 px-2 py-1" />
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col rounded-[18px] border border-[#c9a14a]/45 bg-[#14392b] p-3 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] sm:p-5">
        <div className="mb-2 flex shrink-0 justify-center">
          <span className="border border-[#c9a14a]/70 bg-[#0f0f0e] px-4 py-1 font-mono text-[10px] tracking-[0.3em] text-[#e2c36e] shadow-[0_0_18px_rgba(201,161,74,0.22)] sm:text-xs">
            JACKPOT
          </span>
        </div>

        <div
          role="img"
          aria-label={
            rouleaux.some(Boolean)
              ? 'Rouleaux en mouvement'
              : `Rouleaux : ${symboles.map((id) => LIBELLES_SYMBOLES[id]).join(', ')}`
          }
          className="grid min-h-24 flex-1 grid-cols-3 gap-1.5 rounded-xl border-4 border-[#6b5220] bg-[#2b1d13] p-1 shadow-[inset_0_3px_8px_rgba(0,0,0,0.75)] sm:gap-2 sm:p-2"
          style={{ minHeight: 'clamp(8rem, 38svh, 24rem)' }}
        >
          {symboles.map((id, index) => (
            <div
              key={index}
              className="machine-rouleau relative flex min-h-20 items-center justify-center overflow-hidden rounded-md border border-black/30 bg-[#ebe7de] shadow-[inset_0_2px_8px_rgba(0,0,0,0.22)]"
              style={{ '--rayon-rouleau': 'clamp(4rem, 19svh, 11rem)' }}
            >
              {rouleaux[index] ? (
                <>
                  <div
                    className="machine-rouleau__cylindre machine-rouleau__cylindre--rotation"
                    style={{ '--duree-rotation': reduire ? '900ms' : '520ms' }}
                  >
                    {FACES_ROULEAU.map((symbole, face) => (
                      <div
                        key={`${symbole}-${face}`}
                        className="machine-rouleau__face"
                        style={{ '--angle-face': `${face * (360 / FACES_ROULEAU.length)}deg` }}
                      >
                        <Symbole id={symbole} />
                      </div>
                    ))}
                  </div>
                  <div className="machine-rouleau__reflet" aria-hidden="true" />
                </>
              ) : (
                <Symbole id={id} />
              )}
            </div>
          ))}
        </div>

        <div className="mt-2 grid shrink-0 grid-cols-2 gap-1.5 sm:grid-cols-4">
          {RARETES.map((rarete) => (
            <div
              key={rarete}
              className={cn('flex flex-col items-center rounded bg-black/25 px-1 py-1', !(rarete in probas) && 'opacity-40')}
            >
              <span className="font-mono text-[10px] sm:text-xs" style={{ color: COULEUR_RARETE[rarete] }}>
                {LIBELLES_RARETE[rarete]}
              </span>
              <span aria-label={`${LIBELLES_RARETE[rarete]} : combinaison gagnante`} className="flex items-center gap-0.5">
                {COMBINAISONS[rarete].map((symbole, i) => (
                  <Symbole key={`${symbole}-${i}`} id={symbole} petit />
                ))}
              </span>
            </div>
          ))}
        </div>

        <Button
          size="lg"
          onClick={lancer}
          disabled={!peutJouer}
          className="mt-3 h-11 w-full max-w-sm shrink-0 self-center rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono tracking-wide text-[#0f0f0e] hover:bg-white"
        >
          {complete
            ? 'Collection complète'
            : enCours
              ? 'Ça tourne…'
              : tirageEnAttente
                ? 'Une carte arrive…'
                : jury
                  ? 'Lancer les rouleaux'
                  : 'Jouer · 1 jeton'}
        </Button>
        <p className="m-0 mt-2 shrink-0 text-center font-mono text-[10px] opacity-80 sm:text-xs" role="status" aria-live="polite">
          {enCours
            ? message
            : tirageEnAttente
              ? 'Un autre tirage est déjà en cours.'
              : !jury && jetons <= 0
                ? 'Un jeton revient chaque minute.'
                : message}
        </p>
      </div>

      <CartePopup oeuvre={carte} onFermer={() => setCarte(null)} reduire={reduire} />
    </div>
  );
}
