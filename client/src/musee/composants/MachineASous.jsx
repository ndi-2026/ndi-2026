// <MachineASous /> : même tirage et même coût que la roue (1 jeton, mêmes probabilités, pas de doublon),
// seule l'animation change. Le tirage est fait AVANT l'animation ; les rouleaux s'arrêtent ensuite un par un
// sur la combinaison de la rareté tirée, puis la carte s'ouvre en plein écran.
// <MachineASous croupier /> : Unit-46 derrière la table ; il parle au lancer, pas au résultat.
import { useState } from 'react';
import { Crown, Hourglass } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { annonceCroupier } from '../mascotte/mascotteApi.js';
import { jouer } from '../son/effets.js';
import { LIBELLES_RARETE, MYTHIQUE, RARETES, TOUTES_RARETES } from '../regles.js';
import { actions, probabilitesRoue, useMusee } from '../store.js';
import CartePopup from './CartePopup.jsx';
import { COULEUR_RARETE } from './rarete.js';
import TableCasino, { BOUTON_CASINO } from './TableCasino.jsx';

// Un symbole par rareté. La couronne est une icône, les autres des caractères.
const SYMBOLES = {
  cercle: { dessin: '●', couleur: 'var(--commune)', nom: 'cercle' },
  diamant: { dessin: '◆', couleur: 'var(--rare)', nom: 'diamant' },
  etoile: { dessin: '✦', couleur: 'var(--epique)', nom: 'étoile' },
  couronne: { Icone: Crown, couleur: 'var(--legendaire)', nom: 'couronne' },
  sablier: { Icone: Hourglass, couleur: 'var(--mythique)', nom: 'sablier' },
};

// Combinaison affichée pour chaque rareté tirée.
const COMBINAISONS = {
  commune: ['cercle', 'diamant', 'etoile'],
  rare: ['diamant', 'diamant', 'cercle'],
  epique: ['etoile', 'etoile', 'etoile'],
  legendaire: ['couronne', 'couronne', 'couronne'],
  mythique: ['sablier', 'sablier', 'sablier'], // Fable Cronos
};

// Faces qui défilent pendant la rotation (cylindre 3D, styles .machine-rouleau dans index.css).
const FACES_ROULEAU = ['cercle', 'diamant', 'etoile', 'couronne', 'cercle', 'etoile', 'diamant', 'couronne'];

// Arrêt des rouleaux, l'un après l'autre (ms après le lancer).
const ARRETS = [850, 1650, 2450];
const ARRETS_REDUITS = [400, 800, 1200];

function Symbole({ id, petit = false }) {
  const { dessin, Icone, couleur } = SYMBOLES[id];
  // Grand : la taille suit la hauteur de l'écran (comme les rouleaux).
  const taille = petit ? '0.75rem' : 'clamp(2rem, 8svh, 5rem)';
  const style = { color: couleur, width: taille, height: taille, fontSize: taille };
  return Icone ? (
    <Icone aria-hidden className="shrink-0" style={style} strokeWidth={2.5} />
  ) : (
    <span
      aria-hidden
      className="inline-flex shrink-0 items-center justify-center font-mono leading-none font-bold"
      style={style}
    >
      {dessin}
    </span>
  );
}

function Rouleau({ symbole, tourne, reduire }) {
  return (
    <div
      className="machine-rouleau relative flex items-center justify-center overflow-hidden rounded-md border border-black/30 bg-[#ebe7de] shadow-[inset_0_2px_8px_rgba(0,0,0,0.22)]"
      style={{ '--rayon-rouleau': 'clamp(4rem, 19svh, 11rem)' }}
    >
      {tourne ? (
        <>
          <div
            className="machine-rouleau__cylindre machine-rouleau__cylindre--rotation"
            style={{ '--duree-rotation': reduire ? '900ms' : '520ms' }}
          >
            {FACES_ROULEAU.map((face, i) => (
              <div
                key={i}
                className="machine-rouleau__face"
                style={{ '--angle-face': `${i * (360 / FACES_ROULEAU.length)}deg` }}
              >
                <Symbole id={face} />
              </div>
            ))}
          </div>
          <div className="machine-rouleau__reflet" aria-hidden />
        </>
      ) : (
        <span className={cn('flex', !reduire && 'anim-arret')}>
          <Symbole id={symbole} />
        </span>
      )}
    </div>
  );
}

export default function MachineASous({ croupier = false }) {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const cartes = useMusee((s) => s.cartes);
  const reduire = useMusee((s) => s.reduireEffets);
  const tirageEnAttente = useMusee((s) => s.enAttente != null);
  const [symboles, setSymboles] = useState(['cercle', 'etoile', 'diamant']);
  const [tournent, setTournent] = useState([false, false, false]);
  const [enCours, setEnCours] = useState(false);
  const [gain, setGain] = useState(null); // rareté de la dernière carte gagnée
  const [carte, setCarte] = useState(null);

  const probas = probabilitesRoue(cartes);
  const complete = Object.keys(probas).length === 0;
  const sansJeton = !jury && jetons <= 0;
  const peutJouer = !enCours && !tirageEnAttente && !complete && !sansJeton;

  function lancer() {
    if (!peutJouer) return;
    const resultat = actions.tirerMachine();
    if (!resultat?.oeuvre) return;

    setEnCours(true);
    setGain(null);
    setTournent([true, true, true]);
    annonceCroupier('tour', 'machine');
    jouer('levier');
    const roulement = setInterval(() => jouer('rouleau'), 70);

    // Pas lié au montage du composant : la carte est gagnée même si on quitte la table en plein tirage.
    const arrets = reduire ? ARRETS_REDUITS : ARRETS;
    COMBINAISONS[resultat.rarete].forEach((symbole, rouleau) => {
      setTimeout(() => {
        jouer('arret');
        if (rouleau === arrets.length - 1) clearInterval(roulement);
        setSymboles((s) => s.map((ancien, i) => (i === rouleau ? symbole : ancien)));
        setTournent((t) => t.map((tourne, i) => (i === rouleau ? false : tourne)));
        if (rouleau === arrets.length - 1) {
          actions.validerTirage(resultat);
          setEnCours(false);
          setGain(resultat.rarete);
          // On laisse voir la combinaison avant d'ouvrir la carte.
          setTimeout(() => setCarte(resultat.oeuvre), reduire ? 400 : 1300);
        }
      }, arrets[rouleau]);
    });
  }

  const libelleBouton = complete
    ? 'Collection complète'
    : enCours
      ? 'Ça tourne…'
      : tirageEnAttente
        ? 'Une carte arrive…'
        : jury
          ? 'Lancer les rouleaux'
          : 'Jouer · 1 jeton';

  const statut = enCours
    ? 'Les rouleaux tournent…'
    : tirageEnAttente
      ? 'Un autre tirage est déjà en cours.'
      : complete
        ? 'Toutes les cartes sont à vous.'
        : sansJeton
          ? 'Plus de jetons : un nouveau arrive chaque minute.'
          : gain
            ? `Gagné : carte ${LIBELLES_RARETE[gain].toLowerCase()}.`
            : '1 jeton par lancer, mêmes chances qu’à la roue.';

  return (
    <TableCasino titre="Jackpot" croupier={croupier}>
      {/* Chenillard d'ampoules au-dessus des rouleaux, qui s'emballe pendant le tirage. */}
      <div aria-hidden className={cn('flex shrink-0 justify-between px-2', enCours && 'ampoules--vite')}>
        {Array.from({ length: 14 }, (_, i) => (
          <span
            key={i}
            className={cn('size-1.5 rounded-full bg-[#ffd76a] shadow-[0_0_6px_#ffd76a]', !reduire && 'ampoule')}
            style={{ '--i': i % 4 }}
          />
        ))}
      </div>
      <div
        role="img"
        aria-label={
          tournent.some(Boolean)
            ? 'Rouleaux en mouvement'
            : `Rouleaux : ${symboles.map((id) => SYMBOLES[id].nom).join(', ')}`
        }
        className="grid flex-1 grid-cols-3 gap-1.5 rounded-xl border-4 border-[#6b5220] bg-[#2b1d13] p-1 shadow-[inset_0_3px_8px_rgba(0,0,0,0.75)] sm:gap-2 sm:p-2"
        style={{ minHeight: 'clamp(8rem, 38svh, 24rem)' }}
      >
        {symboles.map((id, i) => (
          <Rouleau key={i} symbole={id} tourne={tournent[i]} reduire={reduire} />
        ))}
      </div>

      {/* Table des gains : la combinaison de chaque rareté. Une rareté épuisée est grisée. */}
      <dl
        className={cn(
          'm-0 grid shrink-0 gap-1 rounded-md bg-black/30 p-1.5 text-center',
          MYTHIQUE in probas ? 'grid-cols-5' : 'grid-cols-4',
        )}
      >
        {(MYTHIQUE in probas ? TOUTES_RARETES : RARETES).map((rarete) => (
          <div
            key={rarete}
            className={cn(
              'grid justify-items-center gap-1 rounded',
              !(rarete in probas) && 'opacity-40',
              gain === rarete && 'bg-white/10',
              gain === rarete && !reduire && 'anim-gain',
            )}
          >
            <dt className="etiquette text-[0.7rem]" style={{ color: COULEUR_RARETE[rarete] }}>
              {LIBELLES_RARETE[rarete]}
            </dt>
            <dd className="m-0 flex items-center gap-0.5">
              <span className="sr-only">{COMBINAISONS[rarete].map((id) => SYMBOLES[id].nom).join(', ')}</span>
              {COMBINAISONS[rarete].map((id, i) => (
                <Symbole key={i} id={id} petit />
              ))}
            </dd>
          </div>
        ))}
      </dl>

      <Button
        size="lg"
        data-son="aucun"
        onClick={lancer}
        disabled={!peutJouer}
        className={cn(BOUTON_CASINO, 'w-full max-w-sm self-center')}
      >
        {libelleBouton}
      </Button>
      <p role="status" aria-live="polite" className="m-0 text-center font-mono text-xs opacity-85">
        <span key={statut} className={cn('inline-block', !reduire && 'anim-fondu')}>
          {statut}
        </span>
      </p>

      <CartePopup oeuvre={carte} onFermer={() => setCarte(null)} reduire={reduire} />
    </TableCasino>
  );
}
