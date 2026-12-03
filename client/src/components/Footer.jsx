// Pied de page façon panneau d'informations du musée.
import { Link } from 'react-router-dom';
import HealthBadge from './HealthBadge.jsx';
import { Monogramme } from './Logo.jsx';

const INFOS = [
  ['Horaires', 'Ouvert jour et nuit. Le musée ne ferme jamais.'],
  ['Tarif', 'Gratuit. Le musée se rémunère autrement.'],
  ['Accès', 'Un ordinateur, une souris ou un clavier.'],
];

const LIENS = [
  { to: '/musee', label: 'Commencer la visite' },
  { to: '/musee?jury=1', label: 'Mode jury' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/equipe', label: 'Équipe' },
];

const OUTILS = [
  { to: '/composants', label: 'Composants' },
  { to: '/exemple', label: 'Exemple API' },
];

const style = 'text-sm text-foreground no-underline hover:underline';

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-foreground">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div className="grid content-start gap-4">
          <Monogramme />
          <dl className="m-0 grid gap-3">
            {INFOS.map(([t, d]) => (
              <div key={t} className="grid grid-cols-[6rem_1fr] gap-3 text-sm">
                <dt className="etiquette pt-0.5 text-muted-foreground">{t}</dt>
                <dd className="m-0">{d}</dd>
              </div>
            ))}
          </dl>
        </div>
        <nav aria-label="Liens du musée" className="grid content-start gap-3">
          <h2 className="etiquette m-0 text-muted-foreground">Le musée</h2>
          <ul className="m-0 grid gap-2 p-0">
            {LIENS.map((l) => (
              <li key={l.to} className="list-none">
                <Link to={l.to} className={style}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Outils de l'équipe" className="grid content-start gap-3">
          <h2 className="etiquette m-0 text-muted-foreground">Coulisses</h2>
          <ul className="m-0 grid gap-2 p-0">
            {OUTILS.map((l) => (
              <li key={l.to} className="list-none">
                <Link to={l.to} className={style}>
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 border-t border-border px-4 py-5 font-mono text-[11px] tracking-wider text-muted-foreground uppercase sm:px-6">
        <p className="m-0">Nuit de l'Info 2026 · Équipe USMB · Licence MIT</p>
        <HealthBadge />
      </div>
    </footer>
  );
}
