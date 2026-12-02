import { MoonStarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';

// Logo du site : à remplacer par celui du projet le jour J.
export default function Logo({ className }) {
  return (
    <Link
      to="/"
      className={cn('flex items-center gap-2 font-semibold text-foreground no-underline hover:no-underline', className)}
    >
      <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
        <MoonStarIcon className="size-4" />
      </span>
      <span>NDI 2026</span>
    </Link>
  );
}
