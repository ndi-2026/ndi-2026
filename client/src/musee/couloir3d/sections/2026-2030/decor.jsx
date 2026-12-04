// 2026–2030 : décor. Dehors, derrière les grandes vitres : une ville éco-futuriste (tours blanches
// couvertes de jardins, dômes de verre, monorail, éoliennes) au-delà d'une pelouse parfaite.
// Dedans : deux bonsaïs sur des socles laqués, des papillons et des feuilles, une lumière qui devine
// où vous allez.
// Fausse note : les feuilles et les papillons refont exactement le même trajet, en boucle (écran de veille).
// Tout reste hors de la zone des cadres : bonsaïs dans la zone sans cadre du fond, papillons dans l'axe du couloir.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { useScene } from '../../moteur/store';
import { BANDE, bonsais } from './mesures';

const sansClic = () => null; // le décor ne doit jamais intercepter un clic destiné aux cadres ou à la porte
const BOUCLE = 20;           // s : période exacte des feuilles et des papillons (la fausse note)

// Feuille : pointue aux deux bouts, nervure centrale claire, reflet brillant. Dessinée en blanc et gris
// pour être teintée par la couleur du matériau (ou de l'instance).
function dessinFeuille(g, w, h) {
  const forme = () => {
    g.beginPath();
    g.moveTo(w / 2, 2);
    g.bezierCurveTo(w * 1.02, h * 0.3, w * 0.9, h * 0.75, w / 2, h - 2);
    g.bezierCurveTo(w * 0.1, h * 0.75, -w * 0.02, h * 0.3, w / 2, 2);
  };
  const d = g.createLinearGradient(0, 0, w, h);
  d.addColorStop(0, '#ffffff');
  d.addColorStop(1, '#9a9a9a');
  forme(); g.fillStyle = d; g.fill();
  g.save(); forme(); g.clip();
  g.fillStyle = 'rgba(255,255,255,0.55)';
  g.beginPath(); g.ellipse(w * 0.36, h * 0.35, w * 0.12, h * 0.25, -0.2, 0, Math.PI * 2); g.fill();
  g.restore();
  g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(w / 2, 6); g.lineTo(w / 2, h - 6); g.stroke();
}

function useTextureFeuille() {
  return useJetable(() => textureCanvas(64, 128, dessinFeuille), []);
}

/* ------------------------------------------------------------------ dehors : la ville verte */

// Panorama peint sur de grands plans, loin derrière les vitres. L'horizon est à hauteur des yeux.
const HORIZON = 1.7;
const PANO = { distance: 16, bas: -8, haut: 22, longueur: 64 };

function dessinVille(s) {
  return (g, w, h) => {
    const yh = h * (PANO.haut - HORIZON) / (PANO.haut - PANO.bas); // horizon, en pixels depuis le haut
    const k = h / 1024;
    // Ciel et nuages.
    const ciel = g.createLinearGradient(0, 0, 0, yh);
    ciel.addColorStop(0, s.ciel[0]);
    ciel.addColorStop(1, '#e4f7fe');
    g.fillStyle = ciel; g.fillRect(0, 0, w, yh);
    for (let n = 0; n < 16; n++) {
      const cx = Math.random() * w, cy = Math.random() * yh * 0.55;
      for (let i = 0; i < 8; i++) {
        const x = cx + (Math.random() - 0.5) * 220, y = cy + (Math.random() - 0.5) * 40, r = 25 + Math.random() * 45;
        const d = g.createRadialGradient(x, y, 0, x, y, r);
        d.addColorStop(0, 'rgba(255,255,255,0.85)'); d.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = d; g.fillRect(x - r, y - r, 2 * r, 2 * r);
      }
    }
    // Collines lointaines et éoliennes.
    const colline = (x) => yh - 40 * k - 28 * k * Math.sin(x * 0.004 + 1) - 14 * k * Math.sin(x * 0.013);
    g.fillStyle = '#b4e2d2';
    g.beginPath(); g.moveTo(0, yh);
    for (let x = 0; x <= w; x += 16) g.lineTo(x, colline(x));
    g.lineTo(w, yh); g.closePath(); g.fill();
    g.strokeStyle = '#ffffff'; g.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const x = (i + Math.random() * 0.6) * w / 9, y = colline(x) + 4, haut = 70 * k;
      g.lineWidth = 2.5; g.beginPath(); g.moveTo(x, y); g.lineTo(x, y - haut); g.stroke();
      const a0 = Math.random() * Math.PI;
      g.lineWidth = 2;
      for (let p = 0; p < 3; p++) {
        const a = a0 + p * Math.PI * 2 / 3;
        g.beginPath(); g.moveTo(x, y - haut); g.lineTo(x + Math.cos(a) * 30 * k, y - haut + Math.sin(a) * 30 * k); g.stroke();
      }
    }
    // Tours blanches arrondies, vitrées d'aqua, couvertes de jardins en terrasses. Les plus hautes au fond.
    const tours = Array.from({ length: 17 }, () => ({
      x: Math.random() * w, l: (40 + Math.random() * 80) * k, haut: (130 + Math.random() * 330) * k,
    })).sort((a, b) => b.haut - a.haut);
    for (const { x, l, haut } of tours) {
      const y = yh - haut;
      const corps = g.createLinearGradient(x, 0, x + l, 0);
      corps.addColorStop(0, '#ffffff'); corps.addColorStop(1, '#cfe7f2');
      g.fillStyle = corps;
      g.beginPath(); g.roundRect(x, y, l, haut + 4, [l / 2, l / 2, 0, 0]); g.fill();
      g.save(); g.beginPath(); g.roundRect(x, y, l, haut + 4, [l / 2, l / 2, 0, 0]); g.clip();
      g.fillStyle = 'rgba(92,207,230,0.45)';
      for (let yy = y + l * 0.5; yy < yh; yy += 16 * k) g.fillRect(x, yy, l, 6 * k);
      g.restore();
      for (let yy = y + l * 0.6; yy < yh - 10; yy += 46 * k) {
        for (let i = 0; i < 6; i++) {
          g.fillStyle = i % 2 ? s.vert[0] : s.vert[1];
          g.beginPath(); g.ellipse(x - 4 + (i / 5) * (l + 8), yy, 9 * k, 6 * k, 0, 0, Math.PI * 2); g.fill();
        }
      }
    }
    // Dômes de verre.
    for (let i = 0; i < 5; i++) {
      const x = Math.random() * w, r = (50 + Math.random() * 70) * k;
      const d = g.createLinearGradient(0, yh - r, 0, yh);
      d.addColorStop(0, 'rgba(184,240,250,0.95)'); d.addColorStop(1, 'rgba(92,207,230,0.85)');
      g.fillStyle = d; g.beginPath(); g.arc(x, yh, r, Math.PI, 0); g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 3;
      g.beginPath(); g.arc(x, yh, r * 0.82, Math.PI * 1.15, Math.PI * 1.45); g.stroke();
    }
    // Monorail : voie blanche sur piliers, une rame en capsule.
    const voie = (x) => yh - 95 * k - 12 * k * Math.sin(x * 0.003);
    g.strokeStyle = '#ffffff'; g.lineWidth = 5 * k;
    g.beginPath(); for (let x = 0; x <= w; x += 16) g.lineTo(x, voie(x)); g.stroke();
    g.lineWidth = 3 * k;
    for (let x = 60; x < w; x += 170) { g.beginPath(); g.moveTo(x, voie(x)); g.lineTo(x, yh); g.stroke(); }
    const xr = w * (0.2 + Math.random() * 0.6);
    g.fillStyle = '#ffffff';
    g.beginPath(); g.roundRect(xr, voie(xr) - 16 * k, 150 * k, 14 * k, 7 * k); g.fill();
    g.fillStyle = 'rgba(30,136,229,0.7)'; g.fillRect(xr + 10 * k, voie(xr) - 12 * k, 130 * k, 4 * k);
    // Brume à l'horizon, puis la pelouse.
    const brume = g.createLinearGradient(0, yh - 70 * k, 0, yh);
    brume.addColorStop(0, 'rgba(240,251,255,0)'); brume.addColorStop(1, 'rgba(240,251,255,0.75)');
    g.fillStyle = brume; g.fillRect(0, yh - 70 * k, w, 70 * k);
    const sol = g.createLinearGradient(0, yh, 0, h);
    sol.addColorStop(0, '#bfe79a'); sol.addColorStop(0.15, '#8fd05a'); sol.addColorStop(1, '#6fbf3f');
    g.fillStyle = sol; g.fillRect(0, yh, w, h - yh);
  };
}

function Paysage({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const yc = (PANO.haut + PANO.bas) / 2, haut = PANO.haut - PANO.bas;
  const texCote = useJetable(() => textureCanvas(2048, 1024, dessinVille(s)), [s]);
  const texFond = useJetable(() => textureCanvas(2048, 1024, dessinVille(s)), [s]);
  texCote.anisotropy = texFond.anisotropy = 8;
  const matCote = useJetable(() => new THREE.MeshBasicMaterial({ map: texCote, fog: false, toneMapped: false }), [texCote]);
  const matFond = useJetable(() => new THREE.MeshBasicMaterial({ map: texFond, fog: false, toneMapped: false }), [texFond]);
  // Pelouse parfaite, coupée ras, jusqu'au pied du panorama (sans brouillard : rien ne se perd au loin).
  const matPelouse = useJetable(() => new THREE.MeshStandardMaterial({ color: '#8fd05a', roughness: 0.9, fog: false }), []);
  const xP = W / 2 + PANO.distance, zP = -L / 2 - PANO.distance;

  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} position-y={-0.02} material={matPelouse} raycast={sansClic}>
        <planeGeometry args={[2 * xP, PANO.longueur]} />
      </mesh>
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * xP, yc, 0]} rotation-y={-cote * Math.PI / 2} material={matCote} raycast={sansClic}>
          <planeGeometry args={[PANO.longueur, haut]} />
        </mesh>
      ))}
      <mesh position={[0, yc, zP]} material={matFond} raycast={sansClic}>
        <planeGeometry args={[2 * xP, haut]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ arbres */

// Arbres réalistes : tronc et branches en écorce, ramifiés au hasard (chaque arbre est unique), feuillage fait
// de milliers de feuilles. Dedans, des bonsaïs sur socle ; dehors, des ficus sur la pelouse.

// Écorce : brun gris, stries verticales irrégulières.
function dessinEcorce(g, w, h) {
  g.fillStyle = '#6a5543';
  g.fillRect(0, 0, w, h);
  const teintes = ['rgba(60,44,32,0.55)', 'rgba(140,118,96,0.45)', 'rgba(85,66,50,0.5)'];
  for (let i = 0; i < 260; i++) {
    const x = Math.random() * w;
    g.strokeStyle = teintes[i % 3];
    g.lineWidth = 1 + Math.random() * 3;
    g.beginPath(); g.moveTo(x, 0);
    for (let y = 0; y <= h; y += 16) g.lineTo(x + Math.sin(y * 0.05 + i) * 3, y);
    g.stroke();
  }
}

// Feuille de ficus : ovale pointu, vert sombre au centre, nervures claires. Teintée par la couleur d'instance.
function dessinFeuilleFicus(g, w, h) {
  const forme = () => {
    g.beginPath();
    g.moveTo(w / 2, 2);
    g.bezierCurveTo(w * 0.98, h * 0.25, w * 0.95, h * 0.8, w / 2, h - 2);
    g.bezierCurveTo(w * 0.05, h * 0.8, w * 0.02, h * 0.25, w / 2, 2);
  };
  const d = g.createLinearGradient(0, 0, w, 0);
  d.addColorStop(0, '#c8c8c8'); d.addColorStop(0.5, '#ffffff'); d.addColorStop(1, '#b0b0b0');
  forme(); g.fillStyle = d; g.fill();
  g.strokeStyle = 'rgba(255,255,255,0.8)'; g.lineWidth = 2.5;
  g.beginPath(); g.moveTo(w / 2, 4); g.lineTo(w / 2, h - 4); g.stroke();
  g.lineWidth = 1;
  for (let y = h * 0.2; y < h * 0.85; y += h * 0.1) {
    g.beginPath(); g.moveTo(w / 2, y + 6); g.lineTo(w * 0.2, y); g.moveTo(w / 2, y + 6); g.lineTo(w * 0.8, y); g.stroke();
  }
}

const HAUT = new THREE.Vector3(0, 1, 0);

// Toutes les branches d'un arbre fusionnées en une seule géométrie (un seul appel de dessin).
function fusionnerBois(segments, cotes = 8) {
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), dir = new THREE.Vector3(), un = new THREE.Vector3(1, 1, 1);
  const morceaux = segments.map(({ depart, fin, r0, r1 }) => {
    dir.subVectors(fin, depart);
    const longueur = dir.length();
    q.setFromUnitVectors(HAUT, dir.normalize());
    const geo = new THREE.CylinderGeometry(r1, r0, longueur * 1.04, cotes, 1);
    geo.applyMatrix4(m.compose(depart.clone().lerp(fin, 0.5), q, un));
    return geo;
  });
  const tout = mergeGeometries(morceaux);
  morceaux.forEach((g) => g.dispose());
  return tout;
}

function useMatsArbre(s) {
  const texEcorce = useJetable(() => {
    const t = textureCanvas(128, 256, dessinEcorce, { repetition: [1, 2] });
    t.anisotropy = 8;
    return t;
  }, []);
  const ecorce = useJetable(() => new THREE.MeshStandardMaterial({ map: texEcorce, roughness: 0.95 }), [texEcorce]);
  const texFeuille = useJetable(() => textureCanvas(64, 128, dessinFeuilleFicus), []);
  const feuille = useJetable(() => new THREE.MeshStandardMaterial({ map: texFeuille, alphaTest: 0.35, side: THREE.DoubleSide, roughness: 0.55 }), [texFeuille]);
  const coeur = useJetable(() => new THREE.MeshStandardMaterial({ color: '#2f6324', roughness: 0.9 }), []);
  const geoFeuille = useJetable(() => new THREE.PlaneGeometry(0.55, 1).translate(0, 0.5, 0), []); // pivot à la tige
  const laque = useJetable(() => new THREE.MeshPhysicalMaterial({ color: '#ffffff', roughness: 0.25, clearcoat: 1, clearcoatRoughness: 0.1 }), []);
  const email = useJetable(() => new THREE.MeshPhysicalMaterial({ color: s.verre[0], roughness: 0.15, clearcoat: 1, clearcoatRoughness: 0.05 }), [s]);
  const terreau = useJetable(() => new THREE.MeshStandardMaterial({ color: '#3e2e22', roughness: 1 }), []);
  const mousse = useJetable(() => new THREE.MeshStandardMaterial({ color: '#5f9a3a', roughness: 1 }), []);
  return useMemo(() => ({ ecorce, feuille, coeur, geoFeuille, laque, email, terreau, mousse }),
    [ecorce, feuille, coeur, geoFeuille, laque, email, terreau, mousse]);
}

// Feuillage : `parGroupe` feuilles dans chaque ellipsoïde { centre, rayons }, plus denses et plus claires
// sur le dessus (dôme), teintes du vert sombre au vert tendre.
function Feuillage({ groupes, parGroupe, taille, mats }) {
  const nombre = groupes.length * parGroupe;
  const poser = (mesh) => {
    if (!mesh) return;
    const o = new THREE.Object3D(), c = new THREE.Color(), v = new THREE.Vector3();
    const fonce = new THREE.Color('#2c5e1f'), clair = new THREE.Color('#6da83c');
    groupes.forEach(({ centre, rayons }, j) => {
      for (let i = 0; i < parGroupe; i++) {
        v.randomDirection().multiplyScalar(Math.cbrt(Math.random()));
        v.y = v.y * 0.8 + 0.15;
        o.position.set(centre.x + v.x * rayons.x, centre.y + v.y * rayons.y, centre.z + v.z * rayons.z);
        o.rotation.set((Math.random() - 0.3) * 1.6, Math.random() * Math.PI * 2, (Math.random() - 0.5) * 1.6);
        o.scale.setScalar(taille * (1 + Math.random() * 0.5));
        o.updateMatrix();
        mesh.setMatrixAt(j * parGroupe + i, o.matrix);
        mesh.setColorAt(j * parGroupe + i, c.copy(fonce).lerp(clair, Math.min(1, Math.random() * 0.6 + v.y * 0.6 + 0.1)));
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.instanceColor.needsUpdate = true;
  };
  return <instancedMesh ref={poser} args={[mats.geoFeuille, mats.feuille, nombre]} raycast={sansClic} />;
}

/* -------- dehors : ficus de la pelouse (vus flous à travers le verre dépoli) */

// Ramification : le tronc se divise en 3, puis chaque branche en 2, quatre fois, en s'affinant.
function genererArbre() {
  const segments = [], bouts = [];
  const pousse = (depart, dir, longueur, rayon, niveau) => {
    const fin = depart.clone().addScaledVector(dir, longueur);
    segments.push({ depart, fin, r0: rayon, r1: rayon * 0.68 });
    if (niveau <= 1) bouts.push(fin);
    if (niveau === 0) return;
    for (let i = 0; i < (niveau === 4 ? 3 : 2); i++) {
      const axe = new THREE.Vector3().randomDirection().cross(dir).normalize();
      const d = dir.clone().applyAxisAngle(axe, 0.3 + Math.random() * 0.3);
      d.y = Math.max(d.y, 0.45);
      d.normalize();
      pousse(fin, d, longueur * (0.62 + Math.random() * 0.15), rayon * 0.66, niveau - 1);
    }
  };
  pousse(new THREE.Vector3(0, 0, 0), new THREE.Vector3((Math.random() - 0.5) * 0.1, 1, (Math.random() - 0.5) * 0.1).normalize(), 1.3, 0.1, 4);
  const r = new THREE.Vector3(0.36, 0.29, 0.36);
  return { segments, groupes: bouts.map((centre) => ({ centre, rayons: r })) };
}

function Arbre({ x, z, echelle = 1, mats }) {
  const { segments, groupes } = useMemo(genererArbre, []);
  const geoBois = useJetable(() => fusionnerBois(segments), [segments]);
  return (
    <group position={[x, 0, z]} scale={echelle}>
      <mesh geometry={geoBois} material={mats.ecorce} raycast={sansClic} />
      <Feuillage groupes={groupes} parGroupe={40} taille={0.1} mats={mats} />
    </group>
  );
}

/* -------- dedans : bonsaïs sur socle */

// Bonsaï : tronc épais et tortueux (courbe en S qui s'affine), quelques branches presque horizontales,
// chacune terminée par un plateau de feuillage aplati, et un plateau au sommet (taille « en nuages »).
function genererBonsai() {
  const segments = [], points = [];
  let p = new THREE.Vector3(0, 0, 0), r = 0.05;
  const dir = new THREE.Vector3(0.3, 1, 0.1).normalize();
  const flexion = new THREE.Vector3(0, 0, 1);
  points.push({ p: p.clone(), r });
  for (let i = 0; i < 7; i++) {
    dir.applyAxisAngle(flexion, (i % 2 ? -1 : 1) * (0.3 + Math.random() * 0.15));
    dir.applyAxisAngle(HAUT, (Math.random() - 0.5) * 0.6);
    dir.y = Math.max(dir.y, 0.55);
    dir.normalize();
    const fin = p.clone().addScaledVector(dir, 0.075);
    segments.push({ depart: p, fin, r0: r, r1: r * 0.84 });
    r *= 0.84;
    p = fin;
    points.push({ p: p.clone(), r });
  }
  const groupes = [];
  const a0 = Math.random() * Math.PI * 2;
  [2, 3, 4, 5, 6].forEach((k, j) => {
    const { p: depart, r: rk } = points[k];
    const a = a0 + j * 2.4 + (Math.random() - 0.5) * 0.4;     // branches en spirale, comme un vrai bonsaï
    const d = new THREE.Vector3(Math.cos(a), 0.12 + Math.random() * 0.15, Math.sin(a)).normalize();
    const longueur = 0.2 - j * 0.022 + Math.random() * 0.04;
    const fin = depart.clone().addScaledVector(d, longueur);
    segments.push({ depart, fin, r0: rk * 0.55, r1: rk * 0.3 });
    const l = 0.12 - j * 0.01;
    groupes.push({ centre: fin.clone().add(new THREE.Vector3(0, 0.025, 0)), rayons: new THREE.Vector3(l, 0.045, l * 0.85) });
  });
  groupes.push({ centre: p.clone().add(new THREE.Vector3(0, 0.04, 0)), rayons: new THREE.Vector3(0.12, 0.06, 0.11) });
  return { segments, groupes };
}

const SOCLE = { rayon: 0.27, hauteur: 0.85 };
const POT = { largeur: 0.62, hauteur: 0.12, profondeur: 0.42 };
const TAILLE_BONSAI = 1.4;   // l'arbre fait ainsi environ 85 cm : il se lit depuis l'entrée

function Bonsai({ x, z, mats }) {
  const { segments, groupes } = useMemo(genererBonsai, []);
  const geoBois = useJetable(() => fusionnerBois(segments, 10), [segments]);
  const geoPot = useJetable(() => new RoundedBoxGeometry(POT.largeur, POT.hauteur, POT.profondeur, 4, 0.03), []);
  const hautPot = SOCLE.hauteur + POT.hauteur;

  return (
    <group position={[x, 0, z]}>
      {/* socle en laque blanche, bord arrondi */}
      <mesh position-y={SOCLE.hauteur / 2} material={mats.laque} raycast={sansClic}>
        <cylinderGeometry args={[SOCLE.rayon, SOCLE.rayon * 1.08, SOCLE.hauteur, 40]} />
      </mesh>
      <mesh position-y={SOCLE.hauteur} rotation-x={Math.PI / 2} material={mats.laque} raycast={sansClic}>
        <torusGeometry args={[SOCLE.rayon - 0.02, 0.02, 12, 48]} />
      </mesh>
      {/* pot plat émaillé aqua, terreau et mousse */}
      <mesh position-y={SOCLE.hauteur + POT.hauteur / 2} geometry={geoPot} material={mats.email} raycast={sansClic} />
      <mesh position-y={hautPot - 0.012} rotation-x={-Math.PI / 2} material={mats.terreau} raycast={sansClic}>
        <planeGeometry args={[POT.largeur - 0.05, POT.profondeur - 0.05]} />
      </mesh>
      <mesh position-y={hautPot - 0.008} rotation-x={-Math.PI / 2} scale={[1.3, 1, 1]} material={mats.mousse} raycast={sansClic}>
        <circleGeometry args={[0.13, 24]} />
      </mesh>
      <group position={[-0.08, hautPot - 0.015, 0]} scale={TAILLE_BONSAI}>
        <mesh geometry={geoBois} material={mats.ecorce} raycast={sansClic} />
        {/* cœur sombre de chaque plateau : le feuillage garde son volume même de loin */}
        {groupes.map(({ centre, rayons }, i) => (
          <mesh key={i} position={centre} scale={[rayons.x * 0.8, rayons.y * 0.8, rayons.z * 0.8]} material={mats.coeur} raycast={sansClic}>
            <sphereGeometry args={[1, 20, 12]} />
          </mesh>
        ))}
        <Feuillage groupes={groupes} parGroupe={240} taille={0.035} mats={mats} />
      </group>
    </group>
  );
}

// Dedans : deux bonsaïs sur leurs socles, de part et d'autre de la porte. Dehors : quelques ficus,
// plantés sur la pelouse, espacés pour laisser voir la ville.
function Arbres({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const mats = useMatsArbre(s);
  const dehors = useMemo(() => {
    const liste = [];
    for (const cote of [-1, 1]) {
      for (let i = 0; i < 4; i++) {
        liste.push({ x: cote * (W / 2 + 5 + Math.random() * 5), z: L / 2 - 1 - i * (L + 4) / 4 + Math.random() * 2, echelle: 1.4 + Math.random() * 0.6 });
      }
    }
    for (const x of [-W / 2 - 3, W / 2 + 3.5]) liste.push({ x, z: -L / 2 - 4 - Math.random() * 3, echelle: 1.5 + Math.random() * 0.5 });
    return liste;
  }, [W, L]);

  return (
    <group>
      {bonsais(dims).map((b, i) => <Bonsai key={'b' + i} {...b} mats={mats} />)}
      {dehors.map((a, i) => <Arbre key={'e' + i} {...a} mats={mats} />)}
    </group>
  );
}

/* ------------------------------------------------------------------ feuilles et papillons (en boucle) */

// Aile de papillon morpho : bleu électrique brillant, bord marine, points blancs.
function dessinAile(g, w, h) {
  g.beginPath();
  g.moveTo(2, h * 0.5);
  g.bezierCurveTo(w * 0.2, -h * 0.05, w * 1.05, h * 0.05, w * 0.92, h * 0.42);
  g.bezierCurveTo(w * 0.85, h * 0.62, w * 0.75, h * 1.0, w * 0.35, h * 0.92);
  g.bezierCurveTo(w * 0.15, h * 0.85, w * 0.05, h * 0.7, 2, h * 0.5);
  const d = g.createRadialGradient(w * 0.2, h * 0.5, 4, w * 0.3, h * 0.5, w * 0.8);
  d.addColorStop(0, '#bff0ff');
  d.addColorStop(0.45, '#1e88e5');
  d.addColorStop(0.85, '#0b3c5d');
  g.fillStyle = d; g.fill();
  g.fillStyle = '#ffffff';
  for (const [x, y] of [[0.8, 0.35], [0.72, 0.6], [0.55, 0.8]]) { g.beginPath(); g.arc(w * x, h * y, 3, 0, Math.PI * 2); g.fill(); }
}

// Trajet en huit, strictement périodique, avec le même petit « saut » au même endroit à chaque tour :
// au bout d'un moment, on reconnaît la boucle.
function trajetPapillon(p, t, sortie) {
  const u = ((t + p.decalage) % BOUCLE) / BOUCLE;
  const a = u * Math.PI * 2;
  const saut = 0.35 * Math.exp(-(((u - 0.62) / 0.025) ** 2));
  return sortie.set(p.x + p.ax * Math.sin(a), p.y + 0.25 * Math.sin(2 * a + 1) + saut, p.z + p.az * Math.sin(2 * a));
}

function Papillons({ dims, nombre = 7 }) {
  const { largeur: W, longueur: L } = dims;
  const texAile = useJetable(() => textureCanvas(128, 128, dessinAile), []);
  const geoAile = useJetable(() => new THREE.PlaneGeometry(1, 1).translate(0.5, 0, 0), []);
  const matAile = useJetable(() => new THREE.MeshBasicMaterial({ map: texAile, alphaTest: 0.5, side: THREE.DoubleSide, toneMapped: false }), [texAile]);
  const matCorps = useJetable(() => new THREE.MeshBasicMaterial({ color: '#0b3c5d' }), []);
  const papillons = useMemo(() => Array.from({ length: nombre }, (_, i) => ({
    x: (Math.random() - 0.5) * (W - 3.6),
    y: 2.1 + Math.random() * 1.2,
    z: L / 2 - 3 - (i + 0.5) * (L - 5) / nombre,
    ax: 0.5 + Math.random() * 0.4,
    az: 0.6 + Math.random() * 0.5,
    decalage: Math.random() * BOUCLE,
    taille: 0.15 + Math.random() * 0.05,
  })), [W, L, nombre]);
  const refs = useRef([]);
  const p0 = useMemo(() => new THREE.Vector3(), []), p1 = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    papillons.forEach((p, i) => {
      const g = refs.current[i];
      if (!g) return;
      trajetPapillon(p, t, p0);
      trajetPapillon(p, t + 0.05, p1);
      g.position.copy(p0);
      g.rotation.y = Math.atan2(-(p1.x - p0.x), -(p1.z - p0.z));
      const battement = 0.15 + 1.0 * Math.abs(Math.sin(t * 9 + i));
      g.children[0].children[0].rotation.y = -battement;
      g.children[0].children[1].rotation.y = battement;
    });
  });

  return (
    <group>
      {papillons.map((p, i) => (
        <group key={i} ref={(o) => { refs.current[i] = o; }} scale={p.taille}>
          <group rotation-x={-Math.PI / 2}>
            <mesh geometry={geoAile} material={matAile} raycast={sansClic} />
            <mesh geometry={geoAile} material={matAile} scale-x={-1} raycast={sansClic} />
            <mesh material={matCorps} raycast={sansClic}>
              <capsuleGeometry args={[0.06, 0.7, 4, 8]} />
            </mesh>
          </group>
        </group>
      ))}
    </group>
  );
}

// Feuilles qui se détachent des bonsaïs et tombent en se balançant… puis repartent du même point,
// exactement sur le même trajet, toutes les BOUCLE secondes.
function Feuilles({ dims, nombre = 6 }) {
  const tex = useTextureFeuille();
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, color: '#4f8a2e', alphaTest: 0.5, side: THREE.DoubleSide, roughness: 0.55 }), [tex]);
  const geo = useJetable(() => new THREE.PlaneGeometry(0.6, 1), []);
  const feuilles = useMemo(() => {
    const sources = bonsais(dims);
    return Array.from({ length: nombre }, (_, i) => {
      const b = sources[i % sources.length];
      return {
        x: b.x + (Math.random() - 0.5) * 0.4,
        z: b.z + (Math.random() - 0.5) * 0.4,
        y: 1.3 + Math.random() * 0.2,
        decalage: (i / nombre) * BOUCLE,
        taille: 0.035 + Math.random() * 0.01,
      };
    });
  }, [dims, nombre]);
  const refs = useRef([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    feuilles.forEach((f, i) => {
      const o = refs.current[i];
      if (!o) return;
      const u = ((t + f.decalage) % BOUCLE) / BOUCLE;            // 0 → 1 : de l'arbre au sol
      const balance = Math.sin(u * Math.PI * 2 * 3);
      o.position.set(f.x + 0.3 * balance, f.y * (1 - u) + 0.03, f.z + 0.1 * Math.cos(u * Math.PI * 2 * 3));
      o.rotation.set(-Math.PI / 2 + 0.6 * balance, u * 3, 0.5 * balance);
      o.scale.setScalar(f.taille * Math.max(0.001, Math.min(1, u * 12, (1 - u) * 12)));
    });
  });

  return (
    <group>
      {feuilles.map((_, i) => (
        <mesh key={i} ref={(o) => { refs.current[i] = o; }} geometry={geo} material={mat} raycast={sansClic} />
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ lumière qui anticipe */

// Discrète : la bande de verre s'éclaire doucement là où la caméra va aller, et y arrive avant elle.
// On la remarque surtout en cliquant sur un tableau.
function LumiereAnticipe({ dims }) {
  const { largeur: W, longueur: L } = dims;
  const ref = useRef();
  const z = useRef(L / 2 - 2.2);
  const halo = useJetable(() => textureCanvas(128, 32, (g, w, h) => {
    g.fillStyle = '#000'; g.fillRect(0, 0, w, h);
    g.save(); g.scale(1, h / w);
    const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    d.addColorStop(0, '#fff'); d.addColorStop(0.5, '#777'); d.addColorStop(1, '#000');
    g.fillStyle = d; g.fillRect(0, 0, w, w);
    g.restore();
  }), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({
    color: '#e9fbff', alphaMap: halo, transparent: true, opacity: 0.32,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [halo]);
  const matSol = useJetable(() => { const m = mat.clone(); m.opacity = 0.14; return m; }, [mat]);

  useFrame(({ clock }, dt) => {
    const { vue } = useScene.getState();
    const cible = THREE.MathUtils.clamp((vue ? vue.pos[2] : L / 2) - 1.6, -L / 2 + 1.5, L / 2 - 1.5);
    // Plus rapide que la caméra (3,5) : la lumière arrive la première.
    z.current += (cible - z.current) * (1 - Math.exp(-Math.min(dt, 0.1) * 6));
    ref.current.position.z = z.current;
    mat.opacity = 0.3 + 0.05 * Math.sin(clock.elapsedTime * 1.5);
  });

  return (
    <group ref={ref}>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * (W / 2 - BANDE.avance - 0.004), BANDE.hauteur / 2, 0]} rotation-y={-cote * Math.PI / 2} material={mat} raycast={sansClic}>
            <planeGeometry args={[2.8, BANDE.hauteur * 1.1]} />
          </mesh>
          <mesh position={[cote * (W / 2 - 0.45), 0.008, 0]} rotation={[-Math.PI / 2, 0, cote * Math.PI / 2]} material={matSol} raycast={sansClic}>
            <planeGeometry args={[2.8, 0.9]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ décor */

export function Decor(props) {
  const { dims, style: s } = props;
  return (
    <>
      {/* Brouillard léger bleu ciel : il adoucit seulement le fond du couloir (pas le dehors). */}
      <fog attach="fog" args={[s.couleurFond, 9, dims.longueur + 14]} />
      <Paysage {...props} />
      <Arbres {...props} />
      <Papillons {...props} />
      <Feuilles {...props} />
      <LumiereAnticipe {...props} />
    </>
  );
}
