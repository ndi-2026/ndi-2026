// L'emblème de Fable Omega : un œil géométrique, comme un iris mécanique d'objectif.
// Dessiné au canvas 2D (bannières, plaques) ; l'Œil 3D au-dessus de la porte reprend les mêmes proportions.

export const PROPORTIONS = {
  anneauExterieur: 1,
  anneauInterieur: 0.78,
  lamesDebut: 0.36,
  lamesFin: 0.7,
  nombreLames: 8,
  pupille: 0.26,
};

/** Dessine l'emblème centré en (cx, cy), de rayon r. */
export function dessinerEmbleme(g, cx, cy, r, { trait = '#141414', pupille = '#ff3b2f', fondPupille = '#0b0b0f' } = {}) {
  const P = PROPORTIONS;
  g.save();
  g.translate(cx, cy);
  g.strokeStyle = trait;
  g.lineCap = 'butt';
  // Anneaux.
  g.lineWidth = r * 0.09;
  g.beginPath(); g.arc(0, 0, r * P.anneauExterieur - g.lineWidth / 2, 0, Math.PI * 2); g.stroke();
  g.lineWidth = r * 0.04;
  g.beginPath(); g.arc(0, 0, r * P.anneauInterieur, 0, Math.PI * 2); g.stroke();
  // Graduations entre les deux anneaux.
  g.lineWidth = r * 0.025;
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2;
    const r1 = r * (i % 4 === 0 ? 0.8 : 0.84);
    g.beginPath(); g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1); g.lineTo(Math.cos(a) * r * 0.89, Math.sin(a) * r * 0.89); g.stroke();
  }
  // Lames de diaphragme : segments tangents qui tournent autour de la pupille.
  g.lineWidth = r * 0.05;
  for (let i = 0; i < P.nombreLames; i++) {
    const a = (i / P.nombreLames) * Math.PI * 2;
    const a2 = a + Math.PI / 2.6;
    g.beginPath();
    g.moveTo(Math.cos(a) * r * P.lamesDebut, Math.sin(a) * r * P.lamesDebut);
    g.lineTo(Math.cos(a2) * r * P.lamesFin, Math.sin(a2) * r * P.lamesFin);
    g.stroke();
  }
  // Pupille : disque sombre et point rouge.
  g.fillStyle = fondPupille;
  g.beginPath(); g.arc(0, 0, r * P.pupille, 0, Math.PI * 2); g.fill();
  g.fillStyle = pupille;
  g.beginPath(); g.arc(0, 0, r * P.pupille * 0.45, 0, Math.PI * 2); g.fill();
  g.restore();
}
