// À propos : le projet, comment ça marche (tableaux, jetons, roue, cartes), la critique assumée de la roue,
// l'accessibilité et les crédits.
import { Link } from 'react-router-dom';
import { oeuvres } from '@/musee/store.js';
import { Etapes, INTRO_MECANIQUE, ListeAccessibilite, TexteProjet, TexteRoue } from '@/components/AProposContenu.jsx';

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
        <TexteProjet />
      </Bloc>

      <Bloc titre="Comment ça marche">
        <p className="m-0">{INTRO_MECANIQUE}</p>
        <Etapes />
      </Bloc>

      <Bloc titre="Pourquoi une roue">
        <TexteRoue />
      </Bloc>

      <Bloc titre="Accessibilité">
        <ListeAccessibilite />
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
