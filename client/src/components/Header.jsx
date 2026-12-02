import { NavLink } from 'react-router-dom';
import HealthBadge from './HealthBadge.jsx';

const lien = ({ isActive }) =>
  `no-underline hover:text-foreground hover:no-underline ${isActive ? 'font-semibold text-primary' : 'text-muted-foreground'}`;

export default function Header() {
  return (
    <header className="border-b bg-card">
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-4 px-4 py-3">
        <strong>NDI 2026 · USMB</strong>
        <nav className="flex flex-1 gap-3">
          <NavLink to="/" end className={lien}>
            Accueil
          </NavLink>
          <NavLink to="/equipe" className={lien}>
            Équipe
          </NavLink>
          <NavLink to="/images" className={lien}>
            Images
          </NavLink>
          <NavLink to="/composants" className={lien}>
            Composants
          </NavLink>
          <NavLink to="/connexion" className={lien}>
            Connexion
          </NavLink>
        </nav>
        <HealthBadge />
      </div>
    </header>
  );
}
