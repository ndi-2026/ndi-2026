// Mesures de la scène (m), partagées entre la structure, le décor et la porte.

// Mur d'écrans du fond, en U autour de la porte (porte : 1,6 m de large, enseigne jusqu'à ~3,1 m).
// x, y : centre de chaque dalle ; l, h : largeur, hauteur.
export const MUR_ECRANS = [
  { x: -1.9, y: 1.75, l: 1.9, h: 2.5 },  // panneau gauche
  { x: 1.9, y: 1.75, l: 1.9, h: 2.5 },   // panneau droit
  { x: 0, y: 3.5, l: 5.7, h: 0.7 },      // bandeau au-dessus de la porte
];

// Rampes suspendues au plafond (porteront les néons).
export const RAMPE = { x: 1.7, descente: 0.25, largeur: 0.12, epaisseur: 0.06 };
