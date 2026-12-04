// Règles du jeu, sans React : tirage de la roue, choix de la carte, recharge des jetons.
// Fonctions pures (aucun état caché) : faciles à tester (regles.test.js) et à régler dans musee.json.

// Les quatre raretés de la collection (légende de la roue, bilan).
export const RARETES = ['commune', 'rare', 'epique', 'legendaire'];
// Mythique : une seule carte, la Machine Fable Cronos 2.0 (salle finale). Hors collection (elle ne compte pas
// dans le total) et absente de la roue tant que le joueur n'a pas `seuilMythique` cartes de la collection.
export const MYTHIQUE = 'mythique';
export const TOUTES_RARETES = [...RARETES, MYTHIQUE];

export const LIBELLES_RARETE = {
  commune: 'Commune',
  rare: 'Rare',
  epique: 'Épique',
  legendaire: 'Légendaire',
  mythique: 'Mythique',
};

// Cartes de la collection obtenues (la mythique n'est pas comptée).
export function nbCollection(oeuvres, cartes) {
  const obtenues = new Set(cartes);
  return oeuvres.filter((o) => o.rarete !== MYTHIQUE && obtenues.has(o.id)).length;
}

// La mythique entre dans le pool quand le joueur a au moins `seuil` cartes de la collection.
export function mythiqueEnJeu(oeuvres, cartes, seuil = Infinity) {
  return nbCollection(oeuvres, cartes) >= seuil;
}

// Tire une rareté selon les probabilités { commune: 50, rare: 30, ... } (pas besoin que la somme fasse 100).
// Une rareté absente ou à 0 n'est jamais tirée. `alea` est dans [0, 1) : Math.random() par défaut, fixé dans les tests.
export function tirerRarete(probabilites, alea = Math.random()) {
  const enLice = TOUTES_RARETES.filter((r) => (probabilites[r] ?? 0) > 0);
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

// Raretés encore sur la roue : celles dont le pool n'est pas vide (la mythique seulement une fois le seuil atteint).
export function raretesEnJeu(oeuvres, cartes, seuilMythique = Infinity) {
  return TOUTES_RARETES.filter(
    (r) =>
      restantes(oeuvres, cartes, r).length > 0 && (r !== MYTHIQUE || mythiqueEnJeu(oeuvres, cartes, seuilMythique)),
  );
}

// Probabilités affichées et utilisées : celles de musee.json, sans les raretés dont le pool est vide.
// Les probabilités de base ne bougent jamais ; une rareté vide disparaît simplement de la roue.
export function probabilitesEnJeu(oeuvres, cartes, probabilites, seuilMythique = Infinity) {
  return Object.fromEntries(
    raretesEnJeu(oeuvres, cartes, seuilMythique)
      .filter((r) => (probabilites[r] ?? 0) > 0)
      .map((r) => [r, probabilites[r]]),
  );
}

// Un tour de roue : rareté tirée parmi celles encore en jeu, puis une carte de son pool.
// Pas de doublon : une carte obtenue sort du pool. Renvoie { rarete: null, oeuvre: null } si tout est obtenu.
// La carte est tirée parmi TOUTES les époques, pas seulement celles déjà visitées.
export function tourDeRoue(
  oeuvres,
  cartes,
  probabilites,
  alea1 = Math.random(),
  alea2 = Math.random(),
  seuilMythique = Infinity,
) {
  const rarete = tirerRarete(probabilitesEnJeu(oeuvres, cartes, probabilites, seuilMythique), alea1);
  if (!rarete) return { rarete: null, oeuvre: null };
  const pool = restantes(oeuvres, cartes, rarete);
  return { rarete, oeuvre: pool[Math.floor(alea2 * pool.length)] };
}

// Le croupier perd patience quand le joueur a plus de la moitié des cartes : modèle « nova-croupier-enerve »
// côté LLM, Unit-46 dessiné fâché et répliques écrites bougonnes.
export function croupierEnerve(cartes, oeuvres) {
  return nbCollection(oeuvres, cartes) > oeuvres.filter((o) => o.rarete !== MYTHIQUE).length / 2;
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
