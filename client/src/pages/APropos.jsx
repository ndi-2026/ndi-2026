// À propos : le projet, la critique assumée de la roue, l'accessibilité et les crédits.
import { Link } from 'react-router-dom';
import { oeuvres } from '@/musee/store.js';

function Bloc({ titre, children }) {
  return (
    <section className="grid gap-4 border-t border-foreground pt-6 md:grid-cols-[14rem_1fr]">
      <h2 className="etiquette m-0 pt-1.5 text-muted-foreground">{titre}</h2>
      <div className="grid max-w-2xl gap-4 text-[1.05rem] leading-relaxed">{children}</div>
    </section>
  );
}

export default function APropos() {
  const credits = oeuvres.filter((o) => o.credit && o.credit !== 'Invention fictive');
  return (
    <div className="mx-auto grid w-full max-w-6xl gap-14 px-4 py-16 sm:px-6 sm:py-24">
      <header className="grid gap-6">
        <p className="etiquette m-0 text-muted-foreground">À propos</p>
        <h1 className="titre-serif m-0 max-w-4xl text-[clamp(2.5rem,6vw,5rem)] leading-[0.95]">
          Un musée qui célèbre l'Humanité, conçu par autre chose qu'elle.
        </h1>
      </header>

      <Bloc titre="Le projet">
        <p className="m-0">
          Le sujet de la Nuit de l'Info 2026 demandait « votre musée des réussites de l'Humanité », de 2006 à 2046. Nous
          avons construit un couloir. Au début, les inventions parlent de climat, de partage, de science faite ensemble.
          Au fond, presque seulement d'intelligence artificielle.
        </p>
        <p className="m-0">
          Le décor suit : graphismes de console rétro dans la première salle, image de plus en plus nette ensuite, et un
          monde de plus en plus inquiétant à mesure que la technique devient parfaite.
        </p>
      </Bloc>

      <Bloc titre="Pourquoi une roue">
        <p className="m-0">
          La roue est volontairement addictive : jetons qui se rechargent, raretés, cartes qui tombent une à une,
          animation de révélation. Ce sont les ressorts qui retiennent notre attention en ligne. Le musée vous les
          montre en les utilisant sur vous, et l'histoire se cache précisément derrière.
        </p>
      </Bloc>

      <Bloc titre="Accessibilité">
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
      </Bloc>

      <Bloc titre="Crédits">
        {credits.length ? (
          <ul className="m-0 grid gap-1 pl-5 text-sm">
            {credits.map((o) => (
              <li key={o.id}>
                {o.titre} : {o.credit}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0">Les crédits des images et des musiques seront listés ici.</p>
        )}
        <p className="m-0 text-muted-foreground">
          Les œuvres datées de 2026 à 2046 sont des inventions fictives. Fait en une nuit par{' '}
          <Link to="/equipe">l'équipe de l'USMB</Link>.
        </p>
      </Bloc>

      <div>
        <Link
          to="/musee"
          className="inline-block bg-foreground px-6 py-4 font-mono text-xs tracking-[0.18em] text-background uppercase no-underline hover:bg-foreground/85 hover:no-underline"
        >
          Commencer la visite →
        </Link>
      </div>
    </div>
  );
}
