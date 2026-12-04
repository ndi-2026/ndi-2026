// Éclairage de la salle IX : une seule source, le projecteur fixé au plafond au-dessus du pupitre.
// Son faisceau tombe droit vers le sol et découpe un disque de lumière. Rien d'autre n'éclaire la salle.
// Le moteur n'a ni bloom ni ombres : le faisceau dans l'air et le halo au sol sont dessinés.
import * as THREE from 'three';
import { textureCanvas, useJetable } from '../../moteur/outils.js';
import { PUPITRE_Z, PROJECTEUR } from './mesures.js';

const { hauteur: H, rayonSol: R } = PROJECTEUR;
const ANGLE = Math.atan(R / H);

// Faisceau dans l'air : un cône ouvert, lumineux près de l'objectif, qui s'efface en descendant
// et sur ses bords (on le voit de face, pas comme un abat-jour plein).
function materiauFaisceau(couleur) {
  return new THREE.ShaderMaterial({
    uniforms: { couleur: { value: new THREE.Color(couleur) } },
    vertexShader: /* glsl */ `
      varying float vHaut;
      varying vec3 vNormale;
      varying vec3 vVue;
      void main() {
        vHaut = position.y / ${H.toFixed(2)} + 0.5;            // 0 au sol, 1 au plafond
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vNormale = normalize(normalMatrix * normal);
        vVue = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: /* glsl */ `
      uniform vec3 couleur;
      varying float vHaut;
      varying vec3 vNormale;
      varying vec3 vVue;
      void main() {
        float face = abs(dot(normalize(vNormale), normalize(vVue)));   // 1 au centre du cône vu de face, 0 sur ses bords
        float a = pow(face, 1.6) * (0.04 + 0.16 * vHaut * vHaut);
        gl_FragColor = vec4(couleur, a);
      }`,
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
  });
}

// Halo au sol : bord doux du disque de lumière, plus large que la tache du projecteur.
const TAILLE_HALO = R * 2.3;
function textureHalo() {
  return textureCanvas(256, 256, (g, w, h) => {
    const d = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
    d.addColorStop(0, 'rgba(255,255,255,0.35)');
    d.addColorStop(0.55, 'rgba(255,255,255,0.18)');
    d.addColorStop(0.75, 'rgba(255,255,255,0.05)');
    d.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = d;
    g.fillRect(0, 0, w, h);
  });
}

export function Eclairage({ style }) {
  const couleur = style.couleurProjecteur;
  const faisceau = useJetable(() => materiauFaisceau(couleur), [couleur]);
  const halo = useJetable(textureHalo, []);
  // Cible du spot, au sol sous le projecteur (sans elle, le spot vise le centre de la salle et penche).
  const cible = useJetable(() => new THREE.Object3D(), []);
  return (
    <group position-z={PUPITRE_Z}>
      {/* La vraie lumière : un spot étroit, bord adouci, rien d'autre. */}
      <primitive object={cible} />
      <spotLight target={cible} position={[0, H, 0]} angle={ANGLE} penumbra={0.35} intensity={900} decay={2} distance={0} color={couleur} />
      {/* Faisceau dessiné, du projecteur jusqu'au sol. */}
      <mesh position-y={H / 2} material={faisceau}>
        <cylinderGeometry args={[0.09, R, H, 48, 1, true]} />
      </mesh>
      {/* Halo au sol. */}
      <mesh position-y={0.005} rotation-x={-Math.PI / 2}>
        <planeGeometry args={[TAILLE_HALO, TAILLE_HALO]} />
        <meshBasicMaterial map={halo} color={couleur} transparent depthWrite={false} blending={THREE.AdditiveBlending} fog={false} />
      </mesh>
      {/* L'objectif du projecteur, seul point visible au plafond. */}
      <mesh position-y={H - 0.02} rotation-x={Math.PI / 2}>
        <circleGeometry args={[0.09, 32]} />
        <meshBasicMaterial color={couleur} fog={false} />
      </mesh>
    </group>
  );
}
