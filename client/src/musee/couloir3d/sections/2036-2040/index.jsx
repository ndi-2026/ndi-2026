// 2036–2040 : « la salle abandonnée ». La salle de contrôle de 2031, en ruine ; seule l'IA fonctionne encore.
// Étapes faites : ambiance, structure, éclairage, décor (decor.jsx, decor-ia.jsx), cadres (cadre.jsx),
// cartes (placement.json), sas abîmé (porte.jsx), transition (transition.jsx). Marqueur de retour : moteur.
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { Cadre } from './cadre';
import { Decor } from './decor';
import { Porte } from './porte';
import { Transition } from './transition';
import { MUR_ECRANS, PANNEAUX_TOMBES, RAMPE, RAMPE_TOMBEE, TROUS_MURS, TROUS_PLAFOND, sourcesDuJour } from './mesures';

const style = {
  resolution: 1,
  couleurFond: '#5a4f5e',     // gris mauve assombri : poussière en suspension, sert aussi au brouillard
  couleurMurs: '#2c2433',     // panneaux restants
  couleurSol: '#2a2330',      // laqué sous la poussière
  couleurPlafond: '#211a27',
  couleurCadre: '#3a3240',    // métal terni
  // Clés propres à la scène.
  couleurNuit: '#170f1f',     // ombres profondes (lore)
  couleurBeton: '#6e6670',    // béton nu, gravats
  couleurPoussiere: '#b8a9b8',// poussière, lumière diffuse (lore)
  couleurJour: '#dfe6ee',     // lumière du jour, froide
  couleurCiel: '#c9d2dc',
  couleurIA: '#9a3d6b',       // écrans de l'IA (prune, lore)
  couleurIAVif: '#e0569a',
  couleurNeonMort: '#7c5bb8', // le violet de 2031, éteint
  couleurEcran: '#0e0a12',    // dalle d'écran éteinte
};

const EPAISSEUR = 0.25; // épaisseur des murs et du plafond (visible sur les bords des trous)

/* ------------------------------------------------------------------ outils */

// Petit générateur pseudo-aléatoire reproductible : les ruines ont toujours la même forme.
function hasardDe(graine) {
  let x = graine * 9301 + 49297;
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
}

// Contour déchiré d'un trou (centre cx, cy ; taille l × h) : un rectangle aux bords cassés.
function contourDechire(cx, cy, l, h, graine) {
  const r = hasardDe(graine);
  const pts = [];
  const pas = 7;
  const bord = (x, y) => pts.push(new THREE.Vector2(cx + x, cy + y));
  const casse = () => (r() - 0.5) * Math.min(l, h) * 0.28;
  for (let i = 0; i < pas; i++) bord(-l / 2 + (l * i) / pas, -h / 2 + casse());
  for (let i = 0; i < pas; i++) bord(l / 2 + casse(), -h / 2 + (h * i) / pas);
  for (let i = 0; i < pas; i++) bord(l / 2 - (l * i) / pas, h / 2 + casse());
  for (let i = 0; i < pas; i++) bord(-l / 2 + casse(), h / 2 - (h * i) / pas);
  return new THREE.Path(pts);
}

function textureLisse(t) {
  t.anisotropy = 8; // reste net vu en rasant
  return t;
}

/* ------------------------------------------------------------------ textures */

// Panneaux muraux de 2031 (1,2 × 1 m), ternis : dégradé éteint, traces de poussière et coulures.
// Une texture = un panneau de 1,2 m sur toute la hauteur (4 m), répétée.
function dessinPanneaux(s) {
  return (g, w, h) => {
    const pxm = w / 1.2;
    g.fillStyle = s.couleurNuit;
    g.fillRect(0, 0, w, h);
    const joint = 0.014 * pxm;
    for (let y = 0; y < 4; y++) {
      const y0 = y * pxm + joint, y1 = (y + 1) * pxm - joint;
      const d = g.createLinearGradient(0, y0, 0, y1);
      d.addColorStop(0, '#332a3a');
      d.addColorStop(1, s.couleurMurs);
      g.fillStyle = d;
      g.fillRect(joint, y0, w - joint * 2, y1 - y0);
    }
    // coulures et poussière
    for (let i = 0; i < 14; i++) {
      const x = Math.random() * w, y = Math.random() * h * 0.6;
      const c = g.createLinearGradient(0, y, 0, y + h * 0.3);
      c.addColorStop(0, 'rgba(184,169,184,0.10)');
      c.addColorStop(1, 'rgba(184,169,184,0)');
      g.fillStyle = c;
      g.fillRect(x, y, 3 + Math.random() * 6, h * 0.3);
    }
  };
}

// Béton nu : gris tacheté, quelques fissures.
function dessinBeton(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurBeton;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1800; i++) {
      g.fillStyle = Math.random() < 0.5 ? 'rgba(20,14,26,0.18)' : 'rgba(220,214,222,0.12)';
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(23,15,31,0.45)';
    g.lineWidth = 1.5;
    for (let i = 0; i < 4; i++) {
      let x = Math.random() * w, y = Math.random() * h;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += (Math.random() - 0.5) * 40; y += Math.random() * 30; g.lineTo(x, y); }
      g.stroke();
    }
  };
}

// Sol : les dalles laquées de 2031 (1,5 m), ternies par la poussière, fissurées.
// Une texture couvre 3 × 3 dalles (4,5 m), pour que poussière et fissures ne se répètent pas à chaque dalle.
function dessinSol(s) {
  return (g, w, h) => {
    g.fillStyle = s.couleurSol;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 70; i++) {
      const x = Math.random() * w, y = Math.random() * h, r = 30 + Math.random() * 140;
      const d = g.createRadialGradient(x, y, 0, x, y, r);
      d.addColorStop(0, 'rgba(184,169,184,0.07)');
      d.addColorStop(1, 'rgba(184,169,184,0)');
      g.fillStyle = d;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    const dalle = w / 3;
    g.strokeStyle = 'rgba(0,0,0,0.45)';
    g.lineWidth = 2;
    for (let i = 0; i <= 3; i++) {
      g.beginPath(); g.moveTo(i * dalle, 0); g.lineTo(i * dalle, h); g.stroke();
      g.beginPath(); g.moveTo(0, i * dalle); g.lineTo(w, i * dalle); g.stroke();
    }
    g.strokeStyle = 'rgba(10,6,14,0.6)';
    g.lineWidth = 1.5;
    for (let k = 0; k < 3; k++) {
      let x = Math.random() * w, y = Math.random() * h * 0.3;
      g.beginPath(); g.moveTo(x, y);
      for (let n = 0; n < 8; n++) { x += (Math.random() - 0.5) * 60; y += 20 + Math.random() * 40; g.lineTo(x, y); }
      g.stroke();
    }
  };
}

// Plafond à caissons de 2031 (grille de 1 m), sali.
function dessinCaissons(s) {
  return (g, w, h) => {
    g.fillStyle = '#2a2230';
    g.fillRect(0, 0, w, h);
    const m = w * 0.08;
    g.fillStyle = s.couleurPlafond;
    g.fillRect(m, m, w - 2 * m, h - 2 * m);
    g.fillStyle = 'rgba(184,169,184,0.06)';
    g.fillRect(m, h * 0.6, w - 2 * m, h * 0.3);
  };
}

// Dehors : ciel froid et pâle, ville éteinte en silhouette en bas (côtés uniquement).
function dessinCiel(s, ville) {
  return (g, w, h) => {
    const d = g.createLinearGradient(0, 0, 0, h);
    d.addColorStop(0, s.couleurCiel);
    d.addColorStop(0.75, s.couleurJour);
    d.addColorStop(1, '#eef1f5');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
    if (!ville) return;
    const r = hasardDe(21);
    g.fillStyle = '#8c8794';
    let x = 0;
    while (x < w) {
      const lb = 10 + r() * 40, hb = h * (0.06 + r() * 0.2);
      g.fillRect(x, h * 0.78 - hb, lb, hb + h * 0.22);
      x += lb + r() * 6;
    }
    g.fillStyle = '#a7a3ae';
    x = 0;
    while (x < w) {
      const lb = 20 + r() * 50, hb = h * (0.03 + r() * 0.08);
      g.fillRect(x, h * 0.8 - hb, lb, hb + h * 0.2);
      x += lb + r() * 10;
    }
  };
}

/* ------------------------------------------------------------------ structure */

function Murs({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texPanneaux = useJetable(() => {
    const t = textureLisse(textureCanvas(240, 800, dessinPanneaux(s)));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(1 / 1.2, 1 / 4); // UV en mètres (géométrie extrudée) → un panneau de 1,2 m
    return t;
  }, [s]);
  const texBeton = useJetable(() => {
    const t = textureLisse(textureCanvas(256, 256, dessinBeton(s)));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [s]);
  const matPanneaux = useJetable(() => new THREE.MeshStandardMaterial({ map: texPanneaux, roughness: 0.85, metalness: 0.1 }), [texPanneaux]);
  const matBeton = useJetable(() => new THREE.MeshStandardMaterial({ map: texBeton, roughness: 0.95 }), [texBeton]);
  // Murs courts : simples plans (UV de 0 à 1), texture répétée sur la largeur.
  const texCourt = useJetable(
    () => textureLisse(textureCanvas(240, 800, dessinPanneaux(s), { repetition: [W / 1.2, 1] })),
    [s, W],
  );
  const matCourt = useJetable(() => new THREE.MeshStandardMaterial({ map: texCourt, roughness: 0.85, metalness: 0.1 }), [texCourt]);

  // Murs longs extrudés (épaisseur visible au bord des trous). Repère local du mur : x = cote·z, y = hauteur.
  const geos = useJetable(() => [-1, 1].map((cote) => {
    const forme = new THREE.Shape();
    forme.moveTo(-L / 2, 0); forme.lineTo(L / 2, 0); forme.lineTo(L / 2, H); forme.lineTo(-L / 2, H); forme.closePath();
    for (const t of TROUS_MURS.filter((t) => t.cote === cote)) {
      forme.holes.push(contourDechire(cote * t.z, t.y, t.l, t.h, t.graine));
    }
    return new THREE.ExtrudeGeometry(forme, { depth: EPAISSEUR, bevelEnabled: false });
  }), [L, H]);

  return (
    <group>
      {[-1, 1].map((cote, i) => (
        // L'extrusion part du dehors (z local 0) et s'arrête sur la face intérieure du mur.
        <mesh key={cote} geometry={geos[i]} material={[matPanneaux, matBeton]}
          position={[cote * (W / 2 + EPAISSEUR), 0, 0]} rotation-y={-cote * Math.PI / 2} />
      ))}
      {/* Panneaux tombés : le béton apparaît derrière. */}
      {PANNEAUX_TOMBES.map((p, i) => (
        <mesh key={i} position={[p.cote * (W / 2 - 0.003), p.y, p.z]} rotation-y={-p.cote * Math.PI / 2} material={matBeton}>
          <planeGeometry args={[p.l, p.h]} />
        </mesh>
      ))}
      <mesh position={[0, H / 2, -L / 2]} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[0, H / 2, L / 2]} rotation-y={Math.PI} material={matCourt}>
        <planeGeometry args={[W, H]} />
      </mesh>
      <MurEcrans dims={dims} style={s} />
      <Dehors dims={dims} style={s} />
    </group>
  );
}

// Mur d'écrans du fond, toujours debout, éteint (ce qui marche encore s'allumera au décor).
function MurEcrans({ dims, style: s }) {
  const fond = -dims.longueur / 2;
  const matCadre = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.6, metalness: 0.5 }), [s]);
  const matDalle = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurEcran, roughness: 0.35, metalness: 0.2 }), [s]);
  return (
    <group>
      {MUR_ECRANS.map(({ x, y, l, h }, i) => (
        <group key={i} position={[x, y, fond]}>
          <mesh position-z={0.04} material={matCadre}>
            <boxGeometry args={[l + 0.08, h + 0.08, 0.08]} />
          </mesh>
          <mesh position-z={0.081} material={matDalle}>
            <planeGeometry args={[l, h]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

// Ce qu'on voit par les trous : un ciel froid, une ville éteinte au loin. Hors brouillard.
// Plans très grands : vus en biais à travers un trou, le regard porte loin le long du couloir.
function Dehors({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texCote = useJetable(() => textureCanvas(1024, 256, dessinCiel(s, true)), [s]);
  const texHaut = useJetable(() => textureCanvas(64, 64, dessinCiel(s, false)), [s]);
  return (
    <group>
      {[-1, 1].map((cote) => (
        <mesh key={cote} position={[cote * (W / 2 + 9), 3, 0]} rotation-y={-cote * Math.PI / 2}>
          <planeGeometry args={[L + 120, 40]} />
          <meshBasicMaterial map={texCote} toneMapped={false} fog={false} />
        </mesh>
      ))}
      <mesh position-y={H + 8} rotation-x={Math.PI / 2}>
        <planeGeometry args={[W + 120, L + 120]} />
        <meshBasicMaterial map={texHaut} toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

function Sol({ dims, style: s }) {
  const tex = useJetable(
    () => textureLisse(textureCanvas(768, 768, dessinSol(s), { repetition: [dims.largeur / 4.5, dims.longueur / 4.5] })),
    [s, dims.largeur, dims.longueur],
  );
  // Le laqué de 2031 est devenu mat de poussière.
  const mat = useJetable(() => new THREE.MeshStandardMaterial({ map: tex, roughness: 0.78, metalness: 0.1 }), [tex]);
  return (
    <mesh rotation-x={-Math.PI / 2} material={mat}>
      <planeGeometry args={[dims.largeur, dims.longueur]} />
    </mesh>
  );
}

function Plafond({ dims, style: s }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const texCaissons = useJetable(() => {
    const t = textureLisse(textureCanvas(256, 256, dessinCaissons(s)));
    t.wrapS = t.wrapT = THREE.RepeatWrapping; // UV en mètres → un caisson de 1 m
    return t;
  }, [s]);
  const texBeton = useJetable(() => {
    const t = textureLisse(textureCanvas(256, 256, dessinBeton(s)));
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    return t;
  }, [s]);
  const matCaissons = useJetable(() => new THREE.MeshStandardMaterial({ map: texCaissons, roughness: 0.95 }), [texCaissons]);
  const matBeton = useJetable(() => new THREE.MeshStandardMaterial({ map: texBeton, roughness: 0.95 }), [texBeton]);
  const matRampe = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.6, metalness: 0.5 }), [s]);

  // Repère local de la forme : x = x, y = z (le plafond est tourné de 90° autour de x).
  const geo = useJetable(() => {
    const forme = new THREE.Shape();
    forme.moveTo(-W / 2, -L / 2); forme.lineTo(W / 2, -L / 2); forme.lineTo(W / 2, L / 2); forme.lineTo(-W / 2, L / 2); forme.closePath();
    for (const t of TROUS_PLAFOND) forme.holes.push(contourDechire(t.x, t.z, t.l, t.p, t.graine));
    return new THREE.ExtrudeGeometry(forme, { depth: EPAISSEUR, bevelEnabled: false });
  }, [W, L]);

  // Rampe tombée : tronçon entre zHaut (encore accroché) et zBas (posé près du sol).
  const yHaut = H - RAMPE.descente;
  const { zHaut, zBas, yBas } = RAMPE_TOMBEE;
  const longueurTombee = Math.hypot(zHaut - zBas, yHaut - yBas);
  const angle = Math.atan2(yHaut - yBas, zHaut - zBas);

  return (
    <group>
      <mesh geometry={geo} material={[matCaissons, matBeton]} position-y={H + EPAISSEUR} rotation-x={Math.PI / 2} />
      {/* Rampe gauche, intacte. */}
      <mesh position={[-RAMPE.x, yHaut, 0]} material={matRampe}>
        <boxGeometry args={[RAMPE.largeur, RAMPE.epaisseur, L]} />
      </mesh>
      {/* Rampe droite : intacte côté entrée, puis un tronçon tombé en biais, puis plus rien. */}
      <mesh position={[RAMPE.x, yHaut, (L / 2 + zHaut) / 2]} material={matRampe}>
        <boxGeometry args={[RAMPE.largeur, RAMPE.epaisseur, L / 2 - zHaut]} />
      </mesh>
      <mesh position={[RAMPE.x, (yHaut + yBas) / 2, (zHaut + zBas) / 2]} rotation-x={-angle} material={matRampe}>
        <boxGeometry args={[RAMPE.largeur, RAMPE.epaisseur, longueurTombee]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ éclairage */

function Eclairage({ dims, style: s }) {
  const k = s.lumiere ?? 1;
  const sources = sourcesDuJour(dims);
  // Une cible par projecteur (la cible doit être dans la scène pour que sa position compte).
  const cibles = useJetable(() => sources.map(() => new THREE.Object3D()), [sources.length]);
  return (
    <>
      {/* Peu de lumière d'ambiance : ciel froid, rebond sombre. Le reste de la salle reste dans la pénombre. */}
      <hemisphereLight args={['#aab3c2', '#2a2030', 1.1 * k]} />
      <ambientLight intensity={0.3 * k} color="#8f8aa0" />
      {sources.map((src, i) => (
        <group key={src.cle}>
          <spotLight position={src.de} target={cibles[i]} angle={0.55} penumbra={0.7}
            intensity={14 * src.force * k} distance={9} decay={1.4} color={s.couleurJour} />
          <primitive object={cibles[i]} position={src.vers} />
          {/* Rebond : le jour renvoyé par le sol éclaire doucement les murs et les cadres autour de la flaque. */}
          <pointLight position={[src.vers[0], 0.8, src.vers[2]]} intensity={4 * src.force * k}
            distance={5} decay={1.5} color="#c3c8d6" />
          <Faisceau de={src.de} vers={src.vers} rayon={src.rayon} force={src.force} style={s} />
          <Flaque position={src.vers} taille={src.rayon[1] * 2.4} force={src.force} style={s} />
        </group>
      ))}
      <Ombres dims={dims} />
    </>
  );
}

// Dégradé le long du faisceau : fort côté trou (v = 1), nul au sol (v = 0). Sert d'alphaMap.
function dessinDegradeFaisceau(g, w, h) {
  const d = g.createLinearGradient(0, 0, 0, h);
  d.addColorStop(0, '#fff');
  d.addColorStop(0.55, '#555');
  d.addColorStop(1, '#000');
  g.fillStyle = d;
  g.fillRect(0, 0, w, h);
}

// Faisceau de jour : tronc de pyramide ouvert, additif, du trou vers le sol.
function Faisceau({ de, vers, rayon, force, style: s }) {
  const tex = useJetable(() => textureCanvas(4, 128, dessinDegradeFaisceau), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurJour, alphaMap: tex, transparent: true, opacity: 0.07 * force,
    blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false, fog: false,
  }), [s, tex, force]);
  const { milieu, quaternion, longueur } = useJetable(() => {
    const a = new THREE.Vector3(...de), b = new THREE.Vector3(...vers);
    const dir = a.clone().sub(b);
    return {
      milieu: a.clone().add(b).multiplyScalar(0.5),
      longueur: dir.length(),
      // le cylindre est dressé selon +y : on l'aligne sur l'axe sol → trou
      quaternion: new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize()),
    };
  }, [de.join(), vers.join()]);
  return (
    <mesh position={milieu} quaternion={quaternion} material={mat} raycast={() => null}>
      <cylinderGeometry args={[rayon[0], rayon[1], longueur, 24, 1, true]} />
    </mesh>
  );
}

// Flaque de lumière au sol, aux bords irréguliers. Sert d'alphaMap (noir = transparent).
function dessinFlaque(g, w, h) {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.filter = 'blur(10px)';
  g.fillStyle = '#fff';
  g.beginPath();
  for (let i = 0; i <= 12; i++) {
    const a = (i / 12) * Math.PI * 2, r = w * (0.26 + Math.random() * 0.1);
    const x = w / 2 + Math.cos(a) * r, y = h / 2 + Math.sin(a) * r;
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.fill();
  g.filter = 'none';
}

function Flaque({ position, taille, force, style: s }) {
  const tex = useJetable(() => textureCanvas(128, 128, dessinFlaque), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({
    color: s.couleurJour, alphaMap: tex, transparent: true, opacity: 0.28 * force,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), [s, tex, force]);
  return (
    <mesh position={[position[0], 0.006, position[2]]} rotation-x={-Math.PI / 2} material={mat} raycast={() => null}>
      <planeGeometry args={[taille, taille]} />
    </mesh>
  );
}

// Ombres simulées : pied des murs et angles sous le plafond (comme dans les scènes précédentes).
function Ombres({ dims }) {
  const { largeur: W, hauteur: H, longueur: L } = dims;
  const degrade = useJetable(() => textureCanvas(4, 128, (g, w, h) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, '#fff');
    d.addColorStop(1, '#000');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  }), []);
  const mat = useJetable(() => new THREE.MeshBasicMaterial({
    color: '#0c0810', alphaMap: degrade, transparent: true, opacity: 0.55, depthWrite: false,
  }), [degrade]);
  return (
    <group>
      {[-1, 1].map((cote) => (
        <group key={cote}>
          <mesh position={[cote * (W / 2 - 0.004), 0.25, 0]} rotation-y={-cote * Math.PI / 2} material={mat}>
            <planeGeometry args={[L, 0.5]} />
          </mesh>
          <mesh position={[cote * (W / 2 - 0.004), H - 0.45, 0]} rotation={[0, -cote * Math.PI / 2, Math.PI]} material={mat}>
            <planeGeometry args={[L, 0.9]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, Cadre, Porte, Transition };
