// Logo du site : monogramme + nom du musée.
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

export function Monogramme({ className }) {
  return (
    <svg viewBox="0 0 32 32" className={cn('size-8', className)} aria-hidden>
      <rect x="1" y="1" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="2" />
      <path d="M7 24 V9 L16 18 L25 9 V24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="miter" />
      <rect x="22" y="22" width="5" height="5" fill="var(--signal)" />
    </svg>
  );
}

export default function Logo({ className }) {
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-3 text-foreground no-underline hover:no-underline', className)}
      aria-label="Musée des réussites de l'Humanité, accueil"
    >
      <Monogramme />
      <span className="grid leading-none">
        <span className="font-serif text-[17px] tracking-[-0.01em]">Musée des réussites</span>
        <span className="mt-1 font-mono text-[10px] tracking-[0.18em] text-muted-foreground uppercase">
          de l'Humanité · 2006–2046
        </span>
      </span>
    </Link>
  );
}
