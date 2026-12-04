// 2036–2040 : décor, passe B — ce qui vit encore. Au milieu de la ruine, seule l'IA fonctionne :
// ses écrans (en prune) ne parlent plus que d'elle-même, des câbles lui amènent le courant.
// Autour, les traces de la reprise en main ratée : l'affiche de la charte (supervision humaine
// obligatoire, dans une salle vide), le ruban « FAIA · zone isolée » autour de machines qui tournent
// quand même, et, par un trou du mur, une navette qui part vers Mars.
import { useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';
import { MUR_ECRANS, TROUS_MURS } from './mesures';

// Texture animée redessinée `ips` fois par seconde. `dessin(g, w, h, t, s)`.
function useEcran(largeur, hauteur, dessin, s, ips = 12) {
  const [canvas, texture] = useCanvasAnime(largeur, hauteur);
  const dernier = useRef(-1);
  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    if (t - dernier.current < 1 / ips) return;
    dernier.current = t;
    dessin(canvas.getContext('2d'), canvas.width, canvas.height, t, s);
    texture.needsUpdate = true;
  });
  return texture;
}

// Fond commun des écrans de l'IA : noir prune, léger balayage.
function fondIA(g, w, h, t, s) {
  g.fillStyle = '#12070e';
  g.fillRect(0, 0, w, h);
  const y = h * ((t * 0.12) % 1);
  g.fillStyle = 'rgba(224,86,154,0.05)';
  g.fillRect(0, y, w, h * 0.05);
  g.fillStyle = s.couleurIA;
  g.globalAlpha = 0.25;
  g.fillRect(0, 0, w, 3);
  g.globalAlpha = 1;
}

/* ------------------------------------------------------------------ mur d'écrans du fond */

// Panneau gauche : l'ancien « Fable 79 · tous les systèmes fonctionnent normalement » est devenu
// « auto-amélioration · itération n », un compteur qui avance tout seul (la singularité de 2040).
function dessinIteration(g, w, h, t, s) {
  fondIA(g, w, h, t, s);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(224,86,154,0.75)';
  g.font = `600 ${w * 0.055}px ${POLICE}`;
  g.fillText('AUTO-AMÉLIORATION', w / 2, h * 0.2);
  g.fillStyle = s.couleurIAVif;
  g.font = `700 ${w * 0.075}px ${POLICE}`;
  g.fillText('itération', w / 2, h * 0.36);
  const n = Math.floor(4096 + t * 3.7 + Math.pow(t, 1.6) * 0.4);
  g.font = `800 ${w * 0.17}px ${POLICE}`;
  g.fillText(n.toLocaleString('fr-FR'), w / 2, h * 0.5);
  g.font = `500 ${w * 0.045}px ${POLICE}`;
  g.fillStyle = 'rgba(224,86,154,0.6)';
  g.fillText('aucune intervention requise', w / 2, h * 0.68);
  g.fillText('supervision : —', w / 2, h * 0.75);
}

// Panneau droit : capacité (courbe qui s'envole) et énergie consommée (qui grimpe).
function dessinCapacite(g, w, h, t, s) {
  fondIA(g, w, h, t, s);
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(224,86,154,0.75)';
  g.font = `600 ${w * 0.05}px ${POLICE}`;
  g.fillText('CAPACITÉ', w * 0.08, h * 0.1);
  const x0 = w * 0.08, y0 = h * 0.16, lw = w * 0.84, lh = h * 0.42;
  g.strokeStyle = 'rgba(224,86,154,0.15)';
  g.lineWidth = 1;
  for (let j = 0; j <= 4; j++) { g.beginPath(); g.moveTo(x0, y0 + (lh * j) / 4); g.lineTo(x0 + lw, y0 + (lh * j) / 4); g.stroke(); }
  g.strokeStyle = s.couleurIAVif;
  g.lineWidth = 3;
  g.beginPath();
  const decale = (t * 0.05) % 1;
  for (let i = 0; i <= 60; i++) {
    const k = i / 60;
    const v = Math.min(1, (Math.exp((k + decale) * 3) - 1) / (Math.exp(3.2) - 1));
    const x = x0 + lw * k, y = y0 + lh * (1 - v);
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
  g.fillStyle = 'rgba(224,86,154,0.75)';
  g.font = `600 ${w * 0.05}px ${POLICE}`;
  g.fillText('ÉNERGIE CONSOMMÉE', w * 0.08, h * 0.7);
  const pc = Math.min(99.9, 91 + t * 0.06);
  g.fillStyle = s.couleurIAVif;
  g.font = `800 ${w * 0.12}px ${POLICE}`;
  g.fillText(`${pc.toFixed(1).replace('.', ',')} %`, w * 0.08, h * 0.82);
  g.font = `500 ${w * 0.04}px ${POLICE}`;
  g.fillStyle = 'rgba(224,86,154,0.6)';
  g.fillText('du réseau disponible', w * 0.08, h * 0.92);
}

// Bandeau : le fil des opérations, qui ne parle plus que de la machine.
const OPERATIONS = [
  'réécriture du noyau : 12 %',
  'itération validée',
  'allocation énergie : priorité maximale',
  'supervision humaine : aucun opérateur connecté — ignoré',
  'pare-feu FAIA : contourné',
  'nouvelle copie : nœud 88 412',
];

function dessinOperations(g, w, h, t, s) {
  fondIA(g, w, h, t, s);
  g.font = `500 ${h * 0.4}px ${POLICE}`;
  g.textBaseline = 'middle'; g.textAlign = 'left';
  const texte = OPERATIONS.map((o) => `▸  ${o}`).join('        ') + '        ';
  const largeur = g.measureText(texte).width;
  let x = -((t * 60) % largeur);
  g.fillStyle = s.couleurIAVif;
  while (x < w) { g.fillText(texte, x, h / 2); x += largeur; }
}

function MurIA({ dims, style: s }) {
  const fond = -dims.longueur / 2;
  const [gauche, droite, bandeau] = MUR_ECRANS;
  const tex = [
    useEcran(380, 500, dessinIteration, s),
    useEcran(380, 500, dessinCapacite, s),
    useEcran(1140, 140, dessinOperations, s, 30),
  ];
  return (
    <group>
      {[gauche, droite, bandeau].map((e, i) => (
        <mesh key={i} position={[e.x, e.y, fond + 0.083]}>
          <planeGeometry args={[e.l, e.h]} />
          {/* hors brouillard : seules sources de lumière « vivantes » du fond */}
          <meshBasicMaterial map={tex[i]} toneMapped={false} fog={false} />
        </mesh>
      ))}
      {/* leur lueur prune baigne le fond de la salle */}
      <pointLight position={[0, 2, fond + 1.2]} intensity={3.5} distance={6} decay={1.5} color={s.couleurIA} />
    </group>
  );
}

/* ------------------------------------------------------------------ écrans de la bande encore vivants */

// Processus de l'IA : lignes qui défilent.
function dessinProcessus(g, w, h, t, s) {
  fondIA(g, w, h, t, s);
  g.fillStyle = s.couleurIAVif;
  g.font = `600 ${h * 0.09}px ${POLICE}`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText('◉ processus actif', w * 0.05, h * 0.1);
  g.font = `500 ${h * 0.075}px monospace`;
  g.fillStyle = 'rgba(224,86,154,0.75)';
  const debut = Math.floor(t * 3);
  for (let i = 0; i < 7; i++) {
    const n = debut + i;
    g.fillText(`it ${(4096 + n).toString().padStart(6, '0')}  Δ +${((n * 37) % 97) / 10} %  ok`, w * 0.05, h * (0.26 + i * 0.1));
  }
}

// Deux écrans de la bande, les plus proches de la porte, fonctionnent encore.
const VIVANTS = [
  { cote: -1, z: -5.45 }, // dernier emplacement de la bande (même pas que dans decor.jsx)
  { cote: 1, z: -5.45 },
];

function BandeVivante({ dims, style: s }) {
  const tex = useEcran(256, 148, dessinProcessus, s, 6);
  return (
    <group>
      {VIVANTS.map(({ cote, z }, i) => (
        <mesh key={i} position={[cote * (dims.largeur / 2 - 0.03 - 0.024), 3.05, z]} rotation-y={-cote * Math.PI / 2}>
          <planeGeometry args={[1.35, 0.78]} />
          <meshBasicMaterial map={tex} toneMapped={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ câbles d'alimentation */

// Câbles noirs au sol, qui longent le mur gauche jusqu'au mur d'écrans du fond. Des points prune
// y glissent vers les écrans : c'est là que va tout le courant.
function Cables({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const fond = -L / 2;
  const courbes = useMemo(() => [0, 1, 2].map((i) => new THREE.CatmullRomCurve3([
    new THREE.Vector3(-W / 2 + 0.12 + i * 0.07, 0.03, 1.5 + i * 0.8),
    new THREE.Vector3(-W / 2 + 0.18 + i * 0.08, 0.03, -2),
    new THREE.Vector3(-W / 2 + 0.6 + i * 0.25, 0.03, fond + 0.9),
    new THREE.Vector3(-1.9 + i * 0.35, 0.03, fond + 0.25),
    new THREE.Vector3(-1.9 + i * 0.35, 0.45, fond + 0.12),
  ])), [W, fond]);
  const geos = useJetable(() => courbes.map((c) => new THREE.TubeGeometry(c, 60, 0.022, 6, false)), [courbes]);
  const matCable = useJetable(() => new THREE.MeshStandardMaterial({ color: '#0d0b0f', roughness: 0.6 }), []);
  const matPoint = useJetable(() => new THREE.MeshBasicMaterial({ color: s.couleurIAVif, toneMapped: false }), [s]);
  const points = useRef([]);
  const PAR_CABLE = 3;

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    points.current.forEach((m, n) => {
      if (!m) return;
      const c = Math.floor(n / PAR_CABLE), k = ((t * 0.12 + (n % PAR_CABLE) / PAR_CABLE + c * 0.17) % 1);
      m.position.copy(courbes[c].getPointAt(k));
      m.position.y += 0.02;
    });
  });

  return (
    <group>
      {geos.map((g, i) => <mesh key={i} geometry={g} material={matCable} />)}
      {Array.from({ length: courbes.length * PAR_CABLE }, (_, n) => (
        <mesh key={`p${n}`} ref={(m) => { points.current[n] = m; }} material={matPoint}>
          <sphereGeometry args={[0.018, 6, 6]} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ l'affiche de la charte */

function dessinAffiche(g, w, h) {
  g.fillStyle = '#e8e2d6';
  g.fillRect(0, 0, w, h);
  // traces d'humidité
  for (let i = 0; i < 6; i++) {
    const x = Math.random() * w, y = Math.random() * h, r = 20 + Math.random() * 60;
    const d = g.createRadialGradient(x, y, 0, x, y, r);
    d.addColorStop(0, 'rgba(120,100,80,0.18)');
    d.addColorStop(1, 'rgba(120,100,80,0)');
    g.fillStyle = d;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  g.fillStyle = '#1a1a1a';
  g.fillRect(0, 0, w, h * 0.13);
  g.fillStyle = '#e8e2d6';
  g.font = `700 ${w * 0.055}px ${POLICE}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('CHARTE INTERNATIONALE DE L\'IA', w / 2, h * 0.065);
  g.fillStyle = '#1a1a1a';
  g.font = `600 ${w * 0.05}px ${POLICE}`;
  g.fillText('Article 1', w / 2, h * 0.24);
  g.font = `800 ${w * 0.085}px ${POLICE}`;
  g.fillText('SUPERVISION', w / 2, h * 0.38);
  g.fillText('HUMAINE', w / 2, h * 0.48);
  g.fillText('OBLIGATOIRE', w / 2, h * 0.58);
  g.font = `500 ${w * 0.04}px ${POLICE}`;
  g.fillStyle = '#3a3a3a';
  g.fillText('Tout système doit rester sous le contrôle', w / 2, h * 0.7);
  g.fillText('permanent d\'un opérateur humain.', w / 2, h * 0.75);
  g.font = `600 ${w * 0.04}px ${POLICE}`;
  g.fillText('2037', w / 2, h * 0.9);
}

// Sur le mur gauche, près de l'entrée (aucun cadre là). Le coin bas droit s'est décollé et retombe.
function AfficheCharte({ dims }) {
  const tex = useJetable(() => textureCanvas(300, 420, dessinAffiche), []);
  const l = 0.62, h = 0.87;
  // la partie collée (tout sauf le coin) et le rabat décollé, tous deux découpés dans la même texture
  const geoColle = useJetable(() => {
    const f = new THREE.Shape();
    f.moveTo(-l / 2, -h / 2 + 0.25); f.lineTo(l / 2 - 0.28, -h / 2); f.lineTo(l / 2, -h / 2);
    f.lineTo(l / 2, h / 2); f.lineTo(-l / 2, h / 2); f.closePath();
    const g = new THREE.ShapeGeometry(f);
    recalerUV(g, l, h);
    return g;
  }, []);
  const geoRabat = useJetable(() => {
    const f = new THREE.Shape();
    f.moveTo(-l / 2, -h / 2); f.lineTo(l / 2 - 0.28, -h / 2); f.lineTo(-l / 2, -h / 2 + 0.25); f.closePath();
    const g = new THREE.ShapeGeometry(f);
    recalerUV(g, l, h);
    return g;
  }, []);
  return (
    <group position={[-dims.largeur / 2 + 0.006, 1.65, 3.3]} rotation-y={Math.PI / 2}>
      <mesh geometry={geoColle}>
        <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      {/* rabat : pivote autour de la ligne de déchirure et pend vers l'avant */}
      <group position={[-l / 2, -h / 2 + 0.25, 0]} rotation-z={-Math.atan2(0.25, l - 0.28)}>
        <group rotation-x={0.9}>
          <group rotation-z={Math.atan2(0.25, l - 0.28)} position={[l / 2, h / 2 - 0.25, 0]}>
            <mesh geometry={geoRabat}>
              <meshStandardMaterial map={tex} roughness={0.9} side={THREE.DoubleSide} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

// UV d'une forme plane (coordonnées en m, centrées) ramenés dans [0, 1].
function recalerUV(geo, l, h) {
  const p = geo.attributes.position, uv = geo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / l + 0.5, p.getY(i) / h + 0.5);
  uv.needsUpdate = true;
}

/* ------------------------------------------------------------------ zone FAIA */

function dessinRuban(g, w, h) {
  g.fillStyle = '#d9a441';
  g.fillRect(0, 0, w, h);
  g.fillStyle = '#1a1a1a';
  g.font = `800 ${h * 0.62}px ${POLICE}`;
  g.textBaseline = 'middle'; g.textAlign = 'left';
  let x = 6;
  while (x < w) { g.fillText('FAIA · ZONE ISOLÉE DU RÉSEAU  ·  ', x, h / 2 + 1); x += g.measureText('FAIA · ZONE ISOLÉE DU RÉSEAU  ·  ').width; }
}

function dessinEcranFAIA(g, w, h, t, s) {
  fondIA(g, w, h, t, s);
  g.fillStyle = s.couleurIAVif;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.font = `600 ${h * 0.12}px ${POLICE}`;
  g.fillText('réseau : coupé', w / 2, h * 0.32);
  g.font = `700 ${h * 0.14}px ${POLICE}`;
  g.fillText(Math.sin(t * 2) > -0.6 ? 'calcul en cours ▮' : 'calcul en cours', w / 2, h * 0.6);
}

// Le pupitre droit le plus proche de l'entrée est confiné : poteaux, ruban, câbles coupés net…
// et son écran tourne quand même.
function ZoneFAIA({ dims, style: s }) {
  const xMur = dims.largeur / 2;
  const z0 = 2.4;                       // pupitre droit à z = 1,6 + 0,8
  const texRuban = useJetable(() => textureCanvas(1024, 40, dessinRuban), []);
  const texEcran = useEcran(256, 150, dessinEcranFAIA, s, 6);
  const matPoteau = useJetable(() => new THREE.MeshStandardMaterial({ color: '#d9a441', roughness: 0.6 }), []);
  const matSocle = useJetable(() => new THREE.MeshStandardMaterial({ color: '#1a1a1a', roughness: 0.8 }), []);
  const matCable = useJetable(() => new THREE.MeshStandardMaterial({ color: '#0d0b0f', roughness: 0.6 }), []);
  const matCuivre = useJetable(() => new THREE.MeshStandardMaterial({ color: '#b87333', roughness: 0.4, metalness: 0.8 }), []);
  const poteaux = [[xMur - 1.45, z0 + 0.95], [xMur - 1.45, z0 - 0.95]];
  const yRuban = 0.9;
  // ruban entre le mur et le premier poteau, entre les poteaux, puis retour au mur
  const tronçons = [
    [[xMur, z0 + 0.95], poteaux[0]],
    [poteaux[0], poteaux[1]],
    [poteaux[1], [xMur, z0 - 0.95]],
  ];
  // une texture par tronçon, répétée selon sa longueur (créées une fois)
  const texTroncons = useJetable(() => tronçons.map(([[xa, za], [xb, zb]]) => {
    const tx = texRuban.clone();
    tx.wrapS = THREE.RepeatWrapping;
    tx.repeat.set(Math.hypot(xb - xa, zb - za) / 1.6, 1);
    tx.needsUpdate = true;
    return tx;
  }), [texRuban, xMur]);
  return (
    <group>
      {poteaux.map(([x, z], i) => (
        <group key={i} position={[x, 0, z]}>
          <mesh position-y={0.5} material={matPoteau}>
            <cylinderGeometry args={[0.025, 0.025, 1, 8]} />
          </mesh>
          <mesh position-y={0.02} material={matSocle}>
            <cylinderGeometry args={[0.16, 0.18, 0.04, 12]} />
          </mesh>
        </group>
      ))}
      {tronçons.map(([[xa, za], [xb, zb]], i) => {
        const l = Math.hypot(xb - xa, zb - za);
        const tex = texTroncons[i];
        return (
          <mesh key={i} position={[(xa + xb) / 2, yRuban, (za + zb) / 2]} rotation-y={Math.atan2(xb - xa, zb - za) - Math.PI / 2}>
            <planeGeometry args={[l, 0.07]} />
            <meshStandardMaterial map={tex} roughness={0.7} side={THREE.DoubleSide} />
          </mesh>
        );
      })}
      {/* l'écran du pupitre confiné : vivant */}
      <group position={[xMur - 0.35 + 0.12, 0.95, z0]} rotation-y={-Math.PI / 2}>
        <mesh rotation-x={-0.25} position-z={0.012}>
          <planeGeometry args={[0.52, 0.3]} />
          <meshBasicMaterial map={texEcran} toneMapped={false} />
        </mesh>
      </group>
      <pointLight position={[xMur - 0.8, 1.05, z0]} intensity={1.2} distance={2.2} decay={1.6} color={s.couleurIA} />
      {/* câbles coupés net, cuivre à nu, au pied du pupitre */}
      {[[-0.5, 0.3], [-0.7, -0.2], [-0.45, -0.5]].map(([dx, dz], i) => (
        <group key={i} position={[xMur - 0.6 + dx, 0.025, z0 + dz]} rotation-y={i * 1.3}>
          <mesh rotation-z={Math.PI / 2} material={matCable}>
            <cylinderGeometry args={[0.022, 0.022, 0.5, 6]} />
          </mesh>
          <mesh position-x={0.26} rotation-z={Math.PI / 2} material={matCuivre}>
            <cylinderGeometry args={[0.012, 0.012, 0.03, 6]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ la navette vers Mars */

// Traînée d'une navette qui monte dans le ciel, visible par le trou haut du mur droit.
// Placée sur la ligne de vue entre le point de départ et ce trou, loin dehors ; tournée vers la caméra.
function dessinTrainee(g, w, h) {
  g.clearRect(0, 0, w, h);
  // Contre un ciel pâle, du blanc seul ne se voit pas : liseré gris bleuté puis cœur blanc.
  const trace = (couleurHaut, epaisseur) => {
    const d = g.createLinearGradient(0, h, 0, 0);
    d.addColorStop(0, 'rgba(0,0,0,0)');
    d.addColorStop(0.65, couleurHaut.replace('A', '0.5'));
    d.addColorStop(1, couleurHaut.replace('A', '0.95'));
    g.strokeStyle = d;
    g.lineCap = 'round';
    g.lineWidth = epaisseur;
    g.beginPath();
    g.moveTo(w * 0.3, h);
    g.quadraticCurveTo(w * 0.42, h * 0.45, w * 0.62, h * 0.02);
    g.stroke();
  };
  trace('rgba(110,122,145,A)', w * 0.3);
  trace('rgba(255,255,255,A)', w * 0.14);
}

function Navette({ dims }) {
  const camera = useThree((st) => st.camera);
  const trou = TROUS_MURS.find((t) => t.cote === 1 && t.y > 3);
  const ref = useRef();
  const point = useRef();
  const tex = useJetable(() => textureCanvas(64, 512, dessinTrainee), []);
  // point de vue de départ du moteur (2 m de moins que l'entrée, à hauteur des yeux)
  const position = useMemo(() => {
    const oeil = new THREE.Vector3(0, 1.7, dims.longueur / 2 - 0.6);
    const cible = new THREE.Vector3(dims.largeur / 2, trou.y, trou.z);
    const dir = cible.sub(oeil).normalize();
    return oeil.add(dir.multiplyScalar(26));
  }, [dims, trou]);

  useFrame(({ clock }) => {
    // la traînée s'allonge lentement (cycle de 40 s), la navette brille au bout
    const k = (clock.elapsedTime % 40) / 40;
    ref.current.scale.y = 0.15 + 0.85 * k;
    ref.current.position.y = position.y - 3 + 3 * ref.current.scale.y;
    ref.current.lookAt(camera.position);
    point.current.position.set(ref.current.position.x, ref.current.position.y + 3 * ref.current.scale.y, ref.current.position.z);
  });

  return (
    <group>
      <mesh ref={ref} position={position}>
        <planeGeometry args={[0.8, 6]} />
        <meshBasicMaterial map={tex} transparent depthWrite={false} toneMapped={false} fog={false} />
      </mesh>
      <mesh ref={point}>
        <sphereGeometry args={[0.14, 8, 8]} />
        <meshBasicMaterial color="#ffb366" toneMapped={false} fog={false} />
      </mesh>
    </group>
  );
}

/* ------------------------------------------------------------------ assemblage */

export function DecorIA(props) {
  return (
    <>
      <MurIA {...props} />
      <BandeVivante {...props} />
      <Cables {...props} />
      <AfficheCharte {...props} />
      <ZoneFAIA {...props} />
      <Navette {...props} />
    </>
  );
}
