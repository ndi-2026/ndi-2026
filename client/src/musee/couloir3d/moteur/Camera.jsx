// Caméra point and click : elle rejoint en douceur la cible `vue` du store.
// Dans le couloir, elle suit légèrement la souris (parallaxe) pour donner de la profondeur.
import { useLayoutEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { useScene } from './store';

const tmp = new THREE.Vector3();
const cibleParallaxe = new THREE.Vector3();

export function CameraRig() {
  const camera = useThree((s) => s.camera);
  const look = useRef(new THREE.Vector3());
  const parallaxe = useRef(new THREE.Vector3());
  const teleport = useScene((s) => s.teleport);

  // Placement instantané (arrivée dans une section).
  useLayoutEffect(() => {
    const { vue } = useScene.getState();
    if (!vue) return;
    camera.position.set(...vue.pos);
    look.current.set(...vue.look);
    camera.lookAt(look.current);
  }, [teleport, camera]);

  useFrame((state, dt) => {
    const { vue, mode } = useScene.getState();
    if (!vue) return;
    const k = 1 - Math.exp(-Math.min(dt, 0.1) * 3.5);
    camera.position.lerp(tmp.set(...vue.pos), k);
    look.current.lerp(tmp.set(...vue.look), k);

    const libre = mode === 'couloir';
    cibleParallaxe.set(libre ? state.pointer.x * 1.2 : 0, libre ? state.pointer.y * 0.5 : 0, 0);
    parallaxe.current.lerp(cibleParallaxe, 0.05);
    camera.lookAt(tmp.copy(look.current).add(parallaxe.current));
  });

  return null;
}

/** Résolution de rendu par section (1 = native, 0.25 = gros pixels). */
export function Resolution({ facteur }) {
  const setDpr = useThree((s) => s.setDpr);
  useLayoutEffect(() => {
    // Plafond à 1,5 : au-delà, la différence ne se voit pas et le coût double (écrans Retina, 4K).
    setDpr(Math.min(window.devicePixelRatio, 1.5) * facteur);
  }, [facteur, setDpr]);
  return null;
}
