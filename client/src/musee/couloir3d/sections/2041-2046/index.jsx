// 2041–2046 : « le palais de Fable Omega ». Les machines gouvernent ; l'humanité n'est plus qu'une trace.
// Étapes faites : ambiance, structure, eclairage, decor, cadres, cartes, transition, porte. Le reste vient encore du moteur (src/moteur/defauts.jsx).
import { Eclairage } from './eclairage.jsx';
import { Cadre } from './cadre.jsx';
import { Murs, Sol } from './structure.jsx';
import { DecorPalais } from './decor.jsx';
import { DecorMachines } from './machines.jsx';
import { Transition } from './transition.jsx';
import { Porte } from './porte.jsx';

const style = {
  resolution: 1,              // la 3D la plus « belle » du couloir, pas de filtre rétro
  couleurFond: '#300606',     // rouge sang sombre : sert aussi au brouillard, toute la salle baigne dedans
  couleurMurs: '#5a1210',     // pierre sombre teintée de rouge
  couleurSol: '#240706',      // pierre noire polie, reflets rouges
  couleurPlafond: '#300606',  // se confond avec le brouillard : la voûte se perd dans le rouge
  couleurCadre: '#8a8a8a',    // acier (lore)
  // Clés propres à la scène.
  couleurAcierOmbre: '#4a4a52', // acier dans l'ombre (piliers)
  couleurRegime: '#b3261e',     // rouge du régime (lore) : bannières, emblème
  couleurRougeVif: '#ff3b2f',   // émissifs : yeux, néons, voyants
  couleurHalo: '#7a1410',       // halos rouges dessinés
  couleurTexte: '#e8e2e0',      // inscriptions, blanc cassé
  couleurLumiereCadre: '#dfe8ff', // lumière froide de musée sur les cadres
};

// Brouillard rouge sombre, léger : la galerie se voit presque entière et se fond dans le rouge.
function Decor(props) {
  const { dims, style: s } = props;
  return (
    <>
      <fog attach="fog" args={[s.couleurFond, 8, dims.longueur + 8]} />
      <DecorPalais {...props} />
      <DecorMachines {...props} />
    </>
  );
}

export default { style, Murs, Sol, Eclairage, Decor, Cadre, Porte, Transition };
