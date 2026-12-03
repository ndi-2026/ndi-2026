// Pied de page : liens secondaires (outils des développeurs en bas, pas dans le menu).
import { Link } from 'react-router-dom';
import { Separator } from '@/components/ui/separator';
import HealthBadge from './HealthBadge.jsx';
import Logo from './Logo.jsx';

const COLONNES = [
  {
    titre: 'Site',
    liens: [
      { to: '/', label: 'Accueil' },
      { to: '/musee', label: 'Le musée' },
      { to: '/musee?jury=1', label: 'Mode jury' },
      { to: '/a-propos', label: 'À propos' },
      { to: '/equipe', label: 'Équipe' },
    ],
  },
  {
    titre: 'Compte',
    liens: [
      { to: '/connexion', label: 'Connexion' },
      { to: '/inscription', label: 'Inscription' },
      { to: '/compte', label: 'Mon compte' },
    ],
  },
  {
    titre: 'Développeurs',
    liens: [
      { to: '/images', label: 'Images' },
      { to: '/chat', label: 'Chat' },
      { to: '/composants', label: 'Composants' },
      { to: '/exemple', label: 'Exemple API' },
      { href: 'https://ui.shadcn.com/docs/components', label: 'shadcn/ui' },
      { href: 'https://magicui.design/docs/components', label: 'Magic UI' },
    ],
  },
];

const style = 'text-sm text-muted-foreground no-underline hover:text-foreground hover:no-underline';

export default function Footer() {
  return (
    <footer className="mt-auto border-t bg-card/50">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-[2fr_1fr_1fr_1fr]">
        <div className="grid content-start gap-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Le musée des réussites de l'Humanité, 2006 → 2046. Projet de l'équipe USMB pour la Nuit de l'Info 2026.
          </p>
        </div>
        {COLONNES.map((c) => (
          <div key={c.titre} className="grid content-start gap-3">
            <h2 className="m-0 text-sm font-semibold">{c.titre}</h2>
            <ul className="grid gap-2">
              {c.liens.map((l) => (
                <li key={l.label}>
                  {l.to ? (
                    <Link to={l.to} className={style}>
                      {l.label}
                    </Link>
                  ) : (
                    <a href={l.href} className={style} target="_blank" rel="noreferrer">
                      {l.label}
                    </a>
                  )}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <Separator />
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-6 text-sm text-muted-foreground sm:px-6">
        <p>© 2026 Équipe NDI USMB · Licence MIT</p>
        <HealthBadge />
      </div>
    </footer>
  );
}
