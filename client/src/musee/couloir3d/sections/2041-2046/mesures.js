// Mesures de la scène (m), partagées entre la structure, le décor et le placement des cartes.

// Le couloir garde la longueur par défaut (14 m). La zone d'exposition du moteur exclut
// 4,5 m après l'entrée et 3 m devant la porte.
const MARGE_ENTREE = 4.5;
const MARGE_FOND = 3;

/**
 * Travées de l'allée d'honneur : trois rangées de cadres régulièrement espacées
 * sur la zone d'exposition (z placement 0, 0.5 et 1). Les colonnes de calcul tombent entre elles,
 * et une demi-travée au-delà de chaque bout.
 */
export function travees(L) {
  const debut = L / 2 - MARGE_ENTREE;
  const fin = -L / 2 + MARGE_FOND;
  const pas = (debut - fin) / 2;
  const rangees = [debut, debut - pas, fin];
  const pilastres = [debut + pas / 2, debut - pas / 2, fin + pas / 2, fin - pas / 2];
  return { rangees, pilastres, pas };
}

// Colonnes de calcul collées aux murs (baies de serveurs).
export const PILASTRE = { largeur: 0.5, saillie: 0.35 };

// Panneaux métalliques des murs (une plaque = 1 m de large, trois rangées sur la hauteur).
export const PANNEAU = { largeur: 1, rangees: 3 };

// Convoyeur au centre du sol, jusqu'à la porte. Vitesse en m/s, vers la porte.
export const CONVOYEUR = { largeur: 1.8, retraitFond: 0.6, rail: 0.1, vitesse: 0.25 };

// Conduit horizontal le long de chaque mur, au-dessus des cadres ; il traverse les colonnes.
export const CONDUIT_MUR = { y: 3.3, rayon: 0.05 };
