// Structure de la salle IX : presque rien. Pas de murs ni de plafond, le noir en tient lieu.
// Un sol de pierre noire mate, très large, sans aucune ouverture.
import { textureCanvas, useJetable } from '../../moteur/outils.js';
import { SOL_ETENDU } from './mesures.js';

// Pas de murs ni de plafond : la salle n'a pas de limites visibles.
export function Murs() { return null; }
export function Plafond() { return null; }

// Grandes dalles de pierre mate, joints à peine plus sombres, grain léger. Dessinée en gris : la couleur du sol la teinte.
function textureDalles() {
  return textureCanvas(512, 512, (g, w, h) => {
    g.fillStyle = '#9a9a9a';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${Math.random() * 0.05})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    g.strokeStyle = 'rgba(0,0,0,0.55)';
    g.lineWidth = 3;
    g.strokeRect(0, 0, w, h);
  }, { repetition: [SOL_ETENDU / 1.5, SOL_ETENDU / 1.5] }); // une dalle = 1,5 m
}

export function Sol({ style }) {
  const tex = useJetable(textureDalles, []);
  return (
    <mesh rotation-x={-Math.PI / 2}>
      <planeGeometry args={[SOL_ETENDU, SOL_ETENDU]} />
      <meshStandardMaterial color={style.couleurSol} map={tex} roughness={0.85} metalness={0} />
    </mesh>
  );
}
