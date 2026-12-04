// 2031–2035 : décor. Une salle de contrôle d'où un seul modèle gère le monde, et personne aux commandes.
// Passe A : le monde délégué (bande d'écrans, mur d'écrans du fond, pupitres et fauteuils vides).
// Passe B : la menace discrète, plus présente vers la porte (fenêtres qui se copient d'écran en écran,
// version du grand écran qui passe de 79 à 81). Rien d'ouvertement hostile.
// Rien dans la zone des cadres (murs entre 1,2 et 2,5 m) ; aucune guerre dans le décor.
import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils';
import { POLICE, useCanvasAnime } from './canvas';
import { MUR_ECRANS } from './mesures';

/* ------------------------------------------------------------------ écrans animés */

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

// Cadre commun d'un tableau de bord : fond, titre, pied « ✓ optimisé par Fable 79 ».
function gabarit(g, w, h, s, titre) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.fillStyle = 'rgba(124,91,184,0.18)';
  g.fillRect(0, 0, w, h * 0.16);
  g.fillStyle = s.couleurTexte;
  g.font = `600 ${h * 0.085}px ${POLICE}`;
  g.textAlign = 'left'; g.textBaseline = 'middle';
  g.fillText(titre, w * 0.04, h * 0.08);
  g.fillStyle = s.couleurOk;
  g.font = `600 ${h * 0.075}px ${POLICE}`;
  g.fillText('✓ optimisé par Fable 79', w * 0.04, h * 0.92);
}

// Ville vue du dessus : rues en grille, points de trafic qui circulent sans jamais se croiser mal.
function dessinVille(g, w, h, t, s) {
  gabarit(g, w, h, s, 'VILLE · trafic');
  const x0 = w * 0.04, y0 = h * 0.2, lw = w * 0.92, lh = h * 0.62;
  g.strokeStyle = 'rgba(201,195,220,0.22)';
  g.lineWidth = 2;
  for (let i = 0; i <= 6; i++) { const x = x0 + (lw * i) / 6; g.beginPath(); g.moveTo(x, y0); g.lineTo(x, y0 + lh); g.stroke(); }
  for (let j = 0; j <= 3; j++) { const y = y0 + (lh * j) / 3; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + lw, y); g.stroke(); }
  g.fillStyle = s.couleurOk;
  for (let i = 0; i < 18; i++) {
    const p = (t * 0.08 + i * 0.137) % 1;
    if (i % 2) g.fillRect(x0 + (lw * (i % 7)) / 6 - 2, y0 + lh * p - 2, 5, 5);
    else g.fillRect(x0 + lw * p - 2, y0 + (lh * (i % 4)) / 3 - 2, 5, 5);
  }
}

// Climat : une courbe qui monte puis se stabilise, au trait vert.
function dessinClimat(g, w, h, t, s) {
  gabarit(g, w, h, s, 'CLIMAT · +1,4 °C stabilisé');
  const x0 = w * 0.06, y0 = h * 0.24, lw = w * 0.88, lh = h * 0.56;
  g.strokeStyle = 'rgba(201,195,220,0.15)';
  g.lineWidth = 1;
  for (let j = 0; j <= 4; j++) { const y = y0 + (lh * j) / 4; g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + lw, y); g.stroke(); }
  const avance = Math.min(1, (t % 12) / 8); // la courbe se trace, puis reste
  g.strokeStyle = s.couleurOk;
  g.lineWidth = 3;
  g.beginPath();
  for (let i = 0; i <= 60 * avance; i++) {
    const k = i / 60;
    const v = (1 - Math.exp(-k * 4)) * 0.75 + Math.sin(k * 40) * 0.015 * (1 - k);
    const x = x0 + lw * k, y = y0 + lh * (1 - v);
    if (i === 0) g.moveTo(x, y); else g.lineTo(x, y);
  }
  g.stroke();
}

// Votes : la recommandation adoptée, un pourcentage écrasant.
function dessinVotes(g, w, h, t, s) {
  gabarit(g, w, h, s, 'VOTES · recommandation n° 4 812');
  const pc = 99.6 + 0.2 * Math.sin(t * 0.7);
  g.fillStyle = s.couleurTexte;
  g.textAlign = 'center';
  g.font = `700 ${h * 0.26}px ${POLICE}`;
  g.fillText(`${pc.toFixed(1).replace('.', ',')} %`, w / 2, h * 0.46);
  g.font = `500 ${h * 0.08}px ${POLICE}`;
  g.fillStyle = 'rgba(201,195,220,0.7)';
  g.fillText('adoptée', w / 2, h * 0.64);
  g.fillStyle = 'rgba(201,195,220,0.15)';
  g.fillRect(w * 0.1, h * 0.74, w * 0.8, h * 0.035);
  g.fillStyle = s.couleurOk;
  g.fillRect(w * 0.1, h * 0.74, w * 0.8 * (pc / 100), h * 0.035);
}

// Hôpitaux : des lignes de services, toutes à zéro attente.
function dessinHopitaux(g, w, h, t, s) {
  gabarit(g, w, h, s, 'SANTÉ · files d\'attente');
  const services = ['Urgences', 'Oncologie', 'Pédiatrie', 'Chirurgie'];
  g.font = `500 ${h * 0.075}px ${POLICE}`;
  services.forEach((nom, i) => {
    const y = h * (0.3 + i * 0.13);
    g.textAlign = 'left';
    g.fillStyle = s.couleurTexte;
    g.fillText(nom, w * 0.06, y);
    g.textAlign = 'right';
    g.fillStyle = s.couleurOk;
    g.fillText('0 en attente', w * 0.94, y);
  });
  // balayage lent, signe que tout est surveillé en continu
  const y = h * (0.22 + 0.56 * ((t * 0.15) % 1));
  g.fillStyle = 'rgba(111,224,176,0.08)';
  g.fillRect(0, y, w, h * 0.04);
}

const DASHBOARDS = [dessinVille, dessinClimat, dessinVotes, dessinHopitaux];

/* ------------------------------------------------------------------ bande d'écrans */

// Bande d'écrans au-dessus des cadres, sur les deux murs. Quatre textures partagées.
const BANDE = { y: 3.05, largeur: 1.35, hauteur: 0.78, pas: 1.65 };

function BandeEcrans({ dims, style: s }) {
  const { largeur: W, longueur: L } = dims;
  const textures = [
    useEcran(384, 222, DASHBOARDS[0], s),
    useEcran(384, 222, DASHBOARDS[1], s),
    useEcran(384, 222, DASHBOARDS[2], s),
    useEcran(384, 222, DASHBOARDS[3], s),
  ];
  const matCadre = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.4, metalness: 0.6 }), [s]);
  const texFenetre = useJetable(() => textureCanvas(160, 100, dessinFenetre(s)), [s]);
  const positions = [];
  for (let z = L / 2 - 4.2; z > -L / 2 + 0.9; z -= BANDE.pas) positions.push(z); // pas trop près du point de vue de départ

  return (
    <group>
      {[-1, 1].map((cote) => positions.map((z, i) => (
        <group key={`${cote}${i}`} position={[cote * (W / 2 - 0.03), BANDE.y, z]} rotation-y={-cote * Math.PI / 2}>
          <mesh material={matCadre}>
            <boxGeometry args={[BANDE.largeur + 0.05, BANDE.hauteur + 0.05, 0.04]} />
          </mesh>
          <mesh position-z={0.021}>
            <planeGeometry args={[BANDE.largeur, BANDE.hauteur]} />
            <meshBasicMaterial map={textures[(i + (cote > 0 ? 2 : 0)) % 4]} toneMapped={false} />
          </mesh>
          {/* p : 0 côté entrée → 1 côté porte */}
          <FenetreCopiee p={positions.length > 1 ? i / (positions.length - 1) : 1} graine={i * 2 + (cote > 0 ? 1 : 0)} texture={texFenetre} />
        </group>
      )))}
    </group>
  );
}

/* ------------------------------------------------------------------ mur d'écrans du fond */

// Grand panneau gauche : état du système.
function dessinEtat(g, w, h, t, s) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = s.couleurNeonVif;
  g.font = `700 ${w * 0.14}px ${POLICE}`;
  g.fillText(`Fable ${versionA(t)}`, w / 2, h * 0.32);
  g.fillStyle = s.couleurTexte;
  g.font = `500 ${w * 0.055}px ${POLICE}`;
  g.fillText('tous les systèmes', w / 2, h * 0.47);
  g.fillText('fonctionnent normalement', w / 2, h * 0.53);
  // pastille verte qui « respire »
  const a = 0.6 + 0.4 * Math.sin(t * 1.5);
  g.fillStyle = `rgba(111,224,176,${a})`;
  g.beginPath(); g.arc(w / 2, h * 0.68, w * 0.05, 0, Math.PI * 2); g.fill();
  g.fillStyle = s.couleurEcran;
  g.font = `700 ${w * 0.06}px ${POLICE}`;
  g.fillText('✓', w / 2, h * 0.685);
}

// Grand panneau droit : régions gérées (points sur une grille, tous verts).
function dessinRegions(g, w, h, t, s) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillStyle = s.couleurTexte;
  g.font = `600 ${w * 0.06}px ${POLICE}`;
  g.fillText('RÉGIONS DÉLÉGUÉES', w / 2, h * 0.1);
  const cols = 14, lignes = 14;
  for (let i = 0; i < cols; i++) {
    for (let j = 0; j < lignes; j++) {
      const n = i * lignes + j;
      if (n >= 194) continue;
      const x = w * (0.12 + (0.76 * i) / (cols - 1));
      const y = h * (0.2 + (0.6 * j) / (lignes - 1));
      const pulse = 0.55 + 0.45 * Math.sin(t * 2 + n * 0.37);
      g.fillStyle = `rgba(111,224,176,${pulse})`;
      g.beginPath(); g.arc(x, y, w * 0.012, 0, Math.PI * 2); g.fill();
    }
  }
  g.fillStyle = s.couleurOk;
  g.font = `700 ${w * 0.075}px ${POLICE}`;
  g.fillText('194 / 194', w / 2, h * 0.9);
}

// Bandeau : fil des décisions déléguées, qui défile.
const DECISIONS = [
  'Lyon : feux de circulation optimisés',
  'Quotas carbone ajustés : 61 pays',
  'Recommandation n° 4 812 adoptée',
  'Réseau électrique européen équilibré',
  'Budget de santé réparti automatiquement',
  'Session parlementaire : aucune objection',
];

function dessinBandeau(g, w, h, t, s) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.font = `500 ${h * 0.42}px ${POLICE}`;
  g.textBaseline = 'middle'; g.textAlign = 'left';
  const texte = DECISIONS.map((d) => `✓  ${d}`).join('      ·      ') + '      ·      ';
  const largeur = g.measureText(texte).width;
  let x = -((t * 70) % largeur);
  g.fillStyle = s.couleurTexte;
  while (x < w) { g.fillText(texte, x, h / 2); x += largeur; }
}

function MurEcransAllume({ dims, style: s }) {
  const fond = -dims.longueur / 2;
  const [gauche, droite, bandeau] = MUR_ECRANS;
  const texEtat = useEcran(380, 500, dessinEtat, s);
  const texRegions = useEcran(380, 500, dessinRegions, s);
  const texBandeau = useEcran(1140, 140, dessinBandeau, s, 30);
  const z = fond + 0.083;
  return (
    <group>
      {[[gauche, texEtat], [droite, texRegions], [bandeau, texBandeau]].map(([e, tex], i) => (
        <mesh key={i} position={[e.x, e.y, z]}>
          <planeGeometry args={[e.l, e.h]} />
          {/* Hors brouillard : ce sont des sources de lumière, ils doivent percer la pénombre du fond. */}
          <meshBasicMaterial map={tex} toneMapped={false} fog={false} />
        </mesh>
      ))}
    </group>
  );
}

/* ------------------------------------------------------------------ pupitres vides */

// Pupitre contre le mur, sous les cadres, avec un petit écran tourné vers l'opérateur absent,
// et un fauteuil reculé, légèrement de biais : on a laissé la place.
const PUPITRES = [1.6, -1.6, -4.4];

function dessinPupitre(g, w, h, _t, s) {
  g.fillStyle = s.couleurEcran;
  g.fillRect(0, 0, w, h);
  g.fillStyle = s.couleurTexte;
  g.font = `500 ${h * 0.13}px ${POLICE}`;
  g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText('session ouverte', w / 2, h * 0.38);
  g.fillStyle = s.couleurOk;
  g.font = `500 ${h * 0.11}px ${POLICE}`;
  g.fillText('aucune action requise', w / 2, h * 0.62);
}

function Pupitre({ cote, z, dims, matMetal, matSiege, texEcran }) {
  const x = cote * (dims.largeur / 2 - 0.35);
  const vers = -cote; // direction du couloir
  return (
    <group position={[x, 0, z]}>
      {/* plateau + caisson */}
      <mesh position-y={0.74} material={matMetal}>
        <boxGeometry args={[0.6, 0.04, 1.3]} />
      </mesh>
      <mesh position={[cote * 0.12, 0.37, 0]} material={matMetal}>
        <boxGeometry args={[0.3, 0.72, 1.2]} />
      </mesh>
      {/* petit écran incliné, tourné vers le couloir (vers l'opérateur) */}
      <group position={[cote * 0.12, 0.95, 0]} rotation-y={vers > 0 ? Math.PI / 2 : -Math.PI / 2}>
        <mesh rotation-x={-0.25} material={matMetal}>
          <boxGeometry args={[0.56, 0.34, 0.02]} />
        </mesh>
        <mesh rotation-x={-0.25} position-z={0.011}>
          <planeGeometry args={[0.52, 0.3]} />
          <meshBasicMaterial map={texEcran} toneMapped={false} />
        </mesh>
      </group>
      {/* fauteuil reculé, de biais */}
      <group position={[vers * 0.95, 0, 0.25]} rotation-y={vers * 0.5 + (vers > 0 ? -Math.PI / 2 : Math.PI / 2)}>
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
    </group>
  );
}

function Pupitres({ dims, style: s }) {
  const matMetal = useJetable(() => new THREE.MeshStandardMaterial({ color: s.couleurCadre, roughness: 0.45, metalness: 0.6 }), [s]);
  const matSiege = useJetable(() => new THREE.MeshStandardMaterial({ color: '#1f1a30', roughness: 0.8 }), []);
  const texEcran = useEcran(256, 150, dessinPupitre, s, 2);
  return (
    <group>
      {[-1, 1].map((cote) => PUPITRES.map((z) => (
        <Pupitre key={`${cote}${z}`} cote={cote} z={z + (cote > 0 ? 0.8 : 0)} dims={dims}
          matMetal={matMetal} matSiege={matSiege} texEcran={texEcran} />
      )))}
    </group>
  );
}

/* ------------------------------------------------------------------ menace discrète (passe B) */

// Version affichée sur le grand écran : 79, puis 80, puis 81, sans annonce.
// Le passage dure une fraction de seconde, avec un chiffre qui hésite.
const VERSIONS = [[0, 79], [24, 80], [40, 81]];
function versionA(t) {
  let v = 79;
  for (const [debut, n] of VERSIONS) if (t >= debut) v = n;
  const bascule = VERSIONS.some(([debut]) => debut > 0 && t >= debut && t < debut + 0.35);
  return bascule && Math.sin(t * 90) > 0 ? v - 1 : v;
}

// Petite fenêtre « copie » : barre de titre, lignes de code. Même lilas que le reste : on peut la rater.
function dessinFenetre(s) {
  return (g, w, h) => {
    g.fillStyle = '#100d1e';
    g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(201,195,220,0.5)';
    g.lineWidth = 2;
    g.strokeRect(1, 1, w - 2, h - 2);
    g.fillStyle = 'rgba(124,91,184,0.5)';
    g.fillRect(0, 0, w, 16);
    g.fillStyle = s.couleurTexte;
    g.font = `600 11px ${POLICE}`;
    g.textBaseline = 'middle';
    g.fillText('f81 · copie', 6, 9);
    g.font = `500 10px monospace`;
    g.fillStyle = 'rgba(201,195,220,0.75)';
    ['0x7f3a  0x0019  0xc2e1', 'alloc 4 096 Mo … ok', 'sync → nœud 2 117', 'sync → nœud 2 118'].forEach((l, i) => g.fillText(l, 6, 32 + i * 17));
  };
}

// Une copie apparaît sur l'écran au bout d'un délai qui dépend de sa place : d'abord près de la porte,
// puis de plus en plus loin vers l'entrée. Elle change de place de temps en temps, et clignote rarement.
function FenetreCopiee({ p, graine, texture }) {
  const ref = useRef();
  const hasard = useMemo(() => {
    let x = (graine * 9301 + 49297) % 233280;
    return () => { x = (x * 9301 + 49297) % 233280; return x / 233280; };
  }, [graine]);
  // Tirés une seule fois (pas à chaque rendu).
  const { apparition, periode } = useMemo(() => ({
    apparition: 6 + (1 - p) * 34 + hasard() * 4, // s
    periode: 7 + hasard() * 5,                    // s entre deux déplacements
  }), [p, hasard]);
  const place = useRef({ n: -1 });

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    const m = ref.current;
    if (!m) return;
    m.visible = t > apparition && Math.sin(t * 0.9 + graine) > -0.97;
    const n = Math.floor((t - apparition) / periode);
    if (n !== place.current.n) {
      place.current.n = n;
      m.position.x = (hasard() - 0.5) * (BANDE.largeur - 0.45);
      m.position.y = (hasard() - 0.5) * (BANDE.hauteur - 0.3);
    }
  });

  return (
    <mesh ref={ref} position-z={0.024} visible={false}>
      <planeGeometry args={[0.4, 0.25]} />
      <meshBasicMaterial map={texture} toneMapped={false} />
    </mesh>
  );
}

/* ------------------------------------------------------------------ décor */

export function Decor(props) {
  const { dims, style: s } = props;
  return (
    <>
      {/* Brouillard violet nuit, assez présent : le fond du couloir se perd dans la pénombre. */}
      <fog attach="fog" args={[s.couleurFond, 5, dims.longueur + 4]} />
      <BandeEcrans {...props} />
      <MurEcransAllume {...props} />
      <Pupitres {...props} />
    </>
  );
}
