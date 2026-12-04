// Textes de l'« À propos », partagés par la page /a-propos et le panneau « À propos » de l'écran titre.
// Ils héritent de la police et de la taille de leur conteneur.
import { oeuvres, reglesRoue, sections } from '@/musee/store.js';

export const INTRO_MECANIQUE = 'Tableaux, jetons, roue et cartes sont liés : le jeu sert à déchiffrer le musée.';

// Les quatre étapes du jeu, dans l'ordre où le visiteur les vit. Les nombres viennent de musee.json.
export function Etapes() {
  const minutes = Math.round(reglesRoue.rechargeSecondes / 60);
  const recharge = minutes <= 1 ? 'un de plus chaque minute' : `un de plus toutes les ${minutes} minutes`;
  const etapes = [
    {
      titre: 'Visitez',
      texte: (
        <>
          Le musée est un couloir de {sections.length} salles, de 2006 à 2046. Chaque tableau accroché au mur est une
          invention de son époque. Cliquez dessus : son cartel s'ouvre, mais son texte est brouillé.
        </>
      ),
    },
    {
      titre: 'Jouez',
      texte: (
        <>
          Vous avez {reglesRoue.jetonsMax} jetons, et {recharge}. Un jeton paie un tour de roue, de machine à sous ou une
          main de blackjack, dans la tablette (touche T ou bouton « Tablette »).
        </>
      ),
    },
    {
      titre: 'Gagnez une carte',
      texte: (
        <>
          Chaque tour de roue ou de machine à sous donne une carte ; au blackjack, il faut gagner la main. Chaque carte
          correspond à un tableau du musée, parfois d'une salle que vous n'avez pas encore visitée. Elle est commune,
          rare, épique ou légendaire, et ne tombe jamais deux fois.
        </>
      ),
    },
    {
      titre: 'Lisez',
      texte: (
        <>
          La carte déchiffre le cartel de son tableau : son histoire devient lisible. Il y a {oeuvres.length} cartes à
          réunir. Rassemblez-en assez, et la dernière porte du couloir finira par s'ouvrir.
        </>
      ),
    },
  ];
  return (
    <ol className="m-0 grid list-none gap-5 p-0">
      {etapes.map(({ titre, texte }, i) => (
        <li key={titre} className="grid grid-cols-[2.5em_1fr] gap-x-3">
          <span className="font-mono tabular-nums opacity-60" aria-hidden>
            {String(i + 1).padStart(2, '0')}
          </span>
          <div className="grid gap-1">
            <h3 className="m-0 text-[1em] font-semibold">{titre}</h3>
            <p className="m-0">{texte}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function TexteProjet() {
  return (
    <>
      <p className="m-0">
        Le sujet de la Nuit de l'Info 2026 demandait « votre musée des réussites de l'Humanité », de 2006 à 2046. Nous
        avons construit un couloir. Au début, les inventions parlent de climat, de partage, de science faite ensemble. Au
        fond, presque seulement d'intelligence artificielle.
      </p>
      <p className="m-0">
        Le décor suit : graphismes de console rétro dans la première salle, image de plus en plus nette ensuite, et un
        monde de plus en plus inquiétant à mesure que la technique devient parfaite.
      </p>
    </>
  );
}

export function TexteRoue() {
  return (
    <p className="m-0">
      La roue est volontairement addictive : jetons qui se rechargent, raretés, cartes qui tombent une à une, animation
      de révélation. Ce sont les ressorts qui retiennent notre attention en ligne. Le musée vous les montre en les
      utilisant sur vous, et l'histoire se cache précisément derrière.
    </p>
  );
}

export function ListeAccessibilite() {
  return (
    <ul className="m-0 grid gap-2 pl-5">
      <li>
        Tout se joue au clavier : Tab ou flèches pour choisir, Entrée pour ouvrir, Échap pour revenir, T pour la
        tablette.
      </li>
      <li>Les œuvres et leurs descriptions sont du texte : lecteur d'écran et zoom du navigateur fonctionnent.</li>
      <li>Option « Réduire les effets » : coupe les trames rétro, les mouvements de caméra et les animations.</li>
      <li>
        Son : musique propre à chaque salle et petits effets, jamais avant le premier clic. Touche M pour le couper
        partout ; volumes de la musique et des effets dans les options.
      </li>
    </ul>
  );
}
