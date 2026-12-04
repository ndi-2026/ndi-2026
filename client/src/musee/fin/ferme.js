// La ferme à humains de Fable Omega, dessinée en 2D sur un canvas (pas de 3D : léger, et plus beau en contre-jour).
//
//   const scene = creerFerme(ctx, largeur, hauteur);
//   scene.rendre(t);          // t = secondes depuis le début du plan
//   scene.redimensionner(l, h);
//
// Une halle sans fin en perspective : de chaque côté de l'allée, des colonnes de capsules sur trois étages.
// Chaque capsule est une image préparée une seule fois (verre vert, liquide lumineux, corps en ombre chinoise
// qui flotte tête basse, tuyau, voyant rouge) ; à chaque image on ne fait que la poser, plus ou moins grande et
// noyée dans le brouillard. La caméra avance dans l'allée et s'arrête devant la capsule 47, vide, posée au milieu.

const lisser = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function alea(graine = 46) {
  let s = graine >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

// Corps en ombre chinoise : tête basse, épaules tombantes, bras le long du corps, jambes un peu repliées.
function silhouette(g, cx, haut, h, variante) {
  const u = h / 100; // 100 unités = hauteur du corps
  g.save();
  g.translate(cx, haut);
  g.rotate((variante - 1) * 0.05);
  g.beginPath();
  // tête (penchée vers l'avant)
  g.ellipse(2 * u, 7 * u, 6 * u, 7.2 * u, 0.25, 0, Math.PI * 2);
  g.moveTo(-3 * u, 14 * u);
  // cou et épaules
  g.bezierCurveTo(-4 * u, 17 * u, -14 * u, 18 * u, -16 * u, 22 * u);
  // bras gauche
  g.bezierCurveTo(-19 * u, 30 * u, -18 * u, 44 * u, -16 * u, 54 * u);
  g.bezierCurveTo(-15 * u, 57 * u, -12 * u, 57 * u, -12 * u, 53 * u);
  g.bezierCurveTo(-12 * u, 44 * u, -11 * u, 36 * u, -10 * u, 32 * u);
  // flanc, hanche
  g.bezierCurveTo(-11 * u, 42 * u, -12 * u, 50 * u, -10 * u, 56 * u);
  // jambe gauche (genou un peu plié)
  g.bezierCurveTo(-11 * u, 66 * u, -7 * u + variante * u, 74 * u, -8 * u, 84 * u);
  g.bezierCurveTo(-8 * u, 92 * u, -7 * u, 98 * u, -4 * u, 100 * u);
  g.lineTo(-1 * u, 100 * u);
  g.bezierCurveTo(-1 * u, 90 * u, -1 * u, 72 * u, 0, 62 * u);
  // jambe droite
  g.bezierCurveTo(1 * u, 72 * u, 2 * u, 90 * u, 2 * u, 100 * u);
  g.lineTo(5 * u, 100 * u);
  g.bezierCurveTo(8 * u, 96 * u, 8 * u, 90 * u, 8 * u, 84 * u);
  g.bezierCurveTo(9 * u - variante * u, 74 * u, 12 * u, 66 * u, 10 * u, 56 * u);
  // hanche, flanc droit
  g.bezierCurveTo(12 * u, 50 * u, 11 * u, 42 * u, 10 * u, 32 * u);
  g.bezierCurveTo(11 * u, 36 * u, 12 * u, 44 * u, 12 * u, 53 * u);
  g.bezierCurveTo(12 * u, 57 * u, 15 * u, 57 * u, 16 * u, 54 * u);
  // bras droit, épaule
  g.bezierCurveTo(18 * u, 44 * u, 19 * u, 30 * u, 16 * u, 22 * u);
  g.bezierCurveTo(14 * u, 18 * u, 5 * u, 17 * u, 5 * u, 14 * u);
  g.closePath();
  g.fill();
  g.restore();
}

// Une capsule (largeur l, hauteur h), dessinée une fois dans un canvas à part.
function dessinerCapsule({ vide = false, variante = 1 } = {}) {
  const l = 160;
  const h = 440;
  const c = document.createElement('canvas');
  c.width = l;
  c.height = h;
  const g = c.getContext('2d');
  const capot = 34;
  const verreH = h - capot * 2;
  const teinte = vide ? [90, 255, 160] : [70, 220, 200];
  const rgba = (a) => `rgba(${teinte[0]},${teinte[1]},${teinte[2]},${a})`;

  // Liquide : lumineux au centre, qui éclaire le corps par derrière (contre-jour).
  const fond = g.createRadialGradient(l / 2, h * 0.45, 4, l / 2, h * 0.45, verreH * 0.62);
  fond.addColorStop(0, rgba(vide ? 0.9 : 0.75));
  fond.addColorStop(0.45, rgba(0.32));
  fond.addColorStop(1, rgba(0.08));
  g.fillStyle = fond;
  g.fillRect(10, capot, l - 20, verreH);

  // Bulles qui montent (fixes dans l'image : le mouvement vient du léger flottement à l'affichage).
  const r = alea(variante * 97 + (vide ? 7 : 0));
  g.fillStyle = rgba(0.55);
  for (let i = 0; i < 26; i++) {
    g.beginPath();
    g.arc(18 + r() * (l - 36), capot + 8 + r() * (verreH - 16), 0.8 + r() * 2.2, 0, Math.PI * 2);
    g.fill();
  }

  if (!vide) {
    // Tuyau du couvercle jusqu'à la nuque.
    g.strokeStyle = 'rgba(4,12,12,0.9)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(l / 2 + 6, capot);
    g.bezierCurveTo(l / 2 + 14, capot + 30, l / 2 - 2, capot + 40, l / 2 + 2, capot + 52);
    g.stroke();
    // Le corps, en ombre chinoise, avec un liseré de lumière sur les bords.
    g.shadowColor = rgba(0.9);
    g.shadowBlur = 10;
    g.fillStyle = '#041010';
    silhouette(g, l / 2, capot + 44, verreH - 64, variante);
    g.shadowBlur = 0;
  } else {
    // Capsule 47 : vide, le tuyau pend, en attente.
    g.strokeStyle = 'rgba(4,20,12,0.9)';
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(l / 2 + 6, capot);
    g.bezierCurveTo(l / 2 + 20, capot + 60, l / 2 - 30, capot + 90, l / 2 - 10, capot + 140);
    g.stroke();
  }

  // Verre : reflets verticaux et bords plus clairs (cylindre).
  const verre = g.createLinearGradient(10, 0, l - 10, 0);
  verre.addColorStop(0, rgba(0.55));
  verre.addColorStop(0.12, rgba(0.08));
  verre.addColorStop(0.3, 'rgba(255,255,255,0.10)');
  verre.addColorStop(0.36, rgba(0.04));
  verre.addColorStop(0.85, rgba(0.06));
  verre.addColorStop(1, rgba(0.6));
  g.fillStyle = verre;
  g.fillRect(10, capot, l - 20, verreH);

  // Capots métalliques, haut et bas.
  for (const y of [0, h - capot]) {
    const m = g.createLinearGradient(0, 0, l, 0);
    m.addColorStop(0, '#10161a');
    m.addColorStop(0.35, '#4a5660');
    m.addColorStop(0.55, '#26313a');
    m.addColorStop(1, '#0b1013');
    g.fillStyle = m;
    g.beginPath();
    g.roundRect(0, y, l, capot, 8);
    g.fill();
    g.fillStyle = 'rgba(255,255,255,0.08)';
    g.fillRect(4, y + (y ? 4 : capot - 6), l - 8, 2);
  }
  // Voyant : rouge (en service) ou vert (en attente).
  g.fillStyle = vide ? '#5dff9e' : '#ff2a3a';
  g.shadowColor = g.fillStyle;
  g.shadowBlur = 8;
  g.fillRect(l / 2 - 10, h - capot + 14, 20, 5);
  g.shadowBlur = 0;
  return c;
}

export function creerFerme(ctx, largeur, hauteur) {
  let L = largeur;
  let H = hauteur;
  const r = alea(2046);
  const capsules = [1, 0, 2].map((variante) => dessinerCapsule({ variante }));
  const capsule47 = dessinerCapsule({ vide: true, variante: 3 });

  // Monde : x à droite, y en haut (sol = 0), z = profondeur devant la caméra.
  const POD_L = 1.1; // largeur d'une capsule
  const POD_H = POD_L * (440 / 160);
  const ALLEE = 2.2; // demi-largeur de l'allée
  const PAS_X = 1.5;
  const PAS_Y = POD_H + 0.35;
  const PAS_Z = 2.4;
  const COLONNES = 3;
  const ETAGES = 3;
  const PLAFOND = ETAGES * PAS_Y + 1.2;
  const OEIL = 1.7; // hauteur de la caméra
  const RANGEES = 22; // rangées visibles devant la caméra
  const Z47 = 44; // la capsule 47, au milieu de l'allée
  const ARRET = 3.9; // la caméra s'arrête à cette distance d'elle

  // Ce qui ne bouge pas d'une rangée à l'autre : variante de chaque capsule, impulsions dans les câbles.
  const variantes = Array.from({ length: 64 * COLONNES * ETAGES * 2 }, () => Math.floor(r() * 3));
  const phases = variantes.map(() => r());
  const poussiere = Array.from({ length: 70 }, () => ({ x: r(), y: r(), v: 0.01 + r() * 0.03, t: 0.6 + r() * 1.6 }));

  const projeter = (x, y, z) => {
    const f = H * 0.95;
    return { x: L / 2 + (x / z) * f, y: H * 0.5 - ((y - OEIL) / z) * f, s: f / z };
  };

  function rendre(t) {
    const g = ctx;
    // Trajet : avance régulière, puis ralentit jusqu'à s'arrêter devant la 47.
    const camZ = (Z47 - ARRET) * (1 - Math.pow(1 - Math.min(1, t / 12.5), 2.2));
    const balance = Math.sin(t * 0.9) * 0.05;

    // Fond : noir bleuté, avec la lueur du mur de serveurs au bout de l'allée.
    g.globalAlpha = 1;
    g.fillStyle = '#03070a';
    g.fillRect(0, 0, L, H);
    const fuite = projeter(balance, OEIL, 1000);
    const lueur = g.createRadialGradient(fuite.x, fuite.y, 0, fuite.x, fuite.y, H * 0.75);
    lueur.addColorStop(0, 'rgba(150,230,255,0.55)');
    lueur.addColorStop(0.12, 'rgba(60,150,170,0.22)');
    lueur.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = lueur;
    g.fillRect(0, 0, L, H);

    // Sol : bandes lumineuses le long de l'allée.
    for (const cote of [-1, 1]) {
      const a = projeter(cote * (ALLEE - 0.25) - balance, 0, 0.6);
      const b = projeter(cote * (ALLEE - 0.25) - balance, 0, 120);
      const d = g.createLinearGradient(a.x, a.y, b.x, b.y);
      d.addColorStop(0, 'rgba(90,220,255,0.9)');
      d.addColorStop(1, 'rgba(90,220,255,0)');
      g.strokeStyle = d;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.stroke();
    }

    // Les objets à dessiner, du plus loin au plus proche.
    const liste = [];
    const premiere = Math.floor(camZ / PAS_Z);
    for (let k = premiere; k < premiere + RANGEES; k++) {
      const z = 2 + k * PAS_Z - camZ;
      if (z < 0.35) continue;
      for (const cote of [-1, 1]) {
        for (let c = 0; c < COLONNES; c++) {
          for (let e = 0; e < ETAGES; e++) {
            const n = ((((k * 2 + (cote + 1) / 2) * COLONNES + c) * ETAGES + e) % variantes.length + variantes.length) % variantes.length;
            liste.push({ z: z + c * 0.01, x: cote * (ALLEE + POD_L / 2 + 0.25 + c * PAS_X), y: e * PAS_Y, n, c });
          }
        }
      }
      // Néon au plafond, au-dessus de l'allée, toutes les deux rangées.
      if (k % 2 === 0) liste.push({ z, neon: true });
    }
    liste.push({ z: Z47 - camZ, x: 0, y: 0, p47: true });
    liste.sort((a, b) => b.z - a.z);

    const brouillard = (z) => Math.exp(-z * 0.075);
    for (const o of liste) {
      if (o.z < 0.3) continue;
      const vis = brouillard(o.z);
      if (o.neon) {
        const p = projeter(-balance, PLAFOND - 0.2, o.z);
        const clignote = Math.sin(t * 37 + o.z * 3) > 0.96 ? 0.3 : 1;
        g.globalAlpha = vis * clignote;
        g.fillStyle = '#e6f7ff';
        g.fillRect(p.x - 0.8 * p.s, p.y - 0.04 * p.s, 1.6 * p.s, 0.08 * p.s);
        // Cône de lumière vers le sol.
        const sol = projeter(-balance, 0, o.z);
        const cone = g.createLinearGradient(0, p.y, 0, sol.y);
        cone.addColorStop(0, 'rgba(170,225,255,0.16)');
        cone.addColorStop(1, 'rgba(170,225,255,0)');
        g.fillStyle = cone;
        g.beginPath();
        g.moveTo(p.x - 0.7 * p.s, p.y);
        g.lineTo(p.x + 0.7 * p.s, p.y);
        g.lineTo(sol.x + 2.2 * p.s, sol.y);
        g.lineTo(sol.x - 2.2 * p.s, sol.y);
        g.closePath();
        g.fill();
        continue;
      }
      const flotte = o.p47 ? 0 : Math.sin(t * 1.3 + phases[o.n] * 6) * 0.03;
      const bas = projeter(o.x - balance, o.y, o.z);
      const largeurPx = POD_L * bas.s;
      const hauteurPx = POD_H * bas.s;
      if (bas.x + largeurPx < -50 || bas.x - largeurPx > L + 50) continue;
      g.globalAlpha = o.p47 ? Math.max(vis, 0.35) : vis;
      // Câble vers le plafond, avec une impulsion d'énergie qui monte.
      if (!o.p47) {
        const haut = projeter(o.x - balance, o.y + POD_H, o.z);
        const plafond = projeter(o.x - balance, PLAFOND, o.z);
        g.strokeStyle = 'rgba(10,22,26,1)';
        g.lineWidth = Math.max(1, 0.06 * bas.s);
        g.beginPath();
        g.moveTo(haut.x, haut.y);
        g.lineTo(plafond.x, plafond.y);
        g.stroke();
        const f = (t * 0.55 + phases[o.n]) % 1;
        const py = haut.y + (plafond.y - haut.y) * f;
        g.fillStyle = 'rgba(140,250,255,0.9)';
        g.beginPath();
        g.arc(haut.x, py, Math.max(1, 0.05 * bas.s), 0, Math.PI * 2);
        g.fill();
      }
      const img = o.p47 ? capsule47 : capsules[variantes[o.n]];
      g.drawImage(img, bas.x - largeurPx / 2, bas.y - hauteurPx + flotte * bas.s, largeurPx, hauteurPx);
    }
    g.globalAlpha = 1;

    // Brume au ras du sol et poussière dans la lumière.
    const brume = g.createLinearGradient(0, H * 0.55, 0, H);
    brume.addColorStop(0, 'rgba(40,90,100,0)');
    brume.addColorStop(1, 'rgba(40,90,100,0.18)');
    g.fillStyle = brume;
    g.fillRect(0, H * 0.55, L, H * 0.45);
    g.fillStyle = 'rgba(200,240,255,0.5)';
    for (const p of poussiere) {
      const y = ((p.y - t * p.v) % 1 + 1) % 1;
      g.globalAlpha = 0.25 + 0.25 * Math.sin(t * p.t + p.x * 10);
      g.fillRect(p.x * L + Math.sin(t * 0.3 + p.y * 9) * 8, y * H, 1.5, 1.5);
    }
    g.globalAlpha = 1;
  }

  return {
    rendre,
    redimensionner(l, h) {
      L = l;
      H = h;
    },
    liberer() {},
  };
}
