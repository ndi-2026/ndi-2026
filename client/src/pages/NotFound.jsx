import { Link } from 'react-router-dom';

// 404 : une salle qui n'existe pas (encore).
export default function NotFound() {
  return (
    <section className="mx-auto flex w-full max-w-6xl flex-1 flex-col justify-center gap-6 px-4 py-24 sm:px-6">
      <p className="etiquette m-0 text-muted-foreground">Erreur 404 · Salle introuvable</p>
      <h1 className="titre-serif m-0 max-w-3xl text-[clamp(2.5rem,6vw,5rem)] leading-[0.95]">
        Cette salle n'a pas encore été construite.
      </h1>
      <p className="m-0 max-w-md text-muted-foreground">
        Ou elle a été retirée de l'exposition. Le conservateur ne dit pas lequel.
      </p>
      <Link
        to="/"
        className="w-fit bg-foreground px-6 py-4 font-mono text-xs tracking-[0.18em] text-background uppercase no-underline hover:bg-foreground/85 hover:no-underline"
      >
        ← Retour à l'accueil
      </Link>
    </section>
  );
}
