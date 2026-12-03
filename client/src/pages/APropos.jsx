// À propos : le projet, la critique assumée de la roue, l'accessibilité et les crédits (images, musiques).
import { Link } from 'react-router-dom';
import PageHeader from '@/components/PageHeader.jsx';
import { oeuvres } from '@/musee/store.js';

export default function APropos() {
  const credits = oeuvres.filter((o) => o.credit && o.credit !== 'Invention fictive');
  return (
    <div className="mx-auto grid w-full max-w-3xl gap-10 px-4 py-12 sm:px-6">
      <PageHeader titre="À propos" description="Le musée des réussites de l'Humanité, Nuit de l'Info 2026." />

      <section className="grid gap-3">
        <h2 className="m-0 text-xl font-semibold">Le projet</h2>
        <p className="m-0 text-muted-foreground">
          Un couloir de 2006 à 2046. Au début, les inventions parlent de climat et de partage ; à la fin, presque
          seulement d'intelligence artificielle. Le décor suit : graphismes de console rétro au départ, image parfaite
          et monde inquiétant à l'arrivée.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className="m-0 text-xl font-semibold">Pourquoi une machine à sous ?</h2>
        <p className="m-0 text-muted-foreground">
          La roue est volontairement addictive : jetons qui se rechargent, raretés, doublons à revendre pour rejouer,
          animation de révélation. Ce sont les mêmes mécaniques que celles qui retiennent notre attention en ligne. Le
          musée vous les montre en les utilisant.
        </p>
      </section>

      <section className="grid gap-3">
        <h2 className="m-0 text-xl font-semibold">Accessibilité</h2>
        <ul className="m-0 grid gap-1 pl-5 text-muted-foreground">
          <li>
            Tout se joue au clavier : Tab ou flèches pour choisir, Entrée pour ouvrir, Échap pour revenir, T pour la
            tablette.
          </li>
          <li>Les œuvres s'affichent en texte (lecteur d'écran, zoom du navigateur).</li>
          <li>Option « réduire les effets » : coupe les filtres rétro et les animations.</li>
          <li>Son coupé par défaut.</li>
        </ul>
      </section>

      <section className="grid gap-3">
        <h2 className="m-0 text-xl font-semibold">Crédits</h2>
        {credits.length ? (
          <ul className="m-0 grid gap-1 pl-5 text-sm text-muted-foreground">
            {credits.map((o) => (
              <li key={o.id}>
                {o.titre} : {o.credit}
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-sm text-muted-foreground">Crédits des images et des musiques à venir.</p>
        )}
        <p className="m-0 text-sm text-muted-foreground">
          Les œuvres datées de 2026 à 2046 sont des inventions fictives. Fait par{' '}
          <Link to="/equipe">l'équipe USMB</Link>.
        </p>
      </section>
    </div>
  );
}
