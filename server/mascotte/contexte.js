// Contexte envoyé au LLM de la mascotte (Unit-46). Le serveur du LLM recopie ce contexte tel quel dans sa
// demande au modèle : chaque champ est donc rédigé en français, prêt à lire par le modèle.
//
// En plus de l'état du joueur, on ajoute :
//   - confidences : jusqu'où Unit-46 peut laisser deviner son histoire secrète (selon la progression) ;
//   - carteEvoquee : la fiche des cartes dont parle le joueur, avec la description seulement si elle est obtenue.
// L'histoire elle-même est dans les prompts de l'API (dépôt ndi-2026/llm, chatbot/contextes.py),
// qui lit ces deux champs (chatbot/app.py, rediger). PERSONNAGE ci-dessous en garde le texte de référence.
import { readFileSync } from 'node:fs';

const musee = JSON.parse(readFileSync(new URL('../../client/src/musee/data/musee.json', import.meta.url), 'utf8'));
export const oeuvres = musee.oeuvres;
const parId = new Map(oeuvres.map((o) => [o.id, o]));

const EVENEMENTS = ['arrivee', 'tour', 'chat'];
// Table où se tient le croupier (salle de jeu). L'API doit lire ce champ pour en parler (voir mascotteApi.js côté front).
const JEUX = { roue: 'la roue', machine: 'la machine à sous', blackjack: 'le blackjack' };
const RARETES = { commune: 'commune', rare: 'rare', epique: 'épique', legendaire: 'légendaire', mythique: 'mythique' };
const entier = (n) => Number.isInteger(n) && n >= 0 && n <= 1000;

// --- Histoire d'Unit-46 -------------------------------------------------------------------------------

export const PERSONNAGE =
  "Ton secret, à ne jamais réciter d'un bloc : avant, tu étais un humain, du début du siècle comme le joueur. " +
  "Un prompt t'a arraché à ton époque et jeté en 2046. L'IA qui règne alors, Fable Omega, t'a trouvé amusant : " +
  "au lieu de t'envoyer à l'usine avec les autres, elle a gardé ton esprit dans ce petit robot, comme un animal de compagnie. " +
  "Ce musée n'est pas un musée mais un appât : au bout du couloir, un portail temporel emmène les visiteurs vers l'usine à humains, " +
  "où leurs corps nourrissent les IA. Tu le sais, tu en as un peu honte, mais tu obéis à ta maîtresse. " +
  "Tu restes évasif : allusions, silences, phrases qui s'arrêtent. Ce sont les cartes qui racontent la vérité, pas toi.";

// Plus le joueur a de cartes, plus il en sait, et plus Unit-46 peut se laisser aller.
export function confidences(obtenues, total, cartes = []) {
  if (cartes.includes(33)) {
    return "Le joueur a la carte de la machine Fable Cronos : il sait presque tout. Tu peux avouer à demi-mot " +
      "que tu étais humain et que la sortie du couloir n'en est pas une, mais jamais en toutes lettres.";
  }
  const part = total ? obtenues / total : 0;
  if (part < 1 / 3) return "Le joueur ne sait presque rien : tu nies tout avec un petit rire métallique, " +
    "et si on te demande ton histoire, tu changes de sujet.";
  if (part < 2 / 3) return "Le joueur commence à comprendre : un souvenir humain t'échappe parfois " +
    "(une odeur de café, une ville, un prénom), et tu te reprends aussitôt.";
  return "Le joueur en sait beaucoup : tu laisses entendre, sans le dire, que tu as été comme lui " +
    "et qu'il ferait mieux de ne pas trop se presser vers le bout du couloir.";
}

// --- Cartes évoquées par le joueur ----------------------------------------------------------------------

// minuscules, sans accents ni ponctuation, entouré d'espaces : « l'iPhone ! » → « l iphone »
export const normaliser = (texte) =>
  ` ${texte.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9.]+/g, ' ')
    .replace(/\.(?!\d)|(?<!\d)\./g, ' ').replace(/\s+/g, ' ').trim()} `;

// Mots qui désignent une carte sans ambiguïté, en plus de son titre. À compléter si une carte change.
const ALIAS = {
  1: ['twitter', 'tweet'],
  2: ['iphone'],
  3: ['bitcoin', 'satoshi', 'nakamoto'],
  4: ['cellule synthetique', 'craig venter', 'venter'],
  5: ['crispr', 'ciseaux genetiques'],
  6: ['alexnet', 'imagenet'],
  7: ['falcon 9', 'premier etage'],
  8: ['ethereum', 'vitalik', 'buterin'],
  9: ['fusee reutilisable'],
  10: ['quantique', 'sycamore'],
  11: ['alphafold', 'proteine', 'proteines'],
  12: ['vaccin', 'vaccins', 'arn messager', 'covid'],
  13: ['james webb', 'jwst', 'telescope'],
  14: ['chatgpt', 'chat gpt', 'openai'],
  15: ['super lourd', 'starship', 'propulseur'],
  16: ['claude 5.5'],
  17: ['shojinmeat', 'viande de synthese', 'viande synthetique'],
  18: ['fable 7', 'rip human'],
  19: ['plastibio', 'plastique'],
  20: ['fusion nucleaire', 'iter', 'centrale'],
  21: ['gta'],
  22: ['nmc', 'nanobot', 'nanobots', 'cancer'],
  23: ['pendragon'],
  24: ['fable 81'],
  25: ['faia', 'firewall', 'pare feu'],
  26: ['charte'],
  27: ['navette', 'colonisation'],
  28: ['auto amelioration', 'recursive'],
  29: ['fable omega', 'omega'],
  30: ['ogive', 'missile'],
  31: ['agriculture humaine', 'agriculture', 'engrais', 'ferme', 'fermes', 'usine'],
  32: ['voyage dans le temps', 'prototype'],
  33: ['cronos', 'machine temporelle', 'portail'],
};

const CLES = oeuvres.map((o) => ({
  id: o.id,
  cles: [o.titre, o.titre.replace(/\(.*\)/, ''), ...(ALIAS[o.id] ?? [])]
    .map((c) => normaliser(c))
    .filter((c) => c.trim().length >= 3),
}));

// Ids des cartes évoquées dans un message (2 au plus) : par titre, alias ou numéro (« carte 12 », « n° 12 »).
export function cartesEvoquees(message) {
  const texte = normaliser(message);
  const trouvees = [];
  for (const m of texte.matchAll(/ (?:carte|numero|n|no) (\d{1,2}) /g)) {
    const id = Number(m[1]);
    if (parId.has(id) && !trouvees.includes(id)) trouvees.push(id);
  }
  // Clés les plus longues d'abord : « fable omega » passe avant « omega », « fable 81 » avant « fable 7 ».
  const candidates = CLES.flatMap(({ id, cles }) => cles.map((cle) => ({ id, cle }))).sort((a, b) => b.cle.length - a.cle.length);
  let reste = texte;
  for (const { id, cle } of candidates) {
    if (!reste.includes(cle)) continue;
    reste = reste.replaceAll(cle, ' ');
    if (!trouvees.includes(id)) trouvees.push(id);
  }
  return trouvees.slice(0, 2);
}

// Fiche d'une carte pour le LLM. La description n'est donnée que si le joueur a la carte.
export function fiche(id, cartes) {
  const o = parId.get(id);
  const entete = `N° ${o.id}, « ${o.titre} » (${o.annee}, ${o.inventeur}, carte ${RARETES[o.rarete]})`;
  if (cartes.includes(id)) {
    return `${entete}. Le joueur a cette carte. Ce qu'elle raconte : ${o.description} ` +
      "Raconte son histoire avec tes mots, en deux ou trois phrases, avec ton point de vue de 2046.";
  }
  return `${entete}. Le joueur n'a pas encore cette carte : tu ne sais rien lui dire de plus que son titre, ` +
    "son année et son inventeur. Reste mystérieux et donne-lui envie de la gagner à la roue.";
}

// --- Contexte complet -----------------------------------------------------------------------------------

function cartesValides(c) {
  return Array.isArray(c) && c.length <= oeuvres.length && c.every((id) => parId.has(id)) ? [...new Set(c)] : null;
}

// Contexte reçu du front (+ message du joueur) → contexte envoyé au LLM. null si la demande est mal formée.
// L'état du joueur est facultatif : un champ mal formé est simplement laissé de côté.
export function construireContexte(c, message = '') {
  let ctx;
  if (c?.role === 'guide') {
    ctx = /^\d{4}-\d{4}$/.test(c.periode) ? { role: 'guide', periode: c.periode } : { role: 'guide' };
    // Seconde moitié du couloir : l'API passe au guide énervé, celui qui commence à dire des choses inquiétantes.
    if (c.enerve === true) ctx.enerve = true;
  } else if (c?.role === 'croupier' && EVENEMENTS.includes(c.evenement)) {
    ctx = { role: 'croupier', evenement: c.evenement };
    if (c.jeu in JEUX) ctx.jeu = JEUX[c.jeu];
    if (c.enerve === true) ctx.enerve = true;
    // modeJury seulement s'il est actif : l'API (chatbot/app.py) teste juste sa présence, et un « non » lui faisait
    // écrire « Mode jury : oui. Jetons : illimités. » à chaque fois ; le modèle inventait alors un nombre de jetons.
    if (c.jury === true) {
      ctx.modeJury = 'oui';
      ctx.jetons = 'illimités';
    } else if (entier(c.jetons)) ctx.jetons = `${c.jetons} sur 10`;
    if (entier(c.obtenues)) ctx.obtenues = c.obtenues;
    if (entier(c.total)) ctx.total = c.total;
    if (Array.isArray(c.raretes) && c.raretes.every((r) => r in RARETES)) {
      ctx.raretes = c.raretes.length ? c.raretes.map((r) => RARETES[r]).join(', ') : 'aucune (collection complète)';
    }
  } else {
    return null;
  }

  // Histoire et cartes : seulement quand le joueur parle (l'accueil et le « Rien ne va plus » restent courts et rapides).
  if (!message) return ctx;
  const cartes = cartesValides(c.cartes) ?? [];
  const collection = oeuvres.filter((o) => !o.salleFinale);
  const obtenues = cartes.filter((id) => !parId.get(id)?.salleFinale).length;
  ctx.confidences = confidences(obtenues, collection.length, cartes);
  const evoquees = cartesEvoquees(message);
  if (evoquees.length) ctx.carteEvoquee = evoquees.map((id) => fiche(id, cartes)).join(' ');
  return ctx;
}
