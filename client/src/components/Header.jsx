// En-tête collant : logo, navigation, boutons de connexion (ou menu du compte).
// Ajouter un lien : une ligne dans LIENS.
import { useState } from 'react';
import { MenuIcon } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.jsx';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import Logo from './Logo.jsx';
import UserMenu from './UserMenu.jsx';

const LIENS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/musee', label: 'Le musée' },
  { to: '/a-propos', label: 'À propos' },
  { to: '/equipe', label: 'Équipe' },
];

const lien = ({ isActive }) =>
  cn(
    'rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors hover:bg-accent hover:text-foreground hover:no-underline',
    isActive ? 'text-foreground' : 'text-muted-foreground',
  );

function BoutonsCompte({ onClick, className }) {
  const { user, loading } = useAuth();
  if (loading) return <div className={cn('h-9 w-40', className)} />;
  if (user) return <UserMenu />;
  return (
    <div className={cn('flex items-center gap-2', className)}>
      <Button variant="ghost" asChild onClick={onClick}>
        <Link to="/connexion">Connexion</Link>
      </Button>
      <Button asChild onClick={onClick}>
        <Link to="/inscription">Inscription</Link>
      </Button>
    </div>
  );
}

export default function Header() {
  const [ouvert, setOuvert] = useState(false);
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-40 border-b bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Navigation principale" className="hidden items-center gap-1 md:flex">
          {LIENS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={lien}>
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-2">
          <BoutonsCompte className="hidden sm:flex" />
          {user && (
            <div className="sm:hidden">
              <UserMenu />
            </div>
          )}

          <Sheet open={ouvert} onOpenChange={setOuvert}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden" aria-label="Ouvrir le menu">
                <MenuIcon />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72">
              <SheetHeader>
                <SheetTitle>
                  <Logo />
                </SheetTitle>
              </SheetHeader>
              <nav aria-label="Navigation mobile" className="grid gap-1 px-4">
                {LIENS.map((l) => (
                  <NavLink key={l.to} to={l.to} end={l.end} className={lien} onClick={() => setOuvert(false)}>
                    {l.label}
                  </NavLink>
                ))}
              </nav>
              {!user && (
                <div className="mt-4 grid gap-2 px-4">
                  <Button variant="outline" asChild onClick={() => setOuvert(false)}>
                    <Link to="/connexion">Connexion</Link>
                  </Button>
                  <Button asChild onClick={() => setOuvert(false)}>
                    <Link to="/inscription">Inscription</Link>
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
