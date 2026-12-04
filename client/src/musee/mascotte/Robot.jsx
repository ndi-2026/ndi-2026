// Nova, la mascotte en pixel art (dessin dans novaDessin.js).
// `alerte` (0 → 1) : au-delà de 0,5 (vers 2046), Nova passe en mode énervé.
// `enervee` (facultatif) : true ou false pour forcer l'humeur, quelle que soit l'alerte.
// `croupier` : haut-de-forme, gilet et cartes, pour la roue.
// `parle` : la bouche bouge. `anime` : false = image fixe.
// `vivant` (écran titre, salle de jeu) : les yeux suivent la souris, la bouche bouge le temps qu'un message
// d'Unit-46 s'écrit dans le chat, il salue à l'arrivée à une table et sursaute au lancer (reactions.js).
import { useEffect, useRef } from 'react';
import { cn } from '@/lib/utils';
import { getEtat, useMusee } from '../store.js';
import { HAUTEUR, LARGEUR, rendreNova } from './novaDessin.js';
import { onReaction } from './reactions.js';

// Durée pendant laquelle la bouche bouge pour un message : à peu près le temps de l'écrire au fil des tokens.
const dureeParole = (texte) => Math.min(4500, 400 + texte.length * 28);

// Sursaut au lancer : saut, petite rotation, retombée (transform seulement).
const SAUT = [
  { transform: 'translateY(0) rotate(0) scale(1)' },
  { transform: 'translateY(4%) scale(1.06, 0.94)', offset: 0.15 },
  { transform: 'translateY(-16%) rotate(-5deg) scale(0.96, 1.05)', offset: 0.45 },
  { transform: 'translateY(0) rotate(2deg) scale(1.04, 0.96)', offset: 0.75 },
  { transform: 'translateY(0) rotate(0) scale(1)' },
];

export default function Robot({
  enervee,
  alerte = 0,
  parle = false,
  anime = true,
  croupier = false,
  vivant = false,
  className,
}) {
  const ref = useRef(null);
  const fachee = enervee ?? alerte > 0.5;
  // État du mode vivant, lu à chaque image (pas de rendu React).
  const vie = useRef({ regardX: 0, regardY: 0, salutJusqua: 0, parleJusqua: 0 });
  const dernierMessage = useMusee((s) => (vivant ? s.chat.findLast((m) => m.de === 'unit46')?.date : null));

  // Un nouveau message d'Unit-46 : il parle le temps de l'écrire.
  useEffect(() => {
    if (!vivant || !dernierMessage || Date.now() - dernierMessage > 3000) return;
    const texte = getEtat().chat.findLast((m) => m.date === dernierMessage)?.texte ?? '';
    vie.current.parleJusqua = performance.now() + dureeParole(texte);
  }, [vivant, dernierMessage]);

  // Les yeux suivent le pointeur ; salut et sursaut sur les réactions du jeu.
  useEffect(() => {
    if (!vivant || !anime) return;
    const suivre = (e) => {
      const r = ref.current?.getBoundingClientRect();
      if (!r?.width) return;
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height * 0.35);
      vie.current.regardX = Math.abs(dx) < r.width * 0.6 ? 0 : Math.sign(dx);
      vie.current.regardY = Math.abs(dy) < r.height * 0.5 ? 0 : Math.sign(dy);
    };
    const off = onReaction((type) => {
      if (type === 'salut') vie.current.salutJusqua = performance.now() + 1400;
      if (type === 'lance') ref.current?.animate?.(SAUT, { duration: 620, easing: 'cubic-bezier(.3,.7,.3,1)' });
    });
    window.addEventListener('pointermove', suivre, { passive: true });
    return () => {
      window.removeEventListener('pointermove', suivre);
      off();
    };
  }, [vivant, anime]);

  useEffect(() => {
    const g = ref.current.getContext('2d');
    const options = { enervee: fachee, croupier, parle, anime };
    if (!anime) {
      rendreNova(g, 0, options);
      return;
    }
    // Pixel art : 20 images par seconde suffisent, et rien quand le robot est caché (display: none).
    let id;
    let derniere = -Infinity;
    const boucle = (t) => {
      id = requestAnimationFrame(boucle);
      if (t - derniere < 50 || !ref.current?.getClientRects().length) return;
      derniere = t;
      const v = vie.current;
      rendreNova(g, t, {
        ...options,
        parle: parle || t < v.parleJusqua,
        salut: t < v.salutJusqua,
        regardX: v.regardX,
        regardY: v.regardY,
      });
    };
    id = requestAnimationFrame(boucle);
    return () => cancelAnimationFrame(id);
  }, [fachee, croupier, parle, anime]);

  return (
    <canvas
      ref={ref}
      width={LARGEUR}
      height={HAUTEUR}
      className={cn('h-auto w-16', className)}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden
    />
  );
}
