// <Blackjack /> : une main contre le croupier (règles dans blackjack.js, le croupier reste à 17).
// Mise : 1 jeton à la donne. Victoire : une carte du musée, tirée aux probabilités de la roue (sans second jeton).
// Égalité : la mise est rendue. Défaite : la mise est perdue. Pas de partage ni de double mise.
// <Blackjack croupier /> : Unit-46 derrière la table ; il parle à la donne, pas au résultat.
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { annonceCroupier } from '../mascotte/mascotteApi.js';
import {
  compterMain,
  COULEURS_CARTE,
  creerPaquet,
  determinerIssue,
  estBlackjack,
  jouerCroupier,
} from '../blackjack.js';
import { LIBELLES_RARETE } from '../regles.js';
import { actions, oeuvres, useMusee } from '../store.js';
import CartePopup from './CartePopup.jsx';
import TableCasino, { BOUTON_CASINO, BOUTON_LAITON, LAITON, LAITON_CLAIR, TAPIS } from './TableCasino.jsx';

const NOMS_RANGS = { A: 'as', V: 'valet', D: 'dame', R: 'roi' };
const CARTE = 'flex h-20 w-14 shrink-0 rounded-lg shadow-md sm:h-24 sm:w-16';

function CarteJeu({ carte, cachee = false }) {
  if (cachee) {
    return (
      <div
        role="img"
        aria-label="Carte face cachée"
        className={cn(CARTE, 'items-center justify-center border-2 text-2xl')}
        style={{ backgroundColor: TAPIS, borderColor: LAITON, color: LAITON_CLAIR }}
      >
        <span aria-hidden>♠</span>
      </div>
    );
  }
  const couleur = COULEURS_CARTE[carte.couleur];
  return (
    <div
      role="img"
      aria-label={`${NOMS_RANGS[carte.rang] ?? carte.rang} de ${couleur.nom}`}
      className={cn(CARTE, 'flex-col justify-between border border-black/15 bg-[#f5f2ea] p-1.5 font-mono sm:p-2')}
      style={{ color: couleur.rouge ? '#b43232' : '#242320' }}
    >
      <span aria-hidden className="text-sm leading-none font-bold sm:text-base">
        {carte.rang}
      </span>
      <span aria-hidden className="self-center text-3xl leading-none sm:text-4xl">
        {carte.symbole}
      </span>
      <span aria-hidden className="rotate-180 self-end text-sm leading-none font-bold sm:text-base">
        {carte.rang}
      </span>
    </div>
  );
}

// Une main posée sur la table, avec son total. cacherDeuxieme : la carte cachée du croupier pendant le tour du joueur
// (seul le total de la carte visible est alors affiché).
function Main({ titre, cartes, cacherDeuxieme = false }) {
  const visibles = cacherDeuxieme ? cartes.slice(0, 1) : cartes;
  let total = '—';
  if (visibles.length) {
    const { total: t, souple } = compterMain(visibles);
    total = `${t}${souple ? ' souple' : ''}`;
  }
  return (
    <section aria-label={titre} className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex items-center justify-between font-mono text-xs tracking-wider uppercase sm:text-sm">
        <h3 className="m-0 text-[length:inherit] font-normal">{titre}</h3>
        <span style={{ color: LAITON_CLAIR }}>{total}</span>
      </div>
      <div className="flex min-h-20 flex-1 items-center gap-2 overflow-x-auto sm:min-h-24">
        {cartes.map((c, i) => (
          <CarteJeu key={c.id} carte={c} cachee={cacherDeuxieme && i === 1} />
        ))}
        {cartes.length === 0 && <span className="font-mono text-xs opacity-50">En attente de la donne</span>}
      </div>
    </section>
  );
}

export default function Blackjack({ croupier = false }) {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const cartes = useMusee((s) => s.cartes);
  const reduire = useMusee((s) => s.reduireEffets);
  const tirageEnAttente = useMusee((s) => s.enAttente != null);
  const [paquet, setPaquet] = useState([]);
  const [mainJoueur, setMainJoueur] = useState([]);
  const [mainCroupier, setMainCroupier] = useState([]);
  const [phase, setPhase] = useState('repos'); // 'repos' | 'joueur' (le joueur tire ou reste) | 'terminee'
  const [message, setMessage] = useState('Mise : 1 jeton. Victoire : une carte. Égalité : mise rendue.');
  const [carteGagnee, setCarteGagnee] = useState(null);

  const collectionComplete = cartes.length >= oeuvres.length;
  const enManche = phase === 'joueur';
  const sansJeton = !jury && jetons <= 0;
  const peutDistribuer = !enManche && !tirageEnAttente && !collectionComplete && !sansJeton;

  function terminer(issue, joueur, mainDuCroupier, pioche) {
    setMainJoueur(joueur);
    setMainCroupier(mainDuCroupier);
    setPaquet(pioche);
    setPhase('terminee');

    if (issue === 'egalite') {
      actions.rembourserBlackjack();
      setMessage('Égalité : ta mise est rendue.');
      return;
    }
    if (issue === 'defaite') {
      setMessage('Perdu : le croupier remporte la manche, la mise est perdue.');
      return;
    }
    // Victoire : une carte tirée comme à la roue, sans second jeton.
    const recompense = actions.recompenserBlackjack();
    if (!recompense?.oeuvre) {
      setMessage(
        recompense ? 'Gagné ! La collection est déjà complète.' : 'Gagné, mais la récompense est indisponible.',
      );
      return;
    }
    actions.validerTirage(recompense);
    setCarteGagnee(recompense.oeuvre);
    const rarete = LIBELLES_RARETE[recompense.rarete].toLowerCase();
    setMessage(`${estBlackjack(joueur) ? 'Blackjack !' : 'Gagné !'} Carte ${rarete} remportée.`);
  }

  function distribuer() {
    if (!peutDistribuer) return;
    if (!actions.miserBlackjack()) {
      setMessage(tirageEnAttente ? 'Une autre partie est déjà en cours.' : 'Il ne reste plus de jeton.');
      return;
    }
    annonceCroupier('tour', 'blackjack');

    // Donne : joueur, croupier, joueur, croupier.
    const pioche = creerPaquet();
    const joueur = [pioche.pop()];
    const mainDuCroupier = [pioche.pop()];
    joueur.push(pioche.pop());
    mainDuCroupier.push(pioche.pop());

    setCarteGagnee(null);
    setMainJoueur(joueur);
    setMainCroupier(mainDuCroupier);
    setPaquet(pioche);
    setPhase('joueur');
    setMessage('À toi de jouer : tire une carte ou reste.');

    // Un blackjack d'entrée (d'un côté ou de l'autre) règle la manche tout de suite.
    if (estBlackjack(joueur) || estBlackjack(mainDuCroupier)) {
      terminer(determinerIssue(joueur, mainDuCroupier), joueur, mainDuCroupier, pioche);
    }
  }

  function tirer() {
    if (!enManche || paquet.length === 0) return;
    const pioche = paquet.slice(0, -1);
    const joueur = [...mainJoueur, paquet.at(-1)];
    setPaquet(pioche);
    setMainJoueur(joueur);

    const total = compterMain(joueur).total;
    if (total > 21) terminer('defaite', joueur, mainCroupier, pioche);
    else if (total === 21) rester(joueur, pioche); // 21 : on ne peut pas faire mieux, le croupier joue
  }

  function rester(joueur = mainJoueur, pioche = paquet) {
    if (!enManche) return;
    const tour = jouerCroupier(pioche, mainCroupier);
    terminer(determinerIssue(joueur, tour.main), joueur, tour.main, tour.paquet);
  }

  const libelleDonne = collectionComplete
    ? 'Collection complète'
    : tirageEnAttente
      ? 'Une carte arrive…'
      : jury
        ? phase === 'terminee'
          ? 'Nouvelle main'
          : 'Distribuer'
        : phase === 'terminee'
          ? 'Nouvelle main · 1 jeton'
          : 'Distribuer · 1 jeton';

  const statut = tirageEnAttente
    ? 'Une carte est déjà en cours de révélation.'
    : !enManche && sansJeton && !collectionComplete
      ? 'Plus de jetons : un nouveau arrive chaque minute.'
      : message;

  return (
    <TableCasino
      titre="Blackjack"
      detail="Le croupier reste à 17. Pas de partage ni de double mise."
      croupier={croupier}
    >
      <div
        role="region"
        aria-label="Table de blackjack"
        className="flex flex-1 flex-col gap-2 rounded-xl border bg-[#0d2b21] p-2"
        style={{ borderColor: `${LAITON}4d` }}
      >
        <Main titre="Croupier" cartes={mainCroupier} cacherDeuxieme={enManche} />
        <div className="border-t border-dashed border-white/15" />
        <Main titre="Ta main" cartes={mainJoueur} />
      </div>

      {enManche ? (
        <div className="flex flex-wrap justify-center gap-2">
          <Button type="button" onClick={tirer} className={cn(BOUTON_CASINO, 'min-w-32')}>
            Tirer
          </Button>
          <Button type="button" onClick={() => rester()} className={cn(BOUTON_LAITON, 'min-w-32')}>
            Rester
          </Button>
        </div>
      ) : (
        <Button
          type="button"
          size="lg"
          onClick={distribuer}
          disabled={!peutDistribuer}
          className={cn(BOUTON_CASINO, 'w-full max-w-sm self-center')}
        >
          {libelleDonne}
        </Button>
      )}
      <p role="status" aria-live="polite" className="m-0 min-h-5 text-center font-mono text-xs opacity-85">
        {statut}
      </p>

      <CartePopup oeuvre={carteGagnee} onFermer={() => setCarteGagnee(null)} reduire={reduire} />
    </TableCasino>
  );
}
