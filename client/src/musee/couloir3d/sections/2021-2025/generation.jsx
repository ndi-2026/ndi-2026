// 2021–2025 : génération en direct. À l'entrée dans la scène, l'IA « construit » le couloir sous les yeux du joueur.
// Un front balaie le couloir de l'entrée vers la porte :
//   - au-delà du front + ZONE : rien (le fond blanc lavande) ;
//   - entre les deux : une grille filaire violette posée sur les surfaces ;
//   - en deçà du front : la vraie matière, avec une lueur violette qui s'estompe juste derrière le front.
// Sans toucher au moteur : on complète (onBeforeCompile) le shader de tous les matériaux de la scène,
// y compris ceux des morceaux par défaut (cadres, porte), tant que la génération n'est pas finie.
import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { useScene } from '../../moteur/store';
import { DEPART_GENERATION } from './transition.jsx';

const DUREE = 3.2;    // s, durée du balayage
const ZONE = 3;       // m, profondeur de la zone en grille devant le front
const PAS_GRILLE = 2.5; // lignes par mètre

// Couleur en composantes sRGB (le code ajouté s'exécute après la conversion de couleur de three).
function rgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}

const VERTEX = /* glsl */ `
  vPosGeneration = (modelMatrix * vec4(transformed, 1.0)).xyz;
`;

const FRAGMENT = /* glsl */ `
  {
    float zg = vPosGeneration.z;
    if (zg < uFrontGeneration - uZoneGeneration) discard;
    if (zg < uFrontGeneration) {
      // Grille anticrénelée, seulement sur les axes qui varient le long de la surface.
      vec3 p = vPosGeneration * ${PAS_GRILLE.toFixed(2)};
      vec3 l = fwidth(p);
      vec3 d = abs(fract(p - 0.5) - 0.5) / max(l, vec3(1e-5));
      vec3 varie = step(vec3(1e-4), l);
      float m = min(min(mix(1e3, d.x, varie.x), mix(1e3, d.y, varie.y)), mix(1e3, d.z, varie.z));
      float ligne = 1.0 - min(m, 1.0);
      if (ligne < 0.05) discard;
      float proche = (zg - (uFrontGeneration - uZoneGeneration)) / uZoneGeneration; // 0 loin → 1 au front
      gl_FragColor = vec4(mix(uFondGeneration, uCouleurGeneration, ligne * mix(0.25, 1.0, proche)), 1.0);
    } else {
      float lueur = 1.0 - smoothstep(0.0, 0.8, zg - uFrontGeneration);
      gl_FragColor.rgb = mix(gl_FragColor.rgb, uCouleurGeneration, lueur * 0.65);
    }
  }
`;

function completer(materiau, uniforms) {
  materiau.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);
    shader.vertexShader = 'varying vec3 vPosGeneration;\n' + shader.vertexShader
      .replace('#include <project_vertex>', '#include <project_vertex>\n' + VERTEX);
    shader.fragmentShader = [
      'varying vec3 vPosGeneration;',
      'uniform float uFrontGeneration;',
      'uniform float uZoneGeneration;',
      'uniform vec3 uCouleurGeneration;',
      'uniform vec3 uFondGeneration;',
    ].join('\n') + '\n' + shader.fragmentShader.replace(/}\s*$/, FRAGMENT + '\n}');
  };
  materiau.customProgramCacheKey = () => 'generation-2021-2025';
  materiau.userData.generation = true;
  materiau.needsUpdate = true;
}

// Moment où démarre la génération : pendant le fondu de la transition d'entrée (la salle est montée au
// moment où l'écran est couvert), ou tout de suite sans transition.
function useDepart() {
  const depart = useRef(null);
  const clock = useThree((s) => s.clock);
  useEffect(() => {
    const transition = useScene.getState().transition;
    const delai = transition?.vers?.id === '2021-2025' ? DEPART_GENERATION / 1000 : 0;
    depart.current = clock.elapsedTime + delai;
  }, [clock]);
  return depart;
}

export function Generation({ dims, style: s }) {
  const scene = useThree((st) => st.scene);
  const L = dims.longueur;
  const debut = L / 2 + 1;          // la grille commence ~1,4 m devant le point de vue de départ ; au-delà, vide
  const fin = -L / 2 - 1;           // tout est généré, lueur comprise (elle s'étend sur 0,8 m)
  const uniforms = useMemo(() => ({
    uFrontGeneration: { value: debut },
    uZoneGeneration: { value: ZONE },
    uCouleurGeneration: { value: rgb(s.couleurGrille) },
    uFondGeneration: { value: rgb(s.couleurFond) },
  }), [debut, s]);
  const depart = useDepart();
  const fini = useRef(false);

  useFrame(({ clock }) => {
    if (fini.current) return;
    // Complète les matériaux arrivés depuis l'image précédente (cartes chargées en cours de route…).
    scene.traverse((o) => {
      const mats = o.material ? [].concat(o.material) : [];
      for (const m of mats) if (!m.userData.generation) completer(m, uniforms);
    });
    if (depart.current === null) return;
    const t = Math.min(1, Math.max(0, (clock.elapsedTime - depart.current) / DUREE));
    const lisse = 1 - (1 - t) ** 3; // départ franc (pas d'écran blanc), arrivée en douceur
    uniforms.uFrontGeneration.value = debut + (fin - debut) * lisse;
    if (t === 1) fini.current = true;
  });

  return null;
}
