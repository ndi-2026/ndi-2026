// Branche le son sur toute l'application (posé une fois dans App.jsx) : moteur, musique, clics des boutons,
// raccourci M (couper / remettre le son) et sons des événements du jeu.
import { useEffect } from 'react';
import { actions, getEtat, onChangement, onEvenement } from '../store.js';
import { installerClics, jouer } from './effets.js';
import { installerMoteur } from './moteur.js';
import { installerMusique } from './musique.js';

export default function Son() {
  useEffect(() => {
    const arrets = [installerMoteur(), installerMusique(), installerClics()];

    const touche = (e) => {
      if ((e.key !== 'm' && e.key !== 'M') || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      if (e.target.closest?.('input, textarea, select, [contenteditable]')) return;
      actions.basculerSon();
      if (getEtat().sonActif) jouer('activer');
    };
    window.addEventListener('keydown', touche);
    arrets.push(() => window.removeEventListener('keydown', touche));

    arrets.push(onEvenement('section-changee', () => jouer('porte')));
    arrets.push(onEvenement('carte-gagnee', ({ rarete }) => jouer(`carte-${rarete}`)));

    // Jeton dépensé, nouveau message d'Unit-46 : comparaison avec l'état d'avant.
    let avant = getEtat();
    arrets.push(
      onChangement(() => {
        const e = getEtat();
        if (e.jetonsDepenses > avant.jetonsDepenses) jouer('jeton');
        const dernier = e.chat.at(-1);
        if (dernier !== avant.chat.at(-1) && dernier?.de === 'unit46') jouer('message');
        avant = e;
      }),
    );
    return () => arrets.forEach((f) => f());
  }, []);
  return null;
}
