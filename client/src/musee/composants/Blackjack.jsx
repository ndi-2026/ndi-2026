import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { compterMain, COULEURS_CARTE, creerPaquet, determinerIssue, estBlackjack, jouerCroupier } from '../blackjack.js';
import { LIBELLES_RARETE } from '../regles.js';
import { actions, oeuvres, reglesRoue, useMusee } from '../store.js';
import CartePopup from './CartePopup.jsx';
import Jetons from './Jetons.jsx';

const NOMS_RANGS = { A: 'as', V: 'valet', D: 'dame', R: 'roi' };

function CarteJeu({ carte, cachee = false }) {
  if (cachee) {
    return (
      <div
        role="img"
        aria-label="Carte face cachée"
        className="flex h-20 w-14 shrink-0 items-center justify-center rounded-lg border-2 border-[#c9a14a] bg-[#14392b] text-2xl text-[#e2c36e] shadow-md sm:h-24 sm:w-16"
      >
        ♠
      </div>
    );
  }

  const couleur = COULEURS_CARTE[carte.couleur];
  const nomRang = NOMS_RANGS[carte.rang] ?? carte.rang;
  return (
    <div
      role="img"
      aria-label={`${nomRang} de ${couleur.nom}`}
      className="flex h-20 w-14 shrink-0 flex-col justify-between rounded-lg border border-black/15 bg-[#f5f2ea] p-1.5 font-mono shadow-md sm:h-24 sm:w-16 sm:p-2"
      style={{ color: couleur.rouge ? '#b43232' : '#242320' }}
    >
      <span className="text-sm font-bold leading-none sm:text-base">{carte.rang}</span>
      <span className="self-center text-3xl leading-none sm:text-4xl">{carte.symbole}</span>
      <span className="rotate-180 self-end text-sm font-bold leading-none sm:text-base">{carte.rang}</span>
    </div>
  );
}

function scoreTexte(main) {
  if (main.length === 0) return '—';
  const { total, souple } = compterMain(main);
  return `${total}${souple ? ' souple' : ''}`;
}

export default function Blackjack() {
  const jetons = useMusee((s) => s.jetons);
  const jury = useMusee((s) => s.jury);
  const cartes = useMusee((s) => s.cartes);
  const reduire = useMusee((s) => s.reduireEffets);
  const tirageEnAttente = useMusee((s) => s.enAttente != null);
  const [paquet, setPaquet] = useState([]);
  const [mainJoueur, setMainJoueur] = useState([]);
  const [mainCroupier, setMainCroupier] = useState([]);
  const [phase, setPhase] = useState('repos');
  const [message, setMessage] = useState('Mise : 1 jeton · victoire : une carte · égalité : mise remboursée.');
  const [carteGagnee, setCarteGagnee] = useState(null);
  const collectionComplete = cartes.length >= oeuvres.length;
  const enManche = phase === 'joueur';
  const peutDistribuer = !enManche && !tirageEnAttente && !collectionComplete && (jury || jetons > 0);

  function terminer(issue, joueur, croupier, pioche) {
    setMainJoueur(joueur);
    setMainCroupier(croupier);
    setPaquet(pioche);
    setPhase('terminee');

    if (issue === 'victoire') {
      const recompense = actions.recompenserBlackjack();
      if (recompense?.oeuvre) {
        actions.validerTirage(recompense);
        setCarteGagnee(recompense.oeuvre);
        setMessage(
          `${estBlackjack(joueur) ? 'Blackjack !' : 'Gagné !'} Carte ${LIBELLES_RARETE[recompense.rarete].toLowerCase()} remportée.`,
        );
      } else {
        setMessage(recompense ? 'Gagné ! La collection est complète.' : 'Gagné, mais la récompense est indisponible.');
      }
      return;
    }

    if (issue === 'egalite') {
      actions.rembourserBlackjack();
      setMessage('Égalité : ta mise est rendue.');
    } else {
      setMessage('Perdu : le croupier remporte la manche, la mise est perdue.');
    }
  }

  function distribuer() {
    if (!peutDistribuer) return;
    if (!actions.miserBlackjack()) {
      setMessage(tirageEnAttente ? 'Une autre partie est déjà en cours.' : 'Il ne reste plus de jeton.');
      return;
    }

    const paquetNeuf = creerPaquet();
    const pioche = [...paquetNeuf];
    const joueur = [pioche.pop()];
    const croupier = [pioche.pop()];
    joueur.push(pioche.pop());
    croupier.push(pioche.pop());

    setCarteGagnee(null);
    setMainJoueur(joueur);
    setMainCroupier(croupier);
    setPaquet(pioche);
    setPhase('joueur');
    setMessage('À toi de jouer : tire une carte ou reste.');

    if (estBlackjack(joueur) || estBlackjack(croupier)) {
      terminer(determinerIssue(joueur, croupier), joueur, croupier, pioche);
    }
  }

  function tirer() {
    if (!enManche || paquet.length === 0) return;
    const pioche = paquet.slice(0, -1);
    const joueur = [...mainJoueur, paquet.at(-1)];
    setPaquet(pioche);
    setMainJoueur(joueur);

    if (compterMain(joueur).total > 21) {
      terminer('defaite', joueur, mainCroupier, pioche);
    } else if (compterMain(joueur).total === 21) {
      rester(joueur, pioche);
    }
  }

  function rester(joueur = mainJoueur, pioche = paquet) {
    if (!enManche) return;
    const resultatCroupier = jouerCroupier(pioche, mainCroupier);
    terminer(determinerIssue(joueur, resultatCroupier.main), joueur, resultatCroupier.main, resultatCroupier.paquet);
  }

  function renderMain(nom, main, montrerTout, scoreVisible = true) {
    return (
      <section className="flex min-h-0 min-w-0 flex-1 flex-col">
        <div className="mb-1 flex items-center justify-between font-mono text-xs uppercase tracking-wider sm:text-sm">
          <h3 className="m-0">{nom}</h3>
          <span className="text-[#e2c36e]">{scoreTexte(scoreVisible ? main : main.slice(0, 1))}</span>
        </div>
        <div className="flex min-h-24 flex-1 flex-nowrap items-center gap-2 overflow-x-auto">
          {main.map((c, i) => (
            <CarteJeu key={c.id} carte={c} cachee={!montrerTout && nom === 'Croupier' && i === 1} />
          ))}
          {main.length === 0 && <span className="font-mono text-xs opacity-50">En attente de la donne</span>}
        </div>
      </section>
    );
  }

  const afficherTout = phase !== 'joueur';
  const scoreCroupierVisible = afficherTout || mainCroupier.length === 0;

  return (
    <div className="mx-auto flex min-h-full w-full flex-1 flex-col gap-3">
      <div className="flex w-full shrink-0 items-center justify-between">
        <h2 className="titre-serif m-0 text-xl sm:text-2xl">Blackjack</h2>
        <Jetons className="rounded-sm bg-black/20 px-2 py-1" />
      </div>

      <div className="flex min-h-0 w-full flex-1 flex-col rounded-[18px] border border-[#c9a14a]/45 bg-[#14392b] p-3 shadow-[inset_0_0_50px_rgba(0,0,0,0.5)] sm:p-5">
        <div className="mb-3 flex shrink-0 items-center justify-between">
          <span className="border border-[#c9a14a]/70 bg-[#0f0f0e] px-4 py-1 font-mono text-[10px] tracking-[0.3em] text-[#e2c36e] sm:text-xs">
            BLACKJACK
          </span>
          <span className="font-mono text-[9px] opacity-70 sm:text-[10px]">LE CROUPIER RESTE À 17</span>
        </div>

        <div
          role="region"
          aria-label="Table de blackjack"
          className="flex min-h-0 flex-1 flex-col overflow-hidden rounded-xl border border-[#c9a14a]/30 bg-[#0d2b21] p-2"
          style={{ minHeight: '16.5rem' }}
        >
          {renderMain('Croupier', mainCroupier, afficherTout, scoreCroupierVisible)}
          <div className="border-t border-dashed border-white/15" />
          {renderMain('Ta main', mainJoueur, true)}
        </div>

        <div className="mt-3 flex shrink-0 flex-wrap justify-center gap-2">
          {enManche ? (
            <>
              <Button
                type="button"
                onClick={tirer}
                className="h-10 min-w-32 rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono text-[#0f0f0e] hover:bg-white"
              >
                Tirer
              </Button>
              <Button
                type="button"
                onClick={() => rester()}
                className="h-10 min-w-32 rounded-full border border-[#c9a14a] bg-[#c9a14a] font-mono text-[#0f0f0e] hover:bg-[#e2c36e]"
              >
                Rester
              </Button>
            </>
          ) : (
            <Button
              type="button"
              onClick={distribuer}
              disabled={!peutDistribuer}
              className="h-11 w-full max-w-sm rounded-full border border-[#6b5220] bg-[#ebe7de] font-mono tracking-wide text-[#0f0f0e] hover:bg-white"
            >
              {collectionComplete
                ? 'Collection complète'
                : phase === 'terminee'
                  ? 'Nouvelle partie · 1 jeton'
                  : tirageEnAttente
                    ? 'Une carte arrive…'
                    : jury
                      ? 'Distribuer'
                      : 'Distribuer · 1 jeton'}
            </Button>
          )}
        </div>

        <p className="m-0 mt-2 min-h-5 shrink-0 text-center font-mono text-[10px] opacity-80 sm:text-xs" role="status" aria-live="polite">
          {tirageEnAttente ? 'Une carte est déjà en cours de révélation.' : message}
        </p>
        <p className={cn('m-0 mt-1 shrink-0 text-center font-mono text-[9px] opacity-55', reduire && 'hidden')}>
          Une victoire donne une carte aux probabilités habituelles. Pas de partage ni de double mise.
        </p>
      </div>

      <CartePopup oeuvre={carteGagnee} onFermer={() => setCarteGagnee(null)} reduire={reduire} />
    </div>
  );
}
