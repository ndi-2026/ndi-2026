// Nova, la mascotte en pixel art (dessin dans novaDessin.js).
// `alerte` (0 → 1) : au-delà de 0,5 (vers 2046), Nova passe en mode énervé.
// `enervee` (facultatif) : true ou false pour forcer l'humeur, quelle que soit l'alerte.
// `croupier` : haut-de-forme, gilet et cartes, pour la roue.
// `parle` : la bouche bouge. `anime` : false = image fixe.
// `vivant` (écran titre, salle de jeu) : les yeux suivent la souris, la bouche bouge le temps qu'un message
// d'Unit-46 s'écrit dans le chat, il salue à l'arrivée à une table et sursaute au lancer (reactions.js).
// `cliquable` : un clic le fait réagir. Neuf fois sur dix, un bavardage de robot et un petit saut ; une fois sur
// dix, le « hee-hee », avec sa danse (tour sur lui-même, pose penchée, saut, éclats). Sans « réduire les effets »
// seulement pour le mouvement : le son, lui, suit les réglages de son.
import { useEffect, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { jouer, jouerEchantillon } from '../son/effets.js';
import { attenuer } from '../son/moteur.js';
import { getEtat, mascotte, useMusee } from '../store.js';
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

// Réaction au clic, version robot : deux petits sauts, la tête qui penche.
const BIP = [
  { transform: 'translateY(0) rotate(0)' },
  { transform: 'translateY(-8%) rotate(-5deg)', offset: 0.25 },
  { transform: 'translateY(0) rotate(0) scale(1.05, 0.95)', offset: 0.45 },
  { transform: 'translateY(-4%) rotate(4deg)', offset: 0.7 },
  { transform: 'translateY(0) rotate(0)' },
];

// Version « hee-hee » : tour complet, pose penchée en avant tenue un instant, petit saut, retour.
const DANSE = [
  { transform: 'translateY(0) rotateY(0) rotate(0)', transformOrigin: '50% 85%' },
  { transform: 'translateY(-6%) rotateY(180deg) rotate(0)', transformOrigin: '50% 85%', offset: 0.16 },
  { transform: 'translateY(-8%) rotateY(360deg) rotate(0)', transformOrigin: '50% 85%', offset: 0.32 },
  { transform: 'translateY(0) scale(1.05, 0.95)', transformOrigin: '50% 85%', offset: 0.4 },
  { transform: 'translateX(5%) rotate(-15deg)', transformOrigin: '50% 85%', offset: 0.52 },
  { transform: 'translateX(5%) rotate(-15deg)', transformOrigin: '50% 85%', offset: 0.76 },
  { transform: 'translateY(-10%) rotate(4deg) scale(0.97, 1.04)', transformOrigin: '50% 85%', offset: 0.88 },
  { transform: 'translateY(0) rotate(0)', transformOrigin: '50% 85%' },
];
const DUREE_DANSE = 1500;
const ECLATS = [
  { left: '8%', top: '12%', '--delai': '0.45s' },
  { left: '82%', top: '6%', '--delai': '0.6s' },
  { left: '74%', top: '42%', '--delai': '0.75s' },
];

export default function Robot({
  enervee,
  alerte = 0,
  parle = false,
  anime = true,
  croupier = false,
  vivant = false,
  cliquable = false,
  className,
}) {
  const ref = useRef(null);
  const occupe = useRef(false);
  const [eclats, setEclats] = useState(false);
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

  async function reagirAuClic() {
    if (occupe.current) return; // pas de mitraillage : une réaction à la fois
    occupe.current = true;
    const liberer = (ms) => setTimeout(() => (occupe.current = false), ms);
    if (Math.random() < 0.1) {
      const lever = attenuer(0.25); // la musique s'efface derrière le « hee-hee »
      const duree = await jouerEchantillon('heehee');
      setTimeout(lever, Math.max(duree * 1000, 1100) + 250);
      vie.current.parleJusqua = performance.now() + 1100;
      if (anime) {
        ref.current?.animate?.(DANSE, { duration: DUREE_DANSE, easing: 'cubic-bezier(.3,.7,.3,1)' });
        setEclats(true);
        setTimeout(() => setEclats(false), DUREE_DANSE);
      }
      liberer(DUREE_DANSE);
    } else {
      const ms = Math.max(520, (jouer('robot') || 0.6) * 1000);
      vie.current.parleJusqua = performance.now() + ms;
      if (anime) ref.current?.animate?.(BIP, { duration: ms, easing: 'cubic-bezier(.3,.7,.3,1)' });
      liberer(ms);
    }
  }

  const dessin = (
    <canvas
      ref={ref}
      width={LARGEUR}
      height={HAUTEUR}
      className={cn('h-auto', cliquable ? 'block w-full' : cn('w-16', className))}
      style={{ imageRendering: 'pixelated' }}
      aria-hidden
    />
  );
  if (!cliquable) return dessin;
  return (
    <button
      type="button"
      data-son="aucun"
      onClick={reagirAuClic}
      aria-label={`${mascotte.nom} : cliquer pour le faire réagir`}
      className={cn(
        'relative block h-auto w-16 cursor-pointer rounded-md [perspective:400px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current',
        className,
      )}
    >
      {dessin}
      {eclats && ECLATS.map((style, i) => <span key={i} aria-hidden className="robot-eclat" style={style} />)}
    </button>
  );
}
