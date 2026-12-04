// Nova en pixel art : dessin et animation sur un <canvas> de 64 × 84. Les bras restent immobiles.

const W = 64, H = 76;

const C = {
  trait: '#120a24', blanc: '#e9e4f6', ombre: '#b4a8d8', fonce: '#7a69a8',
  ecran: '#0a0718', reflet: '#241a44', cyan: '#7fe9ff', bleu: '#4a7dff',
  violet: '#8b45e8', violetF: '#4d2391', violetC: '#c79bff',
  noir: '#241a3d', noirC: '#43336b', eclat: '#ffffff'
};

/* ---------- petites primitives pixel (sans lissage) ---------- */
function Toile() { this.p = new Array(W * H).fill(null); }
Toile.prototype.px = function (x, y, c) {
  x = Math.round(x); y = Math.round(y);
  if (x >= 0 && y >= 0 && x < W && y < H) this.p[y * W + x] = c;
};
Toile.prototype.rect = function (x, y, w, h, c) {
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
};

/* Une « pièce » = une forme remplie, entourée d'un contour sombre. */
function piece(t, test, couleur, contour = C.trait) {
  const dedans = (x, y) => test(x + 0.5, y + 0.5);
  for (let y = -1; y <= H; y++) for (let x = -1; x <= W; x++) {
    if (dedans(x, y)) t.px(x, y, typeof couleur === 'function' ? couleur(x, y) : couleur);
    else if (contour && (dedans(x - 1, y) || dedans(x + 1, y) || dedans(x, y - 1) || dedans(x, y + 1)))
      t.px(x, y, contour);
  }
}
const ellipse = (cx, cy, rx, ry) => (x, y) => ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1;
const arrondi = (cx, cy, rx, ry, n = 3.4) => (x, y) =>
  Math.abs((x - cx) / rx) ** n + Math.abs((y - cy) / ry) ** n <= 1;
const poly = pts => (x, y) => {
  let d = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
    const [a, b] = pts[i], [c, e] = pts[j];
    if ((b > y) !== (e > y) && x < (c - a) * (y - b) / (e - b) + a) d = !d;
  }
  return d;
};

/* ---------- le personnage (forme de base) ---------- */
function dessiner(t, e) {
  const lueur = e.pulse > 0 ? C.cyan : '#62c4ff';
  const tete = e.tete;            // décalage vertical de la tête
  const o = e.oreille;            // frémissement des oreilles

  // Propulseur
  piece(t, poly([[26, 62], [38, 62], [35, 68], [29, 68]]), C.noir);
  piece(t, (x, y) => ellipse(32, 66, 9, 5)(x, y) && !ellipse(32, 64.5, 7, 3.2)(x, y) && y > 64,
    (x) => (x > 27 && x < 37 ? lueur : C.bleu), C.violetF);
  // Flamme
  for (let i = 0; i < e.flamme; i++) t.rect(31 - (i < 1), 72 + i, i < 1 ? 4 : 2, 1, i ? C.bleu : lueur);

  // Bras (gauche fixe, droit capable de saluer)
  const bras = (s, leve) => {
    const X = v => 32 + s * v;
    const forme = pts => poly(pts.map(([a, b]) => [X(a), b]));
    if (!leve) {
      piece(t, forme([[9, 47], [15, 48], [18, 55], [13, 57]]), C.noirC);
      piece(t, forme([[12, 51], [18, 50], [21, 58], [15, 61]]), s < 0 ? C.blanc : C.ombre);
      piece(t, forme([[15, 60], [21, 58], [23, 63], [21, 65], [20, 63], [19, 66], [17, 64], [16, 65]]), C.noirC, C.violet);
    } else {
      const k = leve === 2 ? 3 : 0;
      piece(t, forme([[9, 47], [18, 49], [20, 53], [11, 52]]), C.noirC);
      piece(t, forme([[17, 49], [22, 53], [28 + k / 2, 46], [23 + k / 2, 43]]), C.ombre);
      piece(t, forme([[22 + k, 44], [28 + k, 45], [30 + k, 40], [28 + k, 40], [28 + k, 36],
        [26 + k, 39], [25 + k, 35], [24 + k, 39], [22 + k, 37]]), C.noirC, C.violetC);
    }
  };
  bras(-1, 0);
  if (!e.salut) bras(1, 0);

  // Cou et torse
  t.rect(28, 41, 8, 5, C.noir);
  t.rect(28, 43, 8, 1, C.noirC);
  piece(t, poly([[22, 46], [42, 46], [45, 52], [41, 60], [35, 63], [29, 63], [23, 60], [19, 52]]),
    x => (x < 36 ? C.blanc : C.ombre));
  piece(t, ellipse(22.5, 49, 4, 3.5), C.noirC);
  piece(t, ellipse(41.5, 49, 4, 3.5), C.noirC);
  piece(t, poly([[27, 46], [37, 46], [38, 52], [34, 56], [30, 56], [26, 52]]), C.noir, null);
  t.rect(27, 59, 10, 1, C.fonce);
  t.rect(32, 60, 1, 3, C.fonce);
  // Cœur lumineux
  piece(t, ellipse(32, 51, 3.4, 3.4), e.pulse === 2 ? C.violetC : C.violet, C.violetF);
  t.rect(31, 49, 2, 4, C.violetC); t.rect(30, 50, 4, 2, C.violetC);
  t.rect(31, 50, 2, 2, C.eclat);

  if (e.croupier) {
    const or = '#f0b24a';
    piece(t, poly([[23, 46], [41, 46], [43, 52], [40, 60], [34, 62], [32, 59], [30, 62], [24, 60], [21, 52]]), C.noir);
    piece(t, poly([[27, 46], [37, 46], [32, 55]]), C.blanc, or);
    piece(t, poly([[27, 45], [32, 47], [27, 50]]), '#8b45e8');
    piece(t, poly([[37, 45], [32, 47], [37, 50]]), '#8b45e8');
    t.rect(31, 46, 2, 3, C.violetC);
    t.rect(31, 55, 2, 1, or); t.rect(31, 58, 2, 1, or);
    // pique doré sur le gilet
    t.px(38, 52, or); t.rect(37, 53, 3, 1, or); t.rect(36, 54, 5, 1, or); t.px(38, 55, or);
  }

  // Oreilles-antennes
  for (const s of [-1, 1]) {
    const X = v => 32 + s * v;
    const P = pts => poly(pts.map(([a, b]) => [X(a), b + tete]));
    piece(t, P([[10, 15], [19 + o, 1], [22 + o, 2], [20, 19], [14, 20]]), s < 0 ? C.blanc : C.ombre);
    piece(t, P([[14, 12], [19 + o, 3], [21 + o, 4], [18, 13]]), lueur, null);
    piece(t, P([[15, 14], [18, 14], [18, 18], [15, 18]]), C.noir, null);
  }

  // Tête
  piece(t, arrondi(32, 27 + tete, 22, 16.5, 2.8), (x, y) =>
    (y > 38 + tete || x > 49) ? C.ombre : C.blanc);
  t.rect(25, 11 + tete, 14, 1, C.ombre);
  t.rect(24, 12 + tete, 1, 4, C.ombre);
  t.rect(39, 12 + tete, 1, 4, C.ombre);
  t.rect(30, 13 + tete, 4, 1, C.violet);

  // Écran
  piece(t, arrondi(32, 29 + tete, 17, 11.5, 3.6), C.ecran, C.violetF);
  for (let i = 0; i < 5; i++) t.px(19 + i, 24 - i + tete, C.reflet);
  for (let i = 0; i < 3; i++) t.px(19 + i, 27 - i + tete, C.reflet);

  // Casques
  for (const [cx, rx] of [[10, 6.5], [54.5, 4]]) {
    piece(t, ellipse(cx, 29 + tete, rx, 8.5), C.violetF);
    piece(t, ellipse(cx, 29 + tete, rx - 1.2, 7), lueur, null);
    piece(t, ellipse(cx, 29 + tete, rx - 2.8, 4.8), C.noir, null);
  }

  // Yeux
  const oeil = (x) => {
    const y = 25 + tete + e.regardY, X = x + e.regardX;
    if (e.enervee) {             // regard froncé
      const gauche = x < 32;
      for (let i = 0; i < 9; i++) {
        const k = gauche ? i : 8 - i;       // k = 0 côté extérieur
        const haut = y + Math.floor(k / 2), bas = y + (k < 2 || k > 7 ? 5 : 6);
        if (e.yeux !== 'fermes') t.rect(X - (gauche ? 1 : 0) + i, haut, 1, bas - haut + 1, C.cyan);
        else t.px(X - (gauche ? 1 : 0) + i, haut + 2, C.cyan);
      }
    } else if (e.yeux === 'contents') {            // ^ ^
      t.rect(X + 2, y, 4, 2, C.cyan);
      t.rect(X + 1, y + 1, 6, 2, C.cyan);
      t.rect(X, y + 2, 2, 4, C.cyan);
      t.rect(X + 6, y + 2, 2, 4, C.cyan);
    } else if (e.yeux === 'ouverts') {
      t.rect(X + 2, y, 4, 7, C.cyan);
      t.rect(X + 1, y + 1, 6, 5, C.cyan);
      t.rect(X + 2, y + 1, 2, 2, C.eclat);
    } else {                                // clignement
      t.rect(X, y + 3, 8, 2, C.cyan);
    }
  };
  oeil(20); oeil(36);

  if (e.salut) bras(1, e.salut);

  if (e.croupier) {
    const or = '#f0b24a';
    piece(t, poly([[25, 1 + tete], [39, 1 + tete], [38, 11 + tete], [26, 11 + tete]]), C.noir);
    t.rect(26, 7 + tete, 12, 2, or);
    t.rect(27, 2 + tete, 2, 4, C.noirC);
    piece(t, arrondi(32, 12 + tete, 12, 1.6), C.noir, C.violet);
    // deux cartes tenues dans la main droite
    for (const [dx, dy] of [[4, -2], [0, 0]]) {
      piece(t, poly([[50 + dx, 49 + dy], [59 + dx, 49 + dy], [59 + dx, 62 + dy], [50 + dx, 62 + dy]]), C.noir, or);
    }
    [[54, 52, 1], [53, 53, 3], [52, 54, 5], [51, 55, 7], [51, 56, 7], [52, 57, 2], [55, 57, 2], [54, 57, 1], [54, 58, 1], [53, 59, 3]]
      .forEach(([x, y, w]) => t.rect(x, y, w, 1, or));
    piece(t, ellipse(51.5, 62, 2.6, 2.2), C.noirC, C.violet);
  }

  // Bouche
  const by = 35 + tete;
  if (e.bouche) { t.rect(30, by - 1, 4, 3, C.cyan); t.rect(31, by, 2, 1, C.ecran); }
  else if (e.enervee) { t.px(29, by, C.cyan); t.rect(30, by - 1, 4, 1, C.cyan); t.px(34, by, C.cyan); }
  else { t.px(29, by - 1, C.bleu); t.rect(30, by, 4, 1, C.bleu); t.px(34, by - 1, C.bleu); }
}

export const LARGEUR = W;
export const HAUTEUR = H + 8;

// Dessine l'image de Nova à l'instant t (ms). anime = false : image fixe.
// Dessiner Nova pixel par pixel coûte cher (des milliers de tests de formes) : chaque pose
// (yeux, bouche, flamme…) n'est dessinée qu'une fois, puis recopiée d'un bloc. Quelques centaines de poses au plus.
const poses = new Map();
function imageEnCache(e) {
  const cle = JSON.stringify(e);
  let c = poses.get(cle);
  if (!c) {
    const toile = new Toile();
    dessiner(toile, e);
    c = document.createElement('canvas');
    c.width = W;
    c.height = H;
    const g = c.getContext('2d');
    for (let i = 0; i < toile.p.length; i++) {
      if (!toile.p[i]) continue;
      g.fillStyle = toile.p[i];
      g.fillRect(i % W, Math.floor(i / W), 1, 1);
    }
    poses.set(cle, c);
  }
  return c;
}

// salut : le bras droit fait coucou. regardX / regardY (-1, 0 ou 1) : les yeux suivent quelque chose.
export function rendreNova(g, t, {
  enervee = false, croupier = false, parle = false, anime = true, salut = false, regardX = 0, regardY = 0,
} = {}) {
  if (!anime) t = 0;
  const flotte = anime ? Math.round(Math.sin(t / 520) * 2) : 0;
  const cycle = t % 6200;
  let yeux = 'contents';
  if (anime && cycle > 3600) yeux = cycle < 3720 || cycle > 6080 ? 'fermes' : 'ouverts';
  if (enervee && yeux === 'contents') yeux = 'ouverts';

  const etatDessin = {
    enervee,
    croupier,
    yeux,
    tete: anime && Math.sin(t / 520 - 1) > 0.5 ? 1 : 0,
    oreille: anime && t % 4300 < 260 && Math.floor(t / 65) % 2 ? 1 : 0,
    pulse: anime ? [0, 1, 2, 1][Math.floor(t / 380) % 4] : 1,
    flamme: anime ? 1 + (Math.floor(t / 90) % 3) : 2,
    salut: anime && salut ? 1 + (Math.floor(t / 170) % 2) : 0,
    bouche: parle && Math.floor(t / 140) % 2 === 0,
    regardX: anime ? regardX : 0,
    regardY: anime ? regardY : 0,
  };

  g.clearRect(0, 0, W, H + 8);
  g.fillStyle = 'rgba(139,69,232,.35)'; // ombre au sol
  const l = 22 - flotte * 2;
  g.fillRect(32 - l / 2, H + 5, l, 1);
  g.fillRect(32 - l / 2 + 3, H + 4, l - 6, 3);

  g.drawImage(imageEnCache(etatDessin), 0, 2 + flotte);

  if (enervee)
    [[4, 52], [59, 47], [6, 66], [57, 65], [60, 12]].forEach(([x, y], i) => {
      const v = anime ? Math.round(Math.sin(t / 300 + i * 2) * 2) : 0;
      g.fillStyle = C.violet;
      g.fillRect(x, y + v, 2, 3);
      g.fillRect(x + 1, y + v - 2, 1, 2);
      g.fillStyle = C.violetC;
      g.fillRect(x, y + v, 1, 1);
    });

  if (anime)
    for (let i = 0; i < 6; i++) {
      const a = (t / 1400 + i / 6) % 1;
      g.fillStyle = i % 2 ? C.cyan : C.violetC;
      g.globalAlpha = 1 - a;
      g.fillRect(Math.round(32 + (i - 2.5) * (3 + a * 5)), Math.round(66 + a * 14), 1, 1);
    }
  g.globalAlpha = 1;
}
