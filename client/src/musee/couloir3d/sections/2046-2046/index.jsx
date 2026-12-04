// 2046 : « la salle de Cronos ». Salle IX, après la porte de l'Œil : une salle noire, un pupitre, une carte.
// Étapes faites : ambiance, structure, eclairage, decor, cadres, cartes, transition. Pas de PostEffets (rien à post-traiter).
import { Murs, Sol, Plafond } from './structure.jsx';
import { Eclairage } from './eclairage.jsx';
import { Pupitre, Poussiere, Porte, MarqueurRetour } from './decor.jsx';
import { Cadre } from './cadre.jsx';
import { Transition } from './transition.jsx';

const style = {
  resolution: 1,              // pas de filtre rétro, comme la salle VIII
  longueur: 10,               // plus courte que les autres salles
  couleurFond: '#000000',     // noir : sert aussi au brouillard, la salle n'a pas de limites visibles
  couleurMurs: '#000000',     // les murs se perdent dans le noir
  couleurSol: '#0a0a0c',      // pierre noire mate
  couleurPlafond: '#000000',
  couleurCadre: '#1a1a1e',    // métal noir satiné (pupitre)
  // Clés propres à la scène.
  couleurPupitre: '#1a1a1e',
  couleurProjecteur: '#ffffff', // blanc neutre
};

// Brouillard noir dense : on ne voit que le sol près du pupitre, jamais les murs ni le plafond.
function Decor(props) {
  return (
    <>
      <fog attach="fog" args={[style.couleurFond, 2, 9]} />
      <Pupitre {...props} />
      <Poussiere {...props} />
    </>
  );
}

export default { style, Murs, Sol, Plafond, Eclairage, Decor, Cadre, Porte, MarqueurRetour, Transition };
