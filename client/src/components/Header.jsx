// En-tête du site : logo, navigation, bouton de visite. Ajouter un lien : une ligne dans LIENS.
import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { cn } from '@/lib/utils';
import Logo from './Logo.jsx';

const LIENS = [
  { to: '/', label: 'Accueil', end: true },
  { to: '/#parcours', label: 'Le parcours' },
  { to: '/a-propos', label: 'À propos' },
];

const lien = ({ isActive }) =>
  cn(
    'px-3 py-2 font-mono text-[11px] tracking-[0.14em] uppercase no-underline hover:text-foreground hover:no-underline',
    isActive ? 'text-foreground' : 'text-muted-foreground',
  );

export default function Header() {
  const [ouvert, setOuvert] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-6 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Navigation principale" className="ml-auto hidden items-center md:flex">
          {LIENS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={lien}>
              {l.label}
            </NavLink>
          ))}
        </nav>
        <Link
          to="/musee"
          className="ml-auto hidden bg-foreground px-4 py-2.5 font-mono text-[11px] tracking-[0.14em] text-background uppercase no-underline hover:bg-foreground/85 hover:no-underline sm:inline-block md:ml-2"
        >
          Commencer la visite
        </Link>

        <Sheet open={ouvert} onOpenChange={setOuvert}>
          <SheetTrigger
            className="ml-auto px-2 py-2 font-mono text-[11px] tracking-[0.14em] uppercase sm:ml-0 md:hidden"
            aria-label="Ouvrir le menu"
          >
            Menu
          </SheetTrigger>
          <SheetContent side="right" className="w-72 rounded-none">
            <SheetHeader>
              <SheetTitle>
                <Logo />
              </SheetTitle>
            </SheetHeader>
            <nav aria-label="Navigation mobile" className="grid gap-1 px-4">
              {[...LIENS, { to: '/musee', label: 'Commencer la visite' }].map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end} className={lien} onClick={() => setOuvert(false)}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
