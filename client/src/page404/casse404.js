// Casse-brique de la page 404 : les briques dessinent « 404 ».
// Le terrain prend toute la taille de son conteneur (pas de format fixe) : à chaque redimensionnement on recalcule
// briques, raquette et vitesse à partir de la largeur et de la hauteur, en gardant les briques déjà cassées.
//
//   const jeu = creerCasse404(canvas, { reduire, surEvenement: (type, infos) => … });
//   jeu.lancer(); jeu.reglerReduire(true); jeu.detruire();
//
// Événements : 'pret', 'lance', 'brique' { score, restantes }, 'vie-perdue' { vies }, 'perdu' { score },
// 'gagne' { score }. « reduire » coupe les secousses, les éclats et la traînée de la balle.

const MOTIF = [
  [1, 0, 1, 0, 0, 1, 1, 1, 0, 0, 1, 0, 1],
  [1, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1],
  [1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 1, 1, 1],
  [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0, 1],
  [0, 0, 1, 0, 0, 1, 1, 1, 0, 0, 0, 0, 1],
];
const LIGNES = MOTIF.length;
const COLONNES = MOTIF[0].length;
// Le « 0 » du milieu est rouge : c'est la machine (même rouge que --signal).
const couleurBrique = (c) => (c < 4 ? '#8b45e8' : c < 9 ? '#ff3b4e' : '#2ec4b6');
const CREME = '#ece4cf';
const VIES = 3;

export function creerCasse404(canvas, { reduire = false, surEvenement = () => {} } = {}) {
  const g = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let dpr = 1;
  let mur = 10;
  let etat = 'attente'; // attente · jeu · perdu · gagne
  let score = 0;
  let vies = VIES;
  let secousse = 0;
  let eclats = [];
  let trainee = [];
  let droite = false;
  let gauche = false;
  let id = 0;
  let derniere = 0;
  let cassees = new Set(); // "l,c" des briques déjà cassées (gardées au redimensionnement)
  let briques = [];
  const raquette = { x: 0, y: 0, l: 120, h: 12 };
  const balle = { x: 0, y: 0, r: 6, vx: 0, vy: 0, v: 0 };
  let vitesseBase = 0;
  let accel = 0; // vitesse gagnée en cassant des briques (proportion de vitesseBase)

  const restantes = () => briques.filter((b) => b.vie).length;

  function dimensionner() {
    // clientWidth/Height et non getBoundingClientRect : l'animation d'arrivée (transform) fausserait la taille.
    if (!canvas.clientWidth || !canvas.clientHeight) return;
    const ancienW = W;
    W = canvas.clientWidth;
    H = canvas.clientHeight;
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    const base = Math.min(W, H * 1.4);
    mur = Math.max(6, Math.round(base * 0.016));

    // Briques : le 404 occupe ~80 % de la largeur, sans devenir géant sur un écran très large.
    const largeurMotif = Math.min(W - mur * 2 - 24, base * 1.05, 980);
    const ecart = Math.max(3, Math.round(largeurMotif * 0.011));
    const lb = (largeurMotif - ecart * (COLONNES - 1)) / COLONNES;
    const hb = Math.max(10, Math.min(lb * 0.5, H * 0.045));
    const x0 = (W - largeurMotif) / 2;
    const y0 = mur + Math.max(14, H * 0.06);
    briques = [];
    MOTIF.forEach((ligne, l) =>
      ligne.forEach((v, c) => {
        if (!v) return;
        briques.push({
          l,
          c,
          x: x0 + c * (lb + ecart),
          y: y0 + l * (hb + ecart),
          w: lb,
          h: hb,
          couleur: couleurBrique(c),
          vie: !cassees.has(`${l},${c}`),
        });
      }),
    );

    raquette.l = Math.max(64, Math.min(170, W * 0.17));
    raquette.h = Math.max(8, Math.round(base * 0.018));
    raquette.y = H - raquette.h - Math.max(10, H * 0.035);
    raquette.x = ancienW ? (raquette.x / ancienW) * W : (W - raquette.l) / 2;
    raquette.x = Math.max(mur, Math.min(W - mur - raquette.l, raquette.x));
    balle.r = Math.max(4, Math.round(base * 0.009));
    // Vitesse en px/s : traverser la hauteur en ~1,3 s, quel que soit l'écran.
    vitesseBase = Math.max(260, H * 0.75);
    const v = vitesseBase * (1 + accel);
    if (etat === 'jeu' && balle.v) {
      const k = v / balle.v;
      balle.vx *= k;
      balle.vy *= k;
      balle.x = Math.min(Math.max(balle.x, mur + balle.r), W - mur - balle.r);
      balle.y = Math.min(balle.y, raquette.y - balle.r);
    }
    balle.v = v;
    if (etat !== 'jeu') posee();
  }

  function posee() {
    balle.x = raquette.x + raquette.l / 2;
    balle.y = raquette.y - balle.r - 1;
    balle.vx = 0;
    balle.vy = 0;
    trainee = [];
  }

  function remettre() {
    score = 0;
    vies = VIES;
    accel = 0;
    cassees = new Set();
    briques.forEach((b) => (b.vie = true));
    etat = 'attente';
    balle.v = vitesseBase;
    posee();
    surEvenement('pret', { score, vies });
  }

  function lancer() {
    if (etat === 'attente') {
      const a = (Math.random() - 0.5) * 0.6;
      balle.v = vitesseBase * (1 + accel);
      balle.vx = Math.sin(a) * balle.v;
      balle.vy = -Math.cos(a) * balle.v;
      etat = 'jeu';
      surEvenement('lance', { score, vies });
    } else if (etat === 'perdu' || etat === 'gagne') {
      remettre();
    }
  }

  function eclater(x, y, couleur, n) {
    if (reduire) return;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const v = 40 + Math.random() * 180;
      eclats.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 1, d: 1.6 + Math.random(), couleur });
    }
  }

  function viser(clientX) {
    const r = canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / (r.width || 1)) * W;
    raquette.x = Math.max(mur, Math.min(W - mur - raquette.l, x - raquette.l / 2));
    if (etat !== 'jeu') posee();
  }

  function collisions() {
    for (const b of briques) {
      if (!b.vie) continue;
      if (balle.x + balle.r < b.x || balle.x - balle.r > b.x + b.w) continue;
      if (balle.y + balle.r < b.y || balle.y - balle.r > b.y + b.h) continue;
      const gaucheD = balle.x + balle.r - b.x;
      const droiteD = b.x + b.w - (balle.x - balle.r);
      const hautD = balle.y + balle.r - b.y;
      const basD = b.y + b.h - (balle.y - balle.r);
      const m = Math.min(gaucheD, droiteD, hautD, basD);
      if (m === gaucheD || m === droiteD) balle.vx = -balle.vx;
      else balle.vy = -balle.vy;
      b.vie = false;
      cassees.add(`${b.l},${b.c}`);
      score += 100;
      secousse = reduire ? 0 : 0.12;
      eclater(b.x + b.w / 2, b.y + b.h / 2, b.couleur, 14);
      accel = Math.min(0.5, accel + 0.012);
      const v = vitesseBase * (1 + accel);
      const k = v / Math.hypot(balle.vx, balle.vy);
      balle.vx *= k;
      balle.vy *= k;
      balle.v = v;
      const reste = restantes();
      surEvenement('brique', { score, restantes: reste });
      if (!reste) {
        etat = 'gagne';
        eclater(W / 2, H / 2, CREME, 60);
        surEvenement('gagne', { score });
      }
      return;
    }
  }

  function avancer(dt) {
    const pas = W * 1.1 * dt;
    if (droite) raquette.x = Math.min(W - mur - raquette.l, raquette.x + pas);
    if (gauche) raquette.x = Math.max(mur, raquette.x - pas);
    if (etat !== 'jeu') {
      if (etat === 'attente') posee();
      return;
    }
    // Sous-pas : la balle ne traverse pas une brique fine quand l'image a pris du retard.
    const n = Math.ceil((balle.v * dt) / (balle.r * 0.9));
    const d = dt / n;
    for (let i = 0; i < n && etat === 'jeu'; i++) {
      balle.x += balle.vx * d;
      balle.y += balle.vy * d;
      if (balle.x > W - mur - balle.r) {
        balle.x = W - mur - balle.r;
        balle.vx = -Math.abs(balle.vx);
        eclater(W - mur, balle.y, CREME, 4);
      } else if (balle.x < mur + balle.r) {
        balle.x = mur + balle.r;
        balle.vx = Math.abs(balle.vx);
        eclater(mur, balle.y, CREME, 4);
      }
      if (balle.y < mur + balle.r) {
        balle.y = mur + balle.r;
        balle.vy = Math.abs(balle.vy);
        eclater(balle.x, mur, CREME, 4);
      }
      if (
        balle.vy > 0 &&
        balle.y + balle.r >= raquette.y &&
        balle.y - balle.r <= raquette.y + raquette.h &&
        balle.x >= raquette.x - balle.r &&
        balle.x <= raquette.x + raquette.l + balle.r
      ) {
        const decalage = (balle.x - (raquette.x + raquette.l / 2)) / (raquette.l / 2);
        const angle = Math.max(-1, Math.min(1, decalage)) * (Math.PI / 3.2);
        balle.vx = balle.v * Math.sin(angle);
        balle.vy = -balle.v * Math.cos(angle);
        balle.y = raquette.y - balle.r;
      }
      collisions();
      if (balle.y - balle.r > H) {
        vies--;
        if (vies <= 0) {
          etat = 'perdu';
          surEvenement('perdu', { score });
        } else {
          etat = 'attente';
          posee();
          surEvenement('vie-perdue', { vies });
        }
      }
    }
    if (!reduire) {
      trainee.push({ x: balle.x, y: balle.y });
      if (trainee.length > 7) trainee.shift();
    }
  }

  function dessiner(dt) {
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, W, H);
    if (secousse > 0) {
      const f = Math.min(W, H) * 0.006;
      g.translate((Math.random() - 0.5) * f, (Math.random() - 0.5) * f);
      secousse -= dt;
    }

    // Grille de fond
    g.strokeStyle = 'rgba(236, 228, 207, 0.05)';
    g.lineWidth = 1;
    const pasGrille = Math.max(24, Math.round(Math.min(W, H) / 14));
    g.beginPath();
    for (let x = mur; x < W - mur; x += pasGrille) {
      g.moveTo(Math.round(x) + 0.5, mur);
      g.lineTo(Math.round(x) + 0.5, H);
    }
    for (let y = mur; y < H; y += pasGrille) {
      g.moveTo(mur, Math.round(y) + 0.5);
      g.lineTo(W - mur, Math.round(y) + 0.5);
    }
    g.stroke();

    // Murs
    g.fillStyle = '#2b2140';
    g.fillRect(0, 0, mur, H);
    g.fillRect(W - mur, 0, mur, H);
    g.fillRect(0, 0, W, mur);
    g.fillStyle = 'rgba(236, 228, 207, 0.55)';
    g.fillRect(mur - 2, mur - 2, 2, H);
    g.fillRect(W - mur, mur - 2, 2, H);
    g.fillRect(mur - 2, mur - 2, W - mur * 2 + 4, 2);
    // Ligne de chute
    g.fillStyle = 'rgba(255, 59, 78, 0.55)';
    for (let x = mur; x < W - mur; x += 14) g.fillRect(x, H - 2, 7, 2);

    // Briques
    for (const b of briques) {
      if (!b.vie) continue;
      g.fillStyle = b.couleur;
      g.fillRect(b.x, b.y, b.w, b.h);
      g.fillStyle = 'rgba(255, 255, 255, 0.3)';
      g.fillRect(b.x, b.y, b.w, 3);
      g.fillRect(b.x, b.y, 3, b.h);
      g.fillStyle = 'rgba(0, 0, 0, 0.35)';
      g.fillRect(b.x, b.y + b.h - 3, b.w, 3);
    }

    // Éclats
    for (let i = eclats.length - 1; i >= 0; i--) {
      const e = eclats[i];
      e.x += e.vx * dt;
      e.y += e.vy * dt;
      e.vy += 260 * dt;
      e.t -= e.d * dt;
      if (e.t <= 0) {
        eclats.splice(i, 1);
        continue;
      }
      g.globalAlpha = e.t;
      g.fillStyle = e.couleur;
      g.fillRect(e.x, e.y, 4, 4);
    }
    g.globalAlpha = 1;

    // Raquette
    g.fillStyle = CREME;
    g.fillRect(raquette.x, raquette.y, raquette.l, raquette.h);
    g.fillStyle = '#ff3b4e';
    const p = Math.max(3, raquette.h * 0.35);
    g.fillRect(raquette.x + p, raquette.y + p, raquette.l * 0.08, raquette.h - p * 2);
    g.fillRect(raquette.x + raquette.l - p - raquette.l * 0.08, raquette.y + p, raquette.l * 0.08, raquette.h - p * 2);

    // Balle et traînée (carrées : pixel art)
    trainee.forEach((t, i) => {
      const k = (i + 1) / trainee.length;
      const s = balle.r * 2 * k * 0.7;
      g.fillStyle = `rgba(236, 228, 207, ${k * 0.22})`;
      g.fillRect(t.x - s / 2, t.y - s / 2, s, s);
    });
    g.fillStyle = CREME;
    g.fillRect(balle.x - balle.r, balle.y - balle.r, balle.r * 2, balle.r * 2);
  }

  function boucle(t) {
    id = requestAnimationFrame(boucle);
    const dt = Math.min(0.05, derniere ? (t - derniere) / 1000 : 0);
    derniere = t;
    avancer(dt);
    dessiner(dt);
  }

  const ro = new ResizeObserver(dimensionner);
  ro.observe(canvas);
  dimensionner();

  const touche = (e, bas) => {
    if (e.key === 'ArrowRight' || e.key === 'd') droite = bas;
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'a') gauche = bas;
    if (bas && (e.key === ' ' || e.key === 'Enter')) {
      // Espace ou Entrée lance, sauf sur un lien ou un bouton (qu'ils doivent activer).
      const el = document.activeElement;
      if (el && el !== document.body && el !== canvas) return;
      e.preventDefault();
      lancer();
    }
  };
  const bas = (e) => touche(e, true);
  const haut = (e) => touche(e, false);
  const souris = (e) => viser(e.clientX);
  const doigt = (e) => {
    e.preventDefault();
    viser(e.touches[0].clientX);
  };
  const posDoigt = (e) => {
    viser(e.touches[0].clientX);
    if (etat !== 'jeu') lancer();
  };
  document.addEventListener('keydown', bas);
  document.addEventListener('keyup', haut);
  canvas.addEventListener('mousemove', souris);
  canvas.addEventListener('click', lancer);
  canvas.addEventListener('touchmove', doigt, { passive: false });
  canvas.addEventListener('touchstart', posDoigt, { passive: true });
  id = requestAnimationFrame(boucle);
  surEvenement('pret', { score, vies });

  return {
    lancer,
    get etat() {
      return etat;
    },
    get score() {
      return score;
    },
    get vies() {
      return vies;
    },
    reglerReduire(r) {
      reduire = r;
      if (r) {
        eclats = [];
        trainee = [];
        secousse = 0;
      }
    },
    detruire() {
      cancelAnimationFrame(id);
      ro.disconnect();
      document.removeEventListener('keydown', bas);
      document.removeEventListener('keyup', haut);
      canvas.removeEventListener('mousemove', souris);
      canvas.removeEventListener('click', lancer);
      canvas.removeEventListener('touchmove', doigt);
      canvas.removeEventListener('touchstart', posDoigt);
    },
  };
}
