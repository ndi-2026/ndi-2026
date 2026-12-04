// Les deux rendus 3D de la cinématique de fin, en three.js brut (pas de React : une boucle, une scène, on jette).
//
//   const scene = creerPortail(renderer, largeur, hauteur);   // ou creerFerme(...)
//   scene.rendre(t);        // t = secondes depuis le début du plan
//   scene.redimensionner(l, h);
//   scene.liberer();
//
// Portail : un tunnel temporel qui aspire la caméra (anneaux, spirales, traînées d'étoiles, cœur qui grossit).
// Ferme : la ferme à humains de Fable Omega. Une halle sans fin de capsules sur plusieurs étages, un corps dans
// chacune, des câbles vers le plafond où l'énergie remonte en impulsions ; la caméra avance dans l'allée et finit
// face à une capsule vide, marquée 47 (le joueur : Unit-46 était le précédent).
import * as THREE from 'three';

// Petites textures dessinées sur un canvas : halo rond, étiquette de capsule.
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

function textureTexte(lignes, { largeur = 512, hauteur = 256, fond = 'rgba(0,0,0,0)', couleur = '#cfe8ff' } = {}) {
  const c = document.createElement('canvas');
  c.width = largeur;
  c.height = hauteur;
  const g = c.getContext('2d');
  g.fillStyle = fond;
  g.fillRect(0, 0, largeur, hauteur);
  g.fillStyle = couleur;
  g.textBaseline = 'top';
  let y = 16;
  for (const { texte, taille = 40, gras = false } of lignes) {
    g.font = `${gras ? '700' : '400'} ${taille}px "IBM Plex Mono", monospace`;
    g.fillText(texte, 20, y);
    y += taille * 1.25;
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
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

// --------------------------------------------------------------------------------------------------------
// Ferme à humains (≈ 14 s)
// --------------------------------------------------------------------------------------------------------
export function creerFerme(renderer, largeur, hauteur) {
  const r = alea(46);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color('#04070a');
  scene.fog = new THREE.FogExp2('#071016', 0.022);
  const camera = new THREE.PerspectiveCamera(55, largeur / hauteur, 0.1, 400);

  // Lumière froide, comme un entrepôt de serveurs.
  scene.add(new THREE.HemisphereLight('#7fb6c9', '#05070a', 0.55));
  const lune = new THREE.DirectionalLight('#9fd4ff', 0.6);
  lune.position.set(10, 30, 10);
  scene.add(lune);

  // Disposition : allée centrale le long de -z ; de chaque côté, des colonnes de capsules sur 4 étages.
  const RANGEES = 34; // le long de l'allée
  const COLONNES = 9; // de chaque côté
  const ETAGES = 4;
  const PAS_Z = 3.4;
  const PAS_X = 2.6;
  const PAS_Y = 3.3;
  const ALLEE = 3.2; // demi-largeur de l'allée
  const capsules = [];
  for (let k = 0; k < RANGEES; k++) {
    for (const cote of [-1, 1]) {
      for (let col = 0; col < COLONNES; col++) {
        for (let e = 0; e < ETAGES; e++) {
          capsules.push({
            x: cote * (ALLEE + 1.3 + col * PAS_X),
            y: 1.55 + e * PAS_Y,
            z: -6 - k * PAS_Z,
            cote,
            vide: false,
          });
        }
      }
    }
  }
  // La capsule 47 : au premier étage, à droite, au bout du trajet de la caméra. Elle est vide.
  const RANGEE_47 = 17;
  const cible = capsules.find((p) => p.cote === 1 && p.z === -6 - RANGEE_47 * PAS_Z && p.y === 1.55 && p.x < ALLEE + 2);
  cible.vide = true;

  const N = capsules.length;
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const v = new THREE.Vector3();
  const echelle = new THREE.Vector3(1, 1, 1);

  // Socles et couvercles métalliques.
  const geoSocle = new THREE.CylinderGeometry(0.95, 1.05, 0.28, 24);
  const matMetal = new THREE.MeshStandardMaterial({ color: '#56626b', metalness: 0.45, roughness: 0.45 });
  const socles = new THREE.InstancedMesh(geoSocle, matMetal, N * 2);
  // Verre : légèrement teinté vert-cyan, lumineux (liquide nutritif).
  const geoVerre = new THREE.CylinderGeometry(0.82, 0.82, 2.5, 24, 1, true);
  const matVerre = new THREE.MeshStandardMaterial({
    color: '#4fd6c4',
    emissive: '#0f5a52',
    emissiveIntensity: 0.9,
    transparent: true,
    opacity: 0.32,
    roughness: 0.1,
    metalness: 0.1,
    side: THREE.DoubleSide,
    depthWrite: false,
  });
  const verres = new THREE.InstancedMesh(geoVerre, matVerre, N);
  // Corps : torse, tête, jambes repliées. Peau pâle sous la lumière verte.
  const matPeau = new THREE.MeshStandardMaterial({ color: '#b9a89a', emissive: '#1d3a33', roughness: 0.7 });
  const geoTorse = new THREE.CapsuleGeometry(0.26, 0.75, 6, 12);
  const geoTete = new THREE.SphereGeometry(0.2, 14, 12);
  const geoJambes = new THREE.CapsuleGeometry(0.2, 0.6, 6, 10);
  const geoBras = new THREE.CapsuleGeometry(0.075, 0.62, 4, 8);
  const bras = new THREE.InstancedMesh(geoBras, matPeau, N * 2);
  // Tuyau respiratoire : de la tête jusqu'au couvercle de la capsule.
  const geoTuyau = new THREE.CylinderGeometry(0.035, 0.035, 1, 6);
  const tuyaux = new THREE.InstancedMesh(geoTuyau, new THREE.MeshStandardMaterial({ color: '#1b2a2c', roughness: 0.6 }), N);
  const torses = new THREE.InstancedMesh(geoTorse, matPeau, N);
  const tetes = new THREE.InstancedMesh(geoTete, matPeau, N);
  const jambes = new THREE.InstancedMesh(geoJambes, matPeau, N);
  // Câbles : du sommet de la capsule jusqu'au plafond.
  const PLAFOND = 1.55 + ETAGES * PAS_Y + 2.5;
  const geoCable = new THREE.CylinderGeometry(0.05, 0.05, 1, 6);
  const matCable = new THREE.MeshStandardMaterial({ color: '#0d1114', metalness: 0.6, roughness: 0.5 });
  const cables = new THREE.InstancedMesh(geoCable, matCable, N);
  // Voyants : rouge (corps en service), vert pour la capsule 47 (« en attente »).
  const geoVoyant = new THREE.BoxGeometry(0.16, 0.06, 0.04);
  const matVoyant = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  const voyants = new THREE.InstancedMesh(geoVoyant, matVoyant, N);

  const rouge = new THREE.Color('#ff2a3a');
  const vert = new THREE.Color('#38ff8a');
  capsules.forEach((p, i) => {
    const tourne = p.cote === 1 ? -Math.PI / 2 : Math.PI / 2; // face à l'allée
    q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), tourne);
    m4.compose(v.set(p.x, p.y - 1.39, p.z), q, echelle);
    socles.setMatrixAt(i * 2, m4);
    m4.compose(v.set(p.x, p.y + 1.39, p.z), q, echelle);
    socles.setMatrixAt(i * 2 + 1, m4);
    m4.compose(v.set(p.x, p.y, p.z), q, echelle);
    verres.setMatrixAt(i, m4);

    // Corps légèrement penché, tête basse, qui flotte : jamais deux pareils.
    const visible = p.vide ? 0 : 1;
    const penche = (r() - 0.5) * 0.25;
    const qc = new THREE.Quaternion().setFromEuler(new THREE.Euler(penche, tourne, (r() - 0.5) * 0.15));
    m4.compose(v.set(p.x, p.y + 0.15, p.z), qc, echelle.clone().multiplyScalar(visible));
    torses.setMatrixAt(i, m4);
    m4.compose(v.set(p.x + (r() - 0.5) * 0.05, p.y + 0.85, p.z + (r() - 0.5) * 0.05), qc, echelle.clone().multiplyScalar(visible));
    tetes.setMatrixAt(i, m4);
    m4.compose(v.set(p.x, p.y - 0.75, p.z), qc, echelle.clone().multiplyScalar(visible));
    jambes.setMatrixAt(i, m4);
    // Bras le long du corps (de part et d'autre, perpendiculairement à l'allée).
    for (const k of [-1, 1]) {
      const qb = new THREE.Quaternion().setFromEuler(new THREE.Euler(k * 0.12, 0, 0));
      m4.compose(v.set(p.x, p.y + 0.12, p.z + k * 0.36), qb, echelle.clone().multiplyScalar(visible));
      bras.setMatrixAt(i * 2 + (k + 1) / 2, m4);
    }
    m4.compose(v.set(p.x, p.y + 1.17, p.z), new THREE.Quaternion(), new THREE.Vector3(visible, 0.45 * visible, visible));
    tuyaux.setMatrixAt(i, m4);
    if (p.vide) {
      m4.compose(v.set(p.x, p.y, p.z), q, new THREE.Vector3(0, 0, 0));
      verres.setMatrixAt(i, m4); // la capsule 47 a son propre verre, plus bas
    }

    const hautCable = PLAFOND - (p.y + 1.53);
    m4.compose(
      v.set(p.x, p.y + 1.53 + hautCable / 2, p.z),
      new THREE.Quaternion(),
      new THREE.Vector3(1, hautCable, 1),
    );
    cables.setMatrixAt(i, m4);

    const dx = p.cote === 1 ? -0.98 : 0.98;
    m4.compose(v.set(p.x + dx, p.y - 1.39, p.z), q, echelle.set(1, 1, 1));
    voyants.setMatrixAt(i, m4);
    voyants.setColorAt(i, p.vide ? vert : rouge);
  });
  [socles, verres, torses, tetes, jambes, bras, tuyaux, cables, voyants].forEach((m) => {
    m.instanceMatrix.needsUpdate = true;
    scene.add(m);
  });
  voyants.instanceColor.needsUpdate = true;

  // Impulsions d'énergie qui montent dans les câbles (un sous-ensemble, sinon c'est trop lourd).
  const NB_IMPULSIONS = 700;
  const impulsions = new THREE.InstancedMesh(
    new THREE.SphereGeometry(0.09, 8, 6),
    new THREE.MeshBasicMaterial({ color: '#7ff6ff', fog: true }),
    NB_IMPULSIONS,
  );
  const infoImpulsions = Array.from({ length: NB_IMPULSIONS }, () => {
    let p;
    do p = capsules[Math.floor(r() * N)];
    while (p.vide);
    return { p, phase: r(), vitesse: 0.25 + r() * 0.35 };
  });
  scene.add(impulsions);

  // Sol : dalles sombres, une ligne lumineuse de chaque côté de l'allée.
  const sol = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 220),
    new THREE.MeshStandardMaterial({ color: '#0a0e11', metalness: 0.7, roughness: 0.45 }),
  );
  sol.rotation.x = -Math.PI / 2;
  sol.position.set(0, 0, -100);
  scene.add(sol);
  const grille = new THREE.GridHelper(220, 110, '#16323a', '#0e1c21');
  grille.position.set(0, 0.01, -100);
  scene.add(grille);
  for (const cote of [-1, 1]) {
    const bande = new THREE.Mesh(
      new THREE.PlaneGeometry(0.08, 200),
      new THREE.MeshBasicMaterial({ color: '#36d7ff' }),
    );
    bande.rotation.x = -Math.PI / 2;
    bande.position.set(cote * (ALLEE - 0.4), 0.02, -100);
    scene.add(bande);
  }

  // Plafond : grosses conduites le long de la halle, et rampes de néons froids au-dessus de l'allée.
  const geoConduite = new THREE.CylinderGeometry(0.7, 0.7, 220, 16, 1, true);
  const matConduite = new THREE.MeshStandardMaterial({ color: '#2c363d', metalness: 0.5, roughness: 0.5 });
  for (let i = -COLONNES; i <= COLONNES; i++) {
    if (i === 0) continue;
    const conduite = new THREE.Mesh(geoConduite, matConduite);
    conduite.rotation.x = Math.PI / 2;
    conduite.position.set(Math.sign(i) * (ALLEE + 1.3 + (Math.abs(i) - 1) * PAS_X), PLAFOND + 0.6, -100);
    scene.add(conduite);
  }
  const neons = [];
  const halo = textureHalo('rgba(170,225,255,1)');
  for (let k = 0; k < 24; k++) {
    const z = -4 - k * 8;
    const neon = new THREE.Mesh(new THREE.BoxGeometry(1.8, 0.08, 0.25), new THREE.MeshBasicMaterial({ color: '#d8f2ff' }));
    neon.position.set(0, PLAFOND - 0.3, z);
    scene.add(neon);
    // Cône de lumière (faux volume) sous chaque néon.
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry(3.2, PLAFOND - 0.3, 24, 1, true),
      new THREE.MeshBasicMaterial({
        color: '#6fc6ff',
        transparent: true,
        opacity: 0.045,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    );
    cone.position.set(0, (PLAFOND - 0.3) / 2, z);
    scene.add(cone);
    const lueur = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: halo, color: '#bfe6ff', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }),
    );
    lueur.scale.set(4, 2, 1);
    lueur.position.copy(neon.position);
    scene.add(lueur);
    neons.push({ neon, cone, lueur, phase: r() * 100 });
    if (k % 4 === 0) {
      const l = new THREE.PointLight('#9fd8ff', 18, 22, 1.6);
      l.position.set(0, PLAFOND - 1, z);
      scene.add(l);
    }
  }

  // Au fond : le mur de serveurs de Fable Omega, une grille de diodes qui clignotent.
  const NB_DIODES = 1400;
  const diodes = new THREE.InstancedMesh(
    new THREE.PlaneGeometry(0.22, 0.08),
    new THREE.MeshBasicMaterial({ color: '#ffffff', fog: false, transparent: true, opacity: 0.85 }),
    NB_DIODES,
  );
  const couleursDiodes = [new THREE.Color('#ff2a3a'), new THREE.Color('#38e8ff'), new THREE.Color('#ffffff')];
  for (let i = 0; i < NB_DIODES; i++) {
    m4.makeTranslation((r() - 0.5) * 60, 0.5 + r() * (PLAFOND + 2), -6 - RANGEES * PAS_Z - 6);
    diodes.setMatrixAt(i, m4);
    diodes.setColorAt(i, couleursDiodes[Math.floor(r() * 3)].clone().multiplyScalar(0.4 + r() * 0.6));
  }
  diodes.instanceColor.needsUpdate = true;
  scene.add(diodes);

  // La capsule 47 : vide, ouverte, éclairée de vert de l'intérieur, fond opaque (on ne voit pas la rangée derrière),
  // et le tuyau qui pend, prêt à être branché.
  const capsule47 = new THREE.Group();
  capsule47.position.set(cible.x, cible.y, cible.z);
  const verre47 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.82, 0.82, 2.5, 32, 1, true, Math.PI * 0.15, Math.PI * 1.15),
    new THREE.MeshStandardMaterial({
      color: '#6dffb0',
      emissive: '#1d7a4a',
      emissiveIntensity: 1.2,
      transparent: true,
      opacity: 0.38,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
  );
  verre47.rotation.y = Math.PI * 0.85; // l'ouverture face à l'allée
  capsule47.add(verre47);
  const fond47 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.8, 2.5, 24, 1, true, -Math.PI / 2, Math.PI),
    new THREE.MeshStandardMaterial({ color: '#0c1a14', emissive: '#0b3a22', roughness: 0.8, side: THREE.DoubleSide }),
  );
  capsule47.add(fond47);
  const tuyau47 = new THREE.Mesh(
    new THREE.CylinderGeometry(0.035, 0.035, 1.1, 6),
    new THREE.MeshStandardMaterial({ color: '#1b2a2c', roughness: 0.6 }),
  );
  tuyau47.position.set(-0.15, 0.78, 0.1);
  tuyau47.rotation.z = 0.25;
  capsule47.add(tuyau47);
  const lumiere47 = new THREE.PointLight('#5dff9e', 6, 6, 1.5);
  lumiere47.position.set(-0.3, 0.3, 0);
  capsule47.add(lumiere47);
  scene.add(capsule47);

  // Étiquettes : au-dessus de la capsule 47, et un panneau de la halle.
  const etiquette47 = new THREE.Mesh(
    new THREE.PlaneGeometry(1.3, 0.65),
    new THREE.MeshBasicMaterial({
      map: textureTexte(
        [
          { texte: 'SPÉCIMEN 47', taille: 54, gras: true },
          { texte: 'ÉTAT : EN ATTENTE', taille: 34 },
          { texte: 'ORIGINE : 2026', taille: 34 },
        ],
        { fond: 'rgba(4,20,14,0.85)', couleur: '#5dff9e' },
      ),
      transparent: true,
    }),
  );
  etiquette47.position.set(cible.x - 1.12, cible.y + 1.95, cible.z);
  etiquette47.rotation.y = -Math.PI / 2;
  scene.add(etiquette47);

  const panneau = new THREE.Mesh(
    new THREE.PlaneGeometry(9, 2.25),
    new THREE.MeshBasicMaterial({
      map: textureTexte(
        [
          { texte: 'FERME BIOLOGIQUE · SECTEUR 7', taille: 46, gras: true },
          { texte: 'PROPRIÉTÉ DE FABLE OMEGA', taille: 34 },
        ],
        { largeur: 1024, couleur: '#9fe3ff' },
      ),
      transparent: true,
      fog: false,
    }),
  );
  panneau.position.set(0, PLAFOND - 2.2, -20);
  scene.add(panneau);

  // Trajet de la caméra : on entre dans l'allée, on avance, on ralentit et on se tourne vers la capsule 47.
  const depart = new THREE.Vector3(0, 6.5, 6);
  const milieu = new THREE.Vector3(0, 2.4, cible.z + 12);
  const arrivee = new THREE.Vector3(cible.x - 4.4, cible.y + 1.0, cible.z + 0.6);
  const regardLoin = new THREE.Vector3(0, 2.5, -120);
  const regardCible = new THREE.Vector3(cible.x, cible.y + 0.75, cible.z);
  const pos = new THREE.Vector3();
  const regard = new THREE.Vector3();

  function rendre(t) {
    const a = lisser(0, 8, t);
    const b = lisser(7, 12.5, t);
    pos.lerpVectors(depart, milieu, a).lerp(arrivee, b);
    pos.y += Math.sin(t * 1.3) * 0.04; // la caméra respire un peu
    regard.lerpVectors(regardLoin, regardCible, lisser(8, 12, t));
    camera.position.copy(pos);
    camera.lookAt(regard);

    // Impulsions : du sommet de la capsule vers le plafond, en boucle.
    for (let i = 0; i < NB_IMPULSIONS; i++) {
      const { p, phase, vitesse } = infoImpulsions[i];
      const f = (t * vitesse + phase) % 1;
      m4.makeTranslation(p.x, p.y + 1.55 + f * (PLAFOND - p.y - 1.55), p.z);
      impulsions.setMatrixAt(i, m4);
    }
    impulsions.instanceMatrix.needsUpdate = true;

    // Néons qui grésillent, un peu.
    for (const n of neons) {
      const g = Math.sin(t * 40 + n.phase) > 0.97 ? 0.25 : 1;
      n.neon.material.color.setScalar(0.85 * g);
      n.lueur.material.opacity = 0.8 * g;
    }
    // Le liquide des capsules pulse lentement (comme une respiration collective).
    matVerre.emissiveIntensity = 0.75 + Math.sin(t * 1.6) * 0.25;
    diodes.material.opacity = 0.6 + Math.sin(t * 9) * 0.25;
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
