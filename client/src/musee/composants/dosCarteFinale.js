// Dos de la carte de la salle finale (Fable Cronos), pour le pupitre de la salle IX en 3D :
// tant qu'elle n'est pas obtenue, rien de l'œuvre n'est montré. Cadre noir et rouge, sablier, numéro,
// et le compteur avant qu'elle n'apparaisse sur la roue. Même dessin que DosCarte (SalleFinale.jsx).
// Image 4:3 (comme les œuvres), rendue en data URL : le moteur 3D la charge comme une image d'œuvre.
const cache = new Map();

export function imageDosFinal({ numero, nb, seuil }) {
  const cle = `${numero}·${nb}·${seuil}`;
  if (cache.has(cle)) return cache.get(cle);
  const c = document.createElement('canvas');
  c.width = 900;
  c.height = 675;
  const g = c.getContext('2d');
  const w = c.width;
  const h = c.height;

  g.fillStyle = '#0b0306';
  g.fillRect(0, 0, w, h);
  const halo = g.createRadialGradient(w / 2, h * 0.42, 0, w / 2, h * 0.42, w * 0.55);
  halo.addColorStop(0, 'rgba(196, 30, 58, 0.22)');
  halo.addColorStop(1, 'rgba(196, 30, 58, 0)');
  g.fillStyle = halo;
  g.fillRect(0, 0, w, h);
  g.strokeStyle = 'rgba(255, 77, 94, 0.45)';
  g.lineWidth = 4;
  g.strokeRect(22, 22, w - 44, h - 44);

  // Sablier (même tracé que DosCarte, viewBox 40 × 56), à gauche.
  g.save();
  g.translate(150, h / 2 - 140);
  g.scale(5, 5);
  g.strokeStyle = '#ff8a95';
  g.fillStyle = '#ff8a95';
  g.lineWidth = 1.6;
  g.stroke(new Path2D('M6 3h28M6 53h28M9 3c0 16 22 18 22 25S9 37 9 53M31 3c0 16-22 18-22 25s22 9 22 25'));
  g.fill(new Path2D('M14 47c3-4 9-4 12 0z'));
  g.restore();

  // Textes, à droite.
  const x = 560;
  g.textAlign = 'center';
  g.fillStyle = '#ff8a95';
  g.font = '500 30px ui-monospace, Menlo, monospace';
  g.fillText(`N° ${String(numero).padStart(2, '0')}  ·  MYTHIQUE`, x, 170);
  g.font = '700 140px ui-monospace, Menlo, monospace';
  g.fillText(`${Math.min(nb, seuil)}/${seuil}`, x, 360);
  g.fillStyle = 'rgba(235, 231, 222, 0.8)';
  g.font = '400 30px ui-sans-serif, system-ui, sans-serif';
  const lignes = nb >= seuil ? ['Elle est sur la roue.', 'Environ 2 % par tirage.'] : ['Elle n’apparaîtra sur la roue', `qu’à ${seuil} cartes.`];
  lignes.forEach((l, i) => g.fillText(l, x, 450 + i * 44));

  const url = c.toDataURL('image/png');
  cache.set(cle, url);
  return url;
}
