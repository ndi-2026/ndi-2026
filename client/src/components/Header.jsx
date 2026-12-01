import { NavLink } from 'react-router-dom';
import HealthBadge from './HealthBadge.jsx';

export default function Header() {
  return (
    <header className="header">
      <div className="container header-inner">
        <strong>NDI 2026 · USMB</strong>
        <nav>
          <NavLink to="/" end>Accueil</NavLink>
          <NavLink to="/equipe">Équipe</NavLink>
          <NavLink to="/composants">Composants</NavLink>
          <NavLink to="/connexion">Connexion</NavLink>
        </nav>
        <HealthBadge />
      </div>
    </header>
  );
}
