// Couleurs et marques des raretés, partagées par la roue, les cartes et les cartels.
// Les couleurs viennent du thème (index.css : --commune, --rare, --epique, --legendaire).
export const COULEUR_RARETE = {
  commune: 'var(--commune)',
  rare: 'var(--rare)',
  epique: 'var(--epique)',
  legendaire: 'var(--legendaire)',
  mythique: 'var(--mythique)',
};

// Encre de la rareté sur le papier clair (cartes, cartels, ticket du bilan) : toujours foncée, quel que soit le
// thème, pour un contraste d'au moins 4,8:1 (les couleurs du thème nuit tombaient à 2,4:1 sur le papier).
export const ENCRE_RARETE = {
  commune: '#5f5a4f',
  rare: '#2c55c9',
  epique: '#6f33b5',
  legendaire: '#8a6206', // or bruni : l'or pur est trop clair pour être lu
  mythique: '#a3122a', // rouge sang : Fable Cronos
};

// Nombre de pastilles pleines (●●○○) : lisible sans la couleur.
export const NIVEAU_RARETE = { commune: 1, rare: 2, epique: 3, legendaire: 4, mythique: 5 };

// Numéro de carte, tiré de l'id de l'œuvre : N° 03
export function numeroCarte(oeuvre) {
  return `N° ${String(oeuvre.id).padStart(2, '0')}`;
}

// Nom lisible de la source d'un article : « Wikipédia », « franceinfo.fr »…
export function sourceArticle(url) {
  try {
    const hote = new URL(url).hostname.replace(/^www\./, '');
    if (hote.endsWith('wikipedia.org')) return hote.startsWith('fr.') ? 'Wikipédia' : 'Wikipédia (anglais)';
    return hote;
  } catch {
    return 'article';
  }
}
