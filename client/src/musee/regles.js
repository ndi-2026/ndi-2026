// Règles du jeu, sans React : tirage de la roue, choix de la carte, recharge des jetons.
// Fonctions pures (aucun état caché) : faciles à tester (regles.test.js) et à régler dans musee.json.

export const RARETES = ['commune', 'rare', 'epique', 'legendaire'];

export const LIBELLES_RARETE = {
  commune: 'Commune',
  rare: 'Rare',
  epique: 'Épique',
  legendaire: 'Légendaire',
};

// Tire une rareté selon les probabilités { commune: 60, rare: 25, ... } (pas besoin que la somme fasse 100).
// `alea` est un nombre dans [0, 1) : Math.random() par défaut, fixé dans les tests.
export function tirerRarete(probabilites, alea = Math.random()) {
  const total = RARETES.reduce((s, r) => s + (probabilites[r] ?? 0), 0);
  let seuil = alea * total;
  for (const r of RARETES) {
    seuil -= probabilites[r] ?? 0;
    if (seuil < 0) return r;
  }
  return RARETES[0];
}

// Œuvres de cette rareté pas encore obtenues.
export function restantes(oeuvres, cartes, rarete) {
  const obtenues = new Set(cartes);
  return oeuvres.filter((o) => o.rarete === rarete && !obtenues.has(o.id));
}

// Si la rareté tirée est complète, on descend vers la rareté inférieure non complète la plus proche.
// Renvoie null si plus rien n'est disponible en dessous (le jeton est alors remboursé).
export function rareteDisponible(oeuvres, cartes, rarete) {
  for (let i = RARETES.indexOf(rarete); i >= 0; i--) {
    if (restantes(oeuvres, cartes, RARETES[i]).length > 0) return RARETES[i];
  }
  return null;
}

// Un tour de roue complet : rareté tirée, rareté réellement donnée, œuvre gagnée (ou null), doublon ou non.
// La carte est tirée parmi TOUTES les époques, pas seulement celles déjà visitées.
// doublons = true : n'importe quelle œuvre de la rareté (une carte déjà obtenue devient un doublon, revendable).
// doublons = false : seulement les cartes pas encore obtenues (rareté complète → rareté inférieure).
export function tourDeRoue(
  oeuvres,
  cartes,
  probabilites,
  { doublons = false } = {},
  alea1 = Math.random(),
  alea2 = Math.random(),
) {
  const tiree = tirerRarete(probabilites, alea1);
  const donnee = doublons ? rareteNonVide(oeuvres, tiree) : rareteDisponible(oeuvres, cartes, tiree);
  if (!donnee) return { tiree, donnee: null, oeuvre: null, doublon: false };
  const choix = doublons ? oeuvres.filter((o) => o.rarete === donnee) : restantes(oeuvres, cartes, donnee);
  const oeuvre = choix[Math.floor(alea2 * choix.length)];
  return { tiree, donnee, oeuvre, doublon: cartes.includes(oeuvre.id) };
}

// Rareté tirée, ou la plus proche en dessous qui contient au moins une œuvre.
function rareteNonVide(oeuvres, rarete) {
  for (let i = RARETES.indexOf(rarete); i >= 0; i--) {
    if (oeuvres.some((o) => o.rarete === RARETES[i])) return RARETES[i];
  }
  return null;
}

// Recharge : +1 jeton toutes les `rechargeSecondes`, plafonné à `jetonsMax`.
// `depuis` = date (ms) du dernier gain compté. Renvoie le nouveau nombre et la nouvelle date de référence.
export function recharger({ jetons, depuis }, { jetonsMax, rechargeSecondes }, maintenant = Date.now()) {
  if (jetons >= jetonsMax) return { jetons, depuis: maintenant };
  const pas = rechargeSecondes * 1000;
  const gagnes = Math.floor((maintenant - depuis) / pas);
  if (gagnes <= 0) return { jetons, depuis };
  const total = Math.min(jetonsMax, jetons + gagnes);
  return { jetons: total, depuis: total >= jetonsMax ? maintenant : depuis + gagnes * pas };
}

// Secondes avant le prochain jeton (null si plein).
export function secondesAvantJeton({ jetons, depuis }, { jetonsMax, rechargeSecondes }, maintenant = Date.now()) {
  if (jetons >= jetonsMax) return null;
  return Math.max(0, Math.ceil((depuis + rechargeSecondes * 1000 - maintenant) / 1000));
}
