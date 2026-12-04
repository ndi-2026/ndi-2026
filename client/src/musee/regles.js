// Règles du jeu, sans React : tirage de la roue, choix de la carte, recharge des jetons.
// Fonctions pures (aucun état caché) : faciles à tester (regles.test.js) et à régler dans musee.json.

export const RARETES = ['commune', 'rare', 'epique', 'legendaire'];

export const LIBELLES_RARETE = {
  commune: 'Commune',
  rare: 'Rare',
  epique: 'Épique',
  legendaire: 'Légendaire',
};

// Tire une rareté selon les probabilités { commune: 50, rare: 30, ... } (pas besoin que la somme fasse 100).
// Une rareté absente ou à 0 n'est jamais tirée. `alea` est dans [0, 1) : Math.random() par défaut, fixé dans les tests.
export function tirerRarete(probabilites, alea = Math.random()) {
  const enLice = RARETES.filter((r) => (probabilites[r] ?? 0) > 0);
  const total = enLice.reduce((s, r) => s + probabilites[r], 0);
  let seuil = alea * total;
  for (const r of enLice) {
    seuil -= probabilites[r];
    if (seuil < 0) return r;
  }
  return enLice.at(-1) ?? null;
}

// Œuvres de cette rareté pas encore obtenues (le « pool » de la rareté).
export function restantes(oeuvres, cartes, rarete) {
  const obtenues = new Set(cartes);
  return oeuvres.filter((o) => o.rarete === rarete && !obtenues.has(o.id));
}

// Raretés encore sur la roue : celles dont le pool n'est pas vide.
export function raretesEnJeu(oeuvres, cartes) {
  return RARETES.filter((r) => restantes(oeuvres, cartes, r).length > 0);
}

// Probabilités affichées et utilisées : celles de musee.json, sans les raretés dont le pool est vide.
// Les probabilités de base ne bougent jamais ; une rareté vide disparaît simplement de la roue.
export function probabilitesEnJeu(oeuvres, cartes, probabilites) {
  return Object.fromEntries(raretesEnJeu(oeuvres, cartes).map((r) => [r, probabilites[r] ?? 0]));
}

// Un tour de roue : rareté tirée parmi celles encore en jeu, puis une carte de son pool.
// Pas de doublon : une carte obtenue sort du pool. Renvoie { rarete: null, oeuvre: null } si tout est obtenu.
// La carte est tirée parmi TOUTES les époques, pas seulement celles déjà visitées.
export function tourDeRoue(oeuvres, cartes, probabilites, alea1 = Math.random(), alea2 = Math.random()) {
  const rarete = tirerRarete(probabilitesEnJeu(oeuvres, cartes, probabilites), alea1);
  if (!rarete) return { rarete: null, oeuvre: null };
  const pool = restantes(oeuvres, cartes, rarete);
  return { rarete, oeuvre: pool[Math.floor(alea2 * pool.length)] };
}

// Le croupier perd patience quand le joueur a plus de la moitié des cartes : modèle « nova-croupier-enerve »
// côté LLM, Unit-46 dessiné fâché et répliques écrites bougonnes.
export function croupierEnerve(cartes, oeuvres) {
  return cartes.length > oeuvres.length / 2;
}

// Recharge : +1 jeton toutes les `rechargeSecondes`, plafonné à `jetonsMax`.
// `depuis` = date (ms) du dernier gain compté. Renvoie le nouveau nombre et la nouvelle date de référence.
// Plein : rien ne change (le chrono repart au premier jeton dépensé, voir actions.tournerRoue).
export function recharger({ jetons, depuis }, { jetonsMax, rechargeSecondes }, maintenant = Date.now()) {
  if (jetons >= jetonsMax) return { jetons, depuis };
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

// Humeur d'Unit-46 selon la part des cartes obtenues : 0 (moins d'un quart, chaleureux) → 3 (plus des trois quarts,
// hostile), 4 = collection complète (il chasse le joueur). Indice dans repliques.croupierPaliers et guidePaliers.
export const PALIER_COMPLET = 4;
export function palierCartes(cartes, oeuvres) {
  const total = oeuvres.length;
  const obtenues = oeuvres.filter((o) => cartes.includes(o.id)).length;
  if (total > 0 && obtenues >= total) return PALIER_COMPLET;
  return Math.min(3, Math.floor((obtenues / Math.max(1, total)) * 4));
}
