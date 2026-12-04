// Mesures de la scène (m), partagées entre la structure (index.jsx) et le décor (decor.jsx).
export const GORGE = 0.45;                            // rayon de l'arrondi entre murs et plafond
export const BANDE = { hauteur: 0.95, avance: 0.03 }; // bande de verre aqua au bas des murs (entre les baies)
export const VERRIERE = { marge: 0.35, fondMarge: 1 }; // ouverture du plafond : retrait depuis les gorges et les bouts
export const PASSAGE = 1.9;                           // vide laissé autour de la porte (1,6 m) sur le mur du fond
export const TRUMEAU = 1.1;                           // demi-largeur du mur plein qui porte la porte, sur le mur du fond
export const LINTEAU = 3.3;                           // haut de ce mur plein (enseigne de la porte : 3,1 m)
export const TRAVERSE = 2.8;                          // bas du bandeau de fenêtres, au-dessus des cadres (haut : 2,52 m)

// Murs latéraux : pleins sur toute la longueur, avec un bandeau de fenêtres dépolies au-dessus des cadres.
export function zones(dims) {
  const { hauteur: H, longueur: L } = dims;
  const haut = H - GORGE;
  return {
    haut,                                                   // haut des murs, sous la gorge
    longueur: [-L / 2 + 0.15, L / 2 - 0.15],                // étendue du bandeau [z0, z1] (trumeaux aux bouts)
    bandeau: [TRAVERSE, haut - 0.08],                       // bandeau de fenêtres [y0, y1]
  };
}

// Bonsaïs du couloir : sur leurs socles, de part et d'autre de la porte, devant le mur du fond (zone sans cadre).
export function bonsais(dims) {
  const { longueur: L } = dims;
  return [-1, 1].map((cote) => ({ x: cote * 1.85, z: -L / 2 + 1.1 }));
}
