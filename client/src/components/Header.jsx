// En-tête collant : logo et navigation. Ajouter un lien : une ligne dans LIENS.
// (Comptes, images et chat retirés du site pour l'instant : le code serveur reste en place.)
import { useState } from 'react';
import { MenuIcon } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import Logo from './Logo.jsx';

const LIENS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/musee', label: 'Le musée' },
  { to: '/a-propos', label: 'À propos' },
];

const lien = ({ isActive }) =>
  cn(
    'rounded-md px-3 py-2 text-sm font-medium no-underline transition-colors hover:bg-accent hover:text-foreground hover:no-underline',
    isActive ? 'text-foreground' : 'text-muted-foreground',
  );

export default function Header() {
  const [ouvert, setOuvert] = useState(false);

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
          <Button asChild className="hidden sm:inline-flex">
            <Link to="/musee">Entrer dans le musée</Link>
          </Button>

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
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
