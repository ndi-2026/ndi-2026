// État de la scène 3D (Zustand) : caméra, mode, transition entre salles.
// Repris du dépôt design-couloirs. Ici la scène ne garde PAS le jeu : la salle courante, les œuvres
// et les cartes viennent du site (store du musée) par les props de Couloir3D, et les actions
// remontent au site par les « rappels » (onChoisirOeuvre, onSuivante, onPrecedente).
import { create } from 'zustand';
import { SECTIONS } from './sections';
import { jouer } from '../../son/effets.js';

export const useScene = create((set, get) => ({
  mode: 'couloir',      // 'couloir' | 'oeuvre' | 'transition'
  vue: null,            // cible de la caméra : { pos: [x,y,z], look: [x,y,z] }
  accueil: null,        // point de vue de départ de la salle
  teleport: 0,          // incrémenté pour placer la caméra sans animation
  transition: null,     // { de, vers, sens }
  rappels: {},          // { sectionId, onChoisirOeuvre, onSuivante, onPrecedente, reduireEffets }

  setRappels: (rappels) => set({ rappels }),

  // Arrivée dans une salle : caméra posée au point de départ, sans animation.
  setAccueil: (vue) =>
    set((s) => ({ accueil: vue, vue, teleport: s.teleport + 1, mode: s.mode === 'transition' ? 'transition' : 'couloir' })),

  ouvrirOeuvre: (oeuvre, vue) => {
    if (get().mode !== 'couloir') return;
    document.body.style.cursor = 'default';
    set({ mode: 'oeuvre', vue });
    jouer('approche'); // la caméra glisse jusqu'au tableau
    // La caméra s'approche d'abord du tableau, puis le site ouvre la vue de l'œuvre.
    const { onChoisirOeuvre, reduireEffets } = get().rappels;
    setTimeout(() => onChoisirOeuvre?.(oeuvre), reduireEffets ? 0 : 450);
  },

  fermerOeuvre: () =>
    set((s) => {
      if (s.mode !== 'oeuvre') return {};
      jouer('recul');
      return { mode: 'couloir', vue: s.accueil };
    }),

  // Porte (sens 1) ou marqueur au sol (sens -1). Après la dernière salle : sortie du musée.
  allerSection: (sens) => {
    const { mode, accueil, rappels } = get();
    if (mode !== 'couloir') return;
    const index = SECTIONS.findIndex((s) => s.id === rappels.sectionId);
    const vers = index + sens;
    const rappel = sens > 0 ? rappels.onSuivante : rappels.onPrecedente;
    if (vers < 0) return;
    // Porte verrouillée (salle VIII, pas assez de cartes) : on ne bouge pas, le site affiche le compteur.
    if (sens > 0 && rappels.verrouPorte) {
      rappels.onPorteVerrouillee?.();
      return;
    }
    document.body.style.cursor = 'default';
    if (vers >= SECTIONS.length || rappels.reduireEffets || !accueil) {
      rappel?.();
      return;
    }
    const [x, y, z] = accueil.pos;
    jouer('pas'); // on marche vers la porte (ou on recule vers le marqueur)
    set({
      mode: 'transition',
      transition: { de: SECTIONS[index], vers: SECTIONS[vers], sens },
      vue: { pos: [x, y, sens > 0 ? z - 8 : z + 0.5], look: accueil.look }, // on « marche »
    });
  },

  // Appelé par la transition quand l'écran est couvert : le site change de salle.
  changerSection: () => {
    const { transition, rappels } = get();
    if (!transition) return;
    (transition.sens > 0 ? rappels.onSuivante : rappels.onPrecedente)?.();
  },

  terminerTransition: () => set({ mode: 'couloir', transition: null }),

  // La salle a changé sans passer par la scène (tablette, recommencer…).
  reinitialiser: () => set({ mode: 'couloir', transition: null }),
}));
