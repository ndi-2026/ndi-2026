export const COULEURS_CARTE = {
  pique: { nom: 'pique', symbole: '♠', rouge: false },
  coeur: { nom: 'cœur', symbole: '♥', rouge: true },
  carreau: { nom: 'carreau', symbole: '♦', rouge: true },
  trefle: { nom: 'trèfle', symbole: '♣', rouge: false },
};

const RANGS = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'V', 'D', 'R'];
const FIGURES = new Set(['V', 'D', 'R']);

export function creerPaquet(alea = Math.random) {
  const paquet = Object.entries(COULEURS_CARTE).flatMap(([couleur, details]) =>
    RANGS.map((rang) => ({
      id: `${rang}-${couleur}`,
      rang,
      couleur,
      symbole: details.symbole,
      rouge: details.rouge,
    })),
  );

  for (let i = paquet.length - 1; i > 0; i--) {
    const j = Math.floor(alea() * (i + 1));
    [paquet[i], paquet[j]] = [paquet[j], paquet[i]];
  }
  return paquet;
}

export function compterMain(main) {
  let total = 0;
  let as = 0;

  for (const carte of main) {
    if (carte.rang === 'A') {
      total += 11;
      as++;
    } else {
      total += FIGURES.has(carte.rang) ? 10 : Number(carte.rang);
    }
  }

  while (total > 21 && as > 0) {
    total -= 10;
    as--;
  }

  return { total, souple: as > 0 };
}

export function estBlackjack(main) {
  return main.length === 2 && compterMain(main).total === 21;
}

export function determinerIssue(joueur, croupier) {
  const totalJoueur = compterMain(joueur).total;
  const totalCroupier = compterMain(croupier).total;
  const blackjackJoueur = estBlackjack(joueur);
  const blackjackCroupier = estBlackjack(croupier);

  if (blackjackJoueur || blackjackCroupier) {
    if (blackjackJoueur && blackjackCroupier) return 'egalite';
    return blackjackJoueur ? 'victoire' : 'defaite';
  }
  if (totalJoueur > 21) return 'defaite';
  if (totalCroupier > 21 || totalJoueur > totalCroupier) return 'victoire';
  if (totalJoueur === totalCroupier) return 'egalite';
  return 'defaite';
}

export function jouerCroupier(paquet, main) {
  const reste = [...paquet];
  const cartes = [...main];

  while (reste.length > 0 && compterMain(cartes).total < 17) {
    cartes.push(reste.pop());
  }

  return { paquet: reste, main: cartes };
}
