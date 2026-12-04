// 2036–2040 : décor. La salle de contrôle de 2031, abandonnée.
// Passe A : la ruine (écrans morts, pupitres et fauteuils renversés, gravats, néons morts,
// poussière dans les faisceaux, fils arrachés qui crachent des étincelles).
// Passe B (decor-ia.jsx) : ce qui vit encore (écrans de l'IA, câbles, charte, zone FAIA, navette).
// Rien dans la zone des cadres (murs entre 1,1 et 2,5 m) ; aucun corps, rien de macabre.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { DecorIA } from './decor-ia';
import { RAMPE, RAMPE_TOMBEE, TROUS_MURS, TROUS_PLAFOND, sourcesDuJour } from './mesures';

// Petit générateur pseudo-aléatoire reproductible : la ruine a toujours la même forme.
function hasardDe(graine) {
  let x = graine * 9301 + 49297;
  return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
}

/* ------------------------------------------------------------------ écrans morts */

// Dalle d'écran morte : noire, poussiéreuse, verre étoilé par un impact.
function dessinEcranMort(graine) {
  return (g, w, h) => {
    const r = hasardDe(graine);
    g.fillStyle = '#0d0a10';
    g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(184,169,184,0.07)';
    g.fillRect(0, h * 0.55, w, h * 0.45);
    const cx = w * (0.2 + r() * 0.6), cy = h * (0.2 + r() * 0.6);
    g.strokeStyle = 'rgba(200,195,210,0.35)';
    g.lineWidth = 1.2;
    for (let i = 0; i < 11; i++) {
      const a = r() * Math.PI * 2;
      let x = cx, y = cy;
      g.beginPath(); g.moveTo(x, y);
      for (let k = 0; k < 5; k++) { x += Math.cos(a + (r() - 0.5) * 0.6) * w * 0.09; y += Math.sin(a + (r() - 0.5) * 0.6) * w * 0.09; g.lineTo(x, y); }
      g.stroke();
    }
  };
}

const BANDE = { y: 3.05, largeur: 1.35, hauteur: 0.78, pas: 1.65 };

// Emplacements de la bande d'écrans (comme en 2031), sauf là où le mur est troué.
function emplacementsBande(dims) {
  const { longueur: L } = dims;
  const liste = [];
  for (const cote of [-1, 1]) {
    let i = 0;
    for (let z = L / 2 - 4.2; z > -L / 2 + 0.9; z -= BANDE.pas, i++) {
      const troue = TROUS_MURS.some((t) => t.cote === cote && Math.abs(t.z - z) < t.l / 2 + 0.75 && t.y + t.h / 2 > 2.6);
      if (!troue) liste.push({ cote, z, i });
    }
  }
  return liste;
}

// Écrans de la bande : morts. Un a été arraché et pend à son câble ; un autre est tombé au sol.
// (Ceux qui marchent encore, pour l'IA, sont ajoutés en passe B.)
const PENDU = { cote: -1, i: 2 };
const TOMBE = { cote: 1, i: 1 };

function BandeMorte({ dims, style: s }) {
  const { largeur: W } = dims;
  const textures = useJetable(() => [1, 2, 3].map((g) => textureCanvas(256, 148, dessinEcranMort(g))), []);
  const matCadre = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.6, metalness: 0.5 }), [s]);
  const emplacements = emplacementsBande(dims);
  return (
    <group>
      {emplacements.map(({ cote, z, i }, n) => {
        const tex = textures[n % 3];
        if (cote === TOMBE.cote && i === TOMBE.i) {
          // tombé : à plat, de biais, au pied du mur
          return (
            <group key={n} position={[cote * (W / 2 - 0.75), 0.04, z + 0.3]} rotation={[-Math.PI / 2 + 0.12, 0, 0.5]}>
              <Ecran tex={tex} matCadre={matCadre} />
            </group>
          );
        }
        if (cote === PENDU.cote && i === PENDU.i) {
          return <EcranPendu key={n} position={[cote * (W / 2 - 0.25), BANDE.y + 0.55, z]} cote={cote} tex={tex} matCadre={matCadre} />;
        }
        return (
          <group key={n} position={[cote * (W / 2 - 0.03), BANDE.y, z]} rotation-y={-cote * Math.PI / 2}>
            <Ecran tex={tex} matCadre={matCadre} />
          </group>
        );
      })}
    </group>
  );
}

function Ecran({ tex, matCadre }) {
  return (
    <group>
      <mesh material={matCadre}>
        <boxGeometry args={[BANDE.largeur + 0.05, BANDE.hauteur + 0.05, 0.04]} />
      </mesh>
      <mesh position-z={0.021}>
        <planeGeometry args={[BANDE.largeur, BANDE.hauteur]} />
        <meshStandardMaterial map={tex} roughness={0.3} metalness={0.2} />
      </mesh>
    </group>
  );
}

// Écran arraché, suspendu par un coin à son câble, qui se balance très lentement.
function EcranPendu({ position, cote, tex, matCadre }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    ref.current.rotation.z = 0.5 + Math.sin(clock.elapsedTime * 0.6) * 0.04;
  });
  return (
    <group position={position} rotation-y={-cote * Math.PI / 2}>
      {/* câble */}
      <mesh position-y={0.2}>
        <cylinderGeometry args={[0.008, 0.008, 0.4, 5]} />
        <meshStandardMaterial color="#111" roughness={0.8} />
      </mesh>
      <group ref={ref}>
        <group position={[-(BANDE.largeur / 2), -(BANDE.hauteur / 2), 0]}>
          <Ecran tex={tex} matCadre={matCadre} />
        </group>
      </group>
    </group>
  );
}

/* ------------------------------------------------------------------ pupitres et fauteuils */

const PUPITRES = [1.6, -1.6, -4.4];
// Ce qui est arrivé à chaque fauteuil : renversé, repoussé, couché, absent…
const FAUTEUILS = ['couche', 'repousse', 'renverse', 'repousse', 'absent', 'couche'];

function Fauteuil({ etat, vers, matSiege, matMetal }) {
  if (etat === 'absent') return null;
  const poses = {
    repousse: { position: [vers * 1.25, 0, 0.6], rotation: [0, vers * 1.1, 0] },
    couche: { position: [vers * 1.1, 0.25, 0.4], rotation: [0, vers * 0.7, vers * Math.PI / 2] },
    renverse: { position: [vers * 1.0, 0.27, -0.2], rotation: [Math.PI / 2, vers * 0.3, 0] },
  };
  const { position, rotation } = poses[etat];
  return (
    <group position={position} rotation={rotation}>
      <mesh position-y={0.46} material={matSiege}>
        <boxGeometry args={[0.5, 0.08, 0.5]} />
      </mesh>
      <mesh position={[0, 0.8, -0.24]} rotation-x={-0.12} material={matSiege}>
        <boxGeometry args={[0.48, 0.62, 0.07]} />
      </mesh>
      <mesh position-y={0.23} material={matMetal}>
        <cylinderGeometry args={[0.03, 0.03, 0.42, 8]} />
      </mesh>
      <mesh position-y={0.03} material={matMetal}>
        <cylinderGeometry args={[0.28, 0.28, 0.04, 5]} />
      </mesh>
    </group>
  );
}

function Pupitres({ dims, style: s }) {
  const matMetal = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.7, metalness: 0.4 }), [s]);
  const matSiege = useJetable(() => new THREE.MeshStandardMaterial({ color: '#241c29', roughness: 0.9 }), []);
  const matPoussiere = useJetable(() => new THREE.MeshStandardMaterial({ color: '#4a4250', roughness: 1 }), []);
  const texMort = useJetable(() => textureCanvas(128, 76, dessinEcranMort(9)), []);
  let n = 0;
  return (
    <group>
      {[-1, 1].map((cote) => PUPITRES.map((z0) => {
        const z = z0 + (cote > 0 ? 0.8 : 0);
        const x = cote * (dims.largeur / 2 - 0.35);
        const vers = -cote;
        const etat = FAUTEUILS[n++ % FAUTEUILS.length];
        return (
          <group key={`${cote}${z}`} position={[x, 0, z]}>
            <mesh position-y={0.74} material={matMetal}>
              <boxGeometry args={[0.6, 0.04, 1.3]} />
            </mesh>
            {/* couche de poussière sur le plateau */}
            <mesh position-y={0.762} material={matPoussiere}>
              <boxGeometry args={[0.58, 0.004, 1.28]} />
            </mesh>
            <mesh position={[cote * 0.12, 0.37, 0]} material={matMetal}>
              <boxGeometry args={[0.3, 0.72, 1.2]} />
            </mesh>
            {/* petit écran mort, rabattu à moitié */}
            <group position={[cote * 0.12, 0.95, 0]} rotation-y={vers > 0 ? Math.PI / 2 : -Math.PI / 2}>
              <mesh rotation-x={-0.7} material={matMetal}>
                <boxGeometry args={[0.56, 0.34, 0.02]} />
              </mesh>
              <mesh rotation-x={-0.7} position={[0, 0.007, 0.0105]}>
                <planeGeometry args={[0.52, 0.3]} />
                <meshStandardMaterial map={texMort} roughness={0.35} />
              </mesh>
            </group>
            <Fauteuil etat={etat} vers={vers} matSiege={matSiege} matMetal={matMetal} />
          </group>
        );
      }))}
    </group>
  );
}

/* ------------------------------------------------------------------ gravats */

// Sous chaque trou du plafond : un tas de béton et de caissons tombés. Quelques débris épars ailleurs.
function Gravats({ dims, style: s }) {
  // Plus sombre que le béton des murs : couvert de poussière, dans l'ombre au sol.
  const matBeton = useJetable(() => new THREE.MeshStandardMaterial({ color: '#463e49', roughness: 1, flatShading: true }), []);
  const matCaisson = useJetable(() => new THREE.MeshStandardMaterial({ color: '#2a2230', roughness: 0.9 }), []);
  // Zone à garder libre : le repère « section précédente » du moteur (2 × 1 m, à z = L/2 − 4,6).
  const zRepere = dims.longueur / 2 - 4.6;
  const gene = ([x, , z]) => Math.abs(x) < 1.25 && Math.abs(z - zRepere) < 0.75;
  const morceaux = useMemo(() => {
    const r = hasardDe(31);
    const liste = [];
    for (const t of TROUS_PLAFOND) {
      for (let i = 0; i < 22; i++) {
        const a = r() * Math.PI * 2, d = Math.sqrt(r()) * Math.min(t.l, t.p) * 0.75;
        const taille = 0.04 + r() * r() * 0.16; // surtout des petits morceaux, quelques gros
        let pos = [t.x * 0.8 + Math.cos(a) * d, taille * 0.25, t.z - 0.3 + Math.sin(a) * d];
        if (gene(pos)) pos = [-Math.sign(t.x || 1) * (1.3 + r() * 0.5) * -1, pos[1], pos[2]]; // repoussé sur le côté
        liste.push({ type: 'bloc', pos, taille, rot: [r() * 3, r() * 3, r() * 3] });
      }
      // deux caissons tombés à plat, de biais, du côté du mur le plus proche du trou
      const cote = t.x < 0 ? -1 : 1;
      for (let i = 0; i < 2; i++) {
        liste.push({ type: 'dalle', pos: [cote * (1.65 + r() * 0.3), 0.08 + i * 0.07, t.z - 0.4 + (r() - 0.5)], rot: [-Math.PI / 2 + (r() - 0.5) * 0.5, 0, r() * 3] });
      }
    }
    // débris épars le long des murs
    for (let i = 0; i < 18; i++) {
      const cote = r() < 0.5 ? -1 : 1;
      const taille = 0.04 + r() * 0.1;
      liste.push({ type: 'bloc', pos: [cote * (dims.largeur / 2 - 0.15 - r() * 0.9), taille * 0.4, (r() - 0.5) * (dims.longueur - 2)], taille, rot: [r() * 3, r() * 3, r() * 3] });
    }
    return liste;
  }, [dims.largeur, dims.longueur]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <group>
      {morceaux.map((m, i) => (m.type === 'bloc' ? (
        <mesh key={i} position={m.pos} rotation={m.rot} scale={[1.3, 0.55, 1]} material={matBeton}>
          <dodecahedronGeometry args={[m.taille, 0]} />
        </mesh>
      ) : (
        <mesh key={i} position={m.pos} rotation={m.rot} material={matCaisson}>
          <boxGeometry args={[0.95, 0.95, 0.06]} />
        </mesh>
      )))}
    </group>
  );
}

/* ------------------------------------------------------------------ néons morts */

// Le tube de la rampe gauche est mort ; un tronçon grésille encore par intermittence.
function NeonsMorts({ dims, style: s }) {
  const { hauteur: H, longueur: L } = dims;
  const matMort = useJetable(() => new THREE.MeshStandardMaterial({ color: '#3b3346', roughness: 0.4 }), []);
  const matVivant = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurNeonMort, toneMapped: false }), [s]);
  const lumiere = useRef();
  const tronconVivant = useRef();
  const yTube = H - RAMPE.descente - RAMPE.epaisseur / 2 - 0.015;
  const zVivant = 1.2;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    // grésillement : allumé par à-coups irréguliers
    const on = Math.sin(t * 13) * Math.sin(t * 7.3) > 0.35 || (t % 4 > 3.6 && Math.sin(t * 40) > 0);
    tronconVivant.current.material = on ? matVivant : matMort;
    lumiere.current.intensity = on ? 1.6 : 0;
  });

  return (
    <group>
      {/* rampe gauche : tube mort sur toute la longueur, sauf un tronçon */}
      <mesh position={[-RAMPE.x, yTube, (L / 2 + zVivant + 0.6) / 2]} rotation-x={Math.PI / 2} material={matMort}>
        <cylinderGeometry args={[0.018, 0.018, L / 2 - zVivant - 0.6, 8]} />
      </mesh>
      <mesh ref={tronconVivant} position={[-RAMPE.x, yTube, zVivant]} rotation-x={Math.PI / 2} material={matMort}>
        <cylinderGeometry args={[0.018, 0.018, 1.2, 8]} />
      </mesh>
      <pointLight ref={lumiere} position={[-RAMPE.x, yTube - 0.1, zVivant]} distance={3} decay={1.6} color={s.couleurNeonMort} />
      <mesh position={[-RAMPE.x, yTube, (zVivant - 0.6 - L / 2) / 2]} rotation-x={Math.PI / 2} material={matMort}>
        <cylinderGeometry args={[0.018, 0.018, zVivant - 0.6 + L / 2, 8]} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ poussière dans les faisceaux */

function PoussiereFaisceaux({ dims, style: s, parFaisceau = 70 }) {
  const sources = useMemo(() => sourcesDuJour(dims), [dims]);
  const total = sources.length * parFaisceau;
  const { geo, base } = useJetable(() => {
    const r = hasardDe(77);
    const pos = new Float32Array(total * 3);
    const base = [];
    sources.forEach((src, j) => {
      const a = new THREE.Vector3(...src.de), b = new THREE.Vector3(...src.vers);
      for (let i = 0; i < parFaisceau; i++) {
        const k = 0.15 + r() * 0.8;                   // position le long du faisceau
        const p = a.clone().lerp(b, k);
        const rayon = THREE.MathUtils.lerp(src.rayon[0], src.rayon[1], k) * Math.sqrt(r());
        const ang = r() * Math.PI * 2;
        p.x += Math.cos(ang) * rayon; p.z += Math.sin(ang) * rayon;
        base.push(p, r() * 10);
        pos.set([p.x, p.y, p.z], (j * parFaisceau + i) * 3);
      }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    return { geo: g, base };
  }, [sources, total]);
  const rond = useJetable(() => textureCanvas(32, 32, (g, w) => {
    const d = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    d.addColorStop(0, '#fff'); d.addColorStop(1, '#000');
    g.fillStyle = d; g.fillRect(0, 0, w, w);
  }), []);
  const mat = useJetable(() => new THREE.PointsMaterial({
    color: s.couleurJour, size: 0.022, alphaMap: rond, transparent: true, opacity: 0.7,
    blending: THREE.AdditiveBlending, depthWrite: false, fog: false,
  }), [s, rond]);

  // Chaque grain dérive lentement autour de sa position d'origine (pas de chute : ça flotte).
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const p = geo.attributes.position;
    for (let i = 0; i < total; i++) {
      const o = base[i * 2], ph = base[i * 2 + 1];
      p.setXYZ(i, o.x + Math.sin(t * 0.21 + ph) * 0.12, o.y + Math.sin(t * 0.13 + ph * 1.7) * 0.18, o.z + Math.cos(t * 0.17 + ph) * 0.12);
    }
    p.needsUpdate = true;
  });

  return <points geometry={geo} material={mat} raycast={() => null} />;
}

/* ------------------------------------------------------------------ fils et étincelles */

// Fils arrachés : accrochés au bord d'un trou du plafond ou au bout de la rampe tombée.
// Ils se balancent ; de temps en temps, le bout crache une gerbe d'étincelles avec un bref éclair.
function fils(dims) {
  const { hauteur: H } = dims;
  const [t0, t1] = TROUS_PLAFOND;
  return [
    { attache: [t0.x + t0.l / 2 - 0.1, H, t0.z - 0.2], longueur: 1.4, graine: 1, periode: 5.5 },
    { attache: [t1.x - t1.l / 2 + 0.15, H, t1.z + 0.3], longueur: 1.1, graine: 2, periode: 7 },
    { attache: [RAMPE.x, H - RAMPE.descente, RAMPE_TOMBEE.zHaut + 0.05], longueur: 1.7, graine: 3, periode: 4.3 },
  ];
}

const ETINCELLES = 26;

function Fil({ attache, longueur, graine, periode }) {
  const groupe = useRef();
  const flash = useRef();
  const r = useMemo(() => hasardDe(graine * 17), [graine]);
  // le fil : une courbe qui pend, un peu tordue
  const geoFil = useJetable(() => {
    const pts = [];
    for (let i = 0; i <= 8; i++) {
      const k = i / 8;
      pts.push(new THREE.Vector3(Math.sin(k * 3 + graine) * 0.06 * k, -k * longueur, Math.cos(k * 2 + graine) * 0.05 * k));
    }
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 24, 0.009, 5, false);
  }, [longueur, graine]);
  // les étincelles : positions et vitesses, recalculées à chaque gerbe
  const { geo, vit } = useJetable(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ETINCELLES * 3), 3));
    return { geo: g, vit: new Float32Array(ETINCELLES * 3) };
  }, []);
  const matEtincelles = useJetable(() => new THREE.PointsMaterial({
    color: '#ffd48a', size: 0.035, transparent: true, opacity: 1,
    blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false,
  }), []);
  const etat = useRef({ gerbe: -1, debut: -10, decalage: r() * periode });

  useFrame(({ clock }, dt) => {
    const t = clock.elapsedTime;
    // balancement lent
    groupe.current.rotation.z = Math.sin(t * 0.9 + graine) * 0.08;
    groupe.current.rotation.x = Math.sin(t * 0.7 + graine * 2) * 0.06;

    // nouvelle gerbe ?
    const n = Math.floor((t + etat.current.decalage) / periode);
    const p = geo.attributes.position;
    if (n !== etat.current.gerbe) {
      etat.current.gerbe = n;
      etat.current.debut = t;
      for (let i = 0; i < ETINCELLES; i++) {
        p.setXYZ(i, 0, -longueur, 0);
        vit.set([(r() - 0.5) * 1.6, -0.2 - r() * 1.2, (r() - 0.5) * 1.6], i * 3);
      }
    }
    const age = t - etat.current.debut;
    // les étincelles tombent (gravité) et s'éteignent en ~0,9 s
    for (let i = 0; i < ETINCELLES; i++) {
      vit[i * 3 + 1] -= 4.5 * dt;
      p.setXYZ(i, p.getX(i) + vit[i * 3] * dt, Math.max(-attache[1], p.getY(i) + vit[i * 3 + 1] * dt), p.getZ(i) + vit[i * 3 + 2] * dt);
    }
    p.needsUpdate = true;
    matEtincelles.opacity = Math.max(0, 1 - age / 0.9);
    // éclair bref au début de la gerbe
    flash.current.intensity = age < 0.12 ? 6 * (1 - age / 0.12) : 0;
  });

  return (
    <group position={attache}>
      <group ref={groupe}>
        <mesh geometry={geoFil}>
          <meshStandardMaterial color="#121014" roughness={0.7} />
        </mesh>
        <pointLight ref={flash} position-y={-longueur} distance={4} decay={1.6} color="#ffcf87" />
      </group>
      {/* les étincelles ne suivent pas le balancement : elles partent du bout et tombent librement */}
      <points geometry={geo} material={matEtincelles} raycast={() => null} />
    </group>
  );
}

function Fils({ dims }) {
  return <group>{fils(dims).map((f, i) => <Fil key={i} {...f} />)}</group>;
}

/* ------------------------------------------------------------------ décor */

export function Decor(props) {
  const { dims, style: s } = props;
  return (
    <>
      {/* Brouillard clair de poussière : le fond est voilé de lumière, pas de nuit. */}
      <fog attach="fog" args={[s.couleurFond, 4, dims.longueur + 6]} />
      <BandeMorte {...props} />
      <Pupitres {...props} />
      <Gravats {...props} />
      <NeonsMorts {...props} />
      <PoussiereFaisceaux {...props} />
      <Fils {...props} />
      <DecorIA {...props} />
    </>
  );
}
