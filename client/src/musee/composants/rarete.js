// Couleurs et marques des raretés, partagées par la roue, les cartes et les cartels.
// Les couleurs viennent du thème (index.css : --commune, --rare, --epique, --legendaire).
export const COULEUR_RARETE = {
  commune: 'var(--commune)',
  rare: 'var(--rare)',
  epique: 'var(--epique)',
  legendaire: 'var(--legendaire)',
};

// Nombre de pastilles pleines (●●○○) : lisible sans la couleur.
export const NIVEAU_RARETE = { commune: 1, rare: 2, epique: 3, legendaire: 4 };

// Numéro d'inventaire façon musée : INV-2007-03
export function numeroInventaire(oeuvre) {
  return `INV-${oeuvre.annee}-${String(oeuvre.ordreLore).padStart(2, '0')}`;
}
