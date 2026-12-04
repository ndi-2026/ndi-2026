// Le rendu 3D du portail de la cinématique de fin, en three.js brut (pas de React : une boucle, une scène, on jette).
//
//   const scene = creerPortail(renderer, largeur, hauteur);
//   scene.rendre(t);        // t = secondes depuis le début du plan
//   scene.redimensionner(l, h);
//   scene.liberer();
//
// Portail : un tunnel temporel qui aspire la caméra (anneaux, spirales, traînées d'étoiles, cœur qui grossit).
// La ferme à humains est dessinée en 2D (ferme.js) : plus légère et plus belle en contre-jour que des corps en 3D.
import * as THREE from 'three';

// Petite texture dessinée sur un canvas : halo rond.
function textureHalo(couleurCentre = 'rgba(255,255,255,1)', couleurBord = 'rgba(255,255,255,0)') {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  const d = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  d.addColorStop(0, couleurCentre);
  d.addColorStop(0.25, couleurCentre.replace(/[\d.]+\)$/, '0.55)'));
  d.addColorStop(1, couleurBord);
  g.fillStyle = d;
  g.fillRect(0, 0, 128, 128);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// Générateur pseudo-aléatoire fixe : le même rendu à chaque fois.
function alea(graine = 46) {
  let s = graine >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const lisser = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function liberer(scene) {
  scene.traverse((o) => {
    o.geometry?.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    mats.forEach((m) => {
      m.map?.dispose();
      m.dispose();
    });
  });
}

// --------------------------------------------------------------------------------------------------------
// Portail temporel (≈ 10 s)
// --------------------------------------------------------------------------------------------------------
export function creerPortail(renderer, largeur, hauteur) {
  const r = alea(2046);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#02010a');
  scene.fog = new THREE.FogExp2('#05020f', 0.012);
  const camera = new THREE.PerspectiveCamera(70, largeur / hauteur, 0.1, 600);

  const LONGUEUR = 260; // profondeur du tunnel visible
  const groupe = new THREE.Group();
  scene.add(groupe);

  // Anneaux : des cercles de lumière qui défilent, cyan au loin, magenta puis blanc près du cœur.
  const anneaux = [];
  const NB_ANNEAUX = 70;
  for (let i = 0; i < NB_ANNEAUX; i++) {
    const rayon = 6 + Math.sin(i * 0.7) * 0.8;
    // Un anneau sur trois est brisé (arc partiel) : le tunnel a l'air d'une machine, pas d'un dessin.
    const arc = i % 3 === 0 ? Math.PI * (0.6 + r() * 1.1) : Math.PI * 2;
    const geo = new THREE.TorusGeometry(rayon, 0.025 + r() * 0.04, 6, 96, arc);
    const teinte = i % 4 === 0 ? 0.86 + r() * 0.04 : 0.5 + r() * 0.06; // surtout cyan, un peu de magenta
    const mat = new THREE.MeshBasicMaterial({
      color: new THREE.Color().setHSL(teinte, 1, 0.55),
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const m = new THREE.Mesh(geo, mat);
    m.position.z = -(i / NB_ANNEAUX) * LONGUEUR;
    m.userData = { phase: r() * Math.PI * 2, vitesse: (r() - 0.5) * 0.6 };
    groupe.add(m);
    anneaux.push(m);
  }

  // Spirales : six hélices qui tournent autour de l'axe (les parois du tunnel).
  const spirales = new THREE.Group();
  for (let k = 0; k < 6; k++) {
    const pts = [];
    for (let j = 0; j <= 600; j++) {
      const z = -(j / 600) * LONGUEUR * 1.2;
      const a = (k / 6) * Math.PI * 2 + (z * Math.PI * 2) / 70; // un tour tous les 70 : raccord invisible
      const rr = 5.2 + Math.sin(z * 0.05 + k) * 0.6;
      pts.push(new THREE.Vector3(Math.cos(a) * rr, Math.sin(a) * rr, z));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({
      color: k % 2 ? '#ff3bd4' : '#38e8ff',
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    spirales.add(new THREE.Line(geo, mat));
  }
  scene.add(spirales);

  // Traînées : des milliers de particules étirées le long de l'axe (effet « saut dans le temps »).
  const NB_TRAINEES = 2600;
  const posTrainees = new Float32Array(NB_TRAINEES * 6);
  const colTrainees = new Float32Array(NB_TRAINEES * 6);
  const infoTrainees = [];
  const c = new THREE.Color();
  for (let i = 0; i < NB_TRAINEES; i++) {
    const a = r() * Math.PI * 2;
    const rr = 1.2 + Math.pow(r(), 0.6) * 4.6;
    infoTrainees.push({ a, rr, z: -r() * LONGUEUR, v: 0.6 + r() * 1.4, l: 0.6 + r() * 2.5 });
    c.setHSL(r() < 0.5 ? 0.52 : 0.85, 1, 0.55 + r() * 0.35);
    colTrainees.set([c.r, c.g, c.b, c.r * 0.1, c.g * 0.1, c.b * 0.1], i * 6);
  }
  const geoTrainees = new THREE.BufferGeometry();
  geoTrainees.setAttribute('position', new THREE.BufferAttribute(posTrainees, 3));
  geoTrainees.setAttribute('color', new THREE.BufferAttribute(colTrainees, 3));
  const trainees = new THREE.LineSegments(
    geoTrainees,
    new THREE.LineBasicMaterial({
      vertexColors: true,
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    }),
  );
  scene.add(trainees);

  // Poussière lumineuse autour de la caméra.
  const NB_GRAINS = 1500;
  const posGrains = new Float32Array(NB_GRAINS * 3);
  for (let i = 0; i < NB_GRAINS; i++) {
    const a = r() * Math.PI * 2;
    const rr = r() * 6;
    posGrains.set([Math.cos(a) * rr, Math.sin(a) * rr, -r() * LONGUEUR], i * 3);
  }
  const geoGrains = new THREE.BufferGeometry();
  geoGrains.setAttribute('position', new THREE.BufferAttribute(posGrains, 3));
  const grains = new THREE.Points(
    geoGrains,
    new THREE.PointsMaterial({
      size: 0.06,
      map: textureHalo('rgba(200,240,255,1)'),
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      color: '#bfefff',
    }),
  );
  scene.add(grains);

  // Le cœur du portail : un halo blanc-bleu au fond, qui grossit jusqu'à tout avaler.
  const coeur = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textureHalo('rgba(230,250,255,1)'),
      color: '#e8fbff',
      transparent: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  coeur.scale.set(30, 30, 1);
  scene.add(coeur);
  const couronne = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textureHalo('rgba(255,60,200,1)'),
      color: '#ff4fd0',
      transparent: true,
      opacity: 0.35,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  couronne.scale.set(40, 40, 1);
  scene.add(couronne);

  let zCam = 0;
  let tPrec = 0;
  function rendre(t) {
    const dt = Math.min(0.05, Math.max(0, t - tPrec));
    tPrec = t;
    // Accélération : on avance de plus en plus vite.
    const vitesse = 14 + Math.pow(t, 2.1) * 3.2;
    zCam -= vitesse * dt;
    camera.position.set(Math.sin(t * 0.7) * 0.6, Math.cos(t * 0.9) * 0.4, zCam);
    camera.rotation.z = t * 0.25 + Math.pow(Math.max(0, t - 5), 2) * 0.12;
    camera.fov = 70 + lisser(4, 10, t) * 40; // le champ s'ouvre : la vitesse « déforme » l'image
    camera.updateProjectionMatrix();

    // Anneaux et spirales recyclés devant la caméra.
    for (const a of anneaux) {
      if (a.position.z > zCam + 2) a.position.z -= LONGUEUR;
      a.rotation.z = t * a.userData.vitesse + a.userData.phase;
      const proche = 1 - Math.min(1, (zCam - a.position.z) / LONGUEUR);
      a.material.opacity = 0.25 + proche * 0.75;
      const s = 1 + Math.sin(t * 3 + a.userData.phase) * 0.04 - lisser(6, 10, t) * 0.35;
      a.scale.set(s, s, 1);
    }
    spirales.position.z = zCam + (((-zCam % 70) + 70) % 70) + 70; // multiple de 70 : la spirale ne saute pas
    spirales.rotation.z = -t * 0.8;

    for (let i = 0; i < NB_TRAINEES; i++) {
      const p = infoTrainees[i];
      if (p.z > zCam + 1) p.z -= LONGUEUR;
      const a = p.a + t * 0.6;
      const x = Math.cos(a) * p.rr;
      const y = Math.sin(a) * p.rr;
      const l = p.l * (1 + vitesse * 0.08);
      posTrainees.set([x, y, p.z, x, y, p.z - l], i * 6);
    }
    geoTrainees.attributes.position.needsUpdate = true;

    grains.position.z = zCam + (((-zCam % LONGUEUR) + LONGUEUR) % LONGUEUR);
    grains.rotation.z = t * 0.3;

    coeur.position.set(0, 0, zCam - 120 + lisser(6, 10, t) * 100);
    const s = 22 + lisser(3, 10, t) * 160;
    coeur.scale.set(s, s, 1);
    couronne.position.copy(coeur.position);
    couronne.scale.set(s * 1.6, s * 1.6, 1);
    couronne.material.opacity = 0.35 + lisser(6, 10, t) * 0.4;
    couronne.material.rotation = t * 0.5;

    renderer.render(scene, camera);
  }

  return {
    rendre,
    redimensionner(l, h) {
      camera.aspect = l / h;
      camera.updateProjectionMatrix();
    },
    liberer: () => liberer(scene),
  };
}

