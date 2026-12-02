// Indicateur de chargement. <Loading /> ou <Loading texte="Envoi…" />
import { Loader2Icon } from 'lucide-react';

export default function Loading({ texte = 'Chargement…' }) {
  return (
    <p className="flex items-center gap-2 text-muted-foreground" role="status">
      <Loader2Icon className="size-4 animate-spin motion-reduce:animate-none" aria-hidden="true" /> {texte}
    </p>
  );
}
