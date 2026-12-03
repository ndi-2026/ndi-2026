// Image d'une œuvre. Sans image (data : image null), un cadre de remplacement coloré par la palette de la section.
import { cn } from '@/lib/utils';
import { sections } from '../store.js';

export default function Cadre({ oeuvre, miniature = false, className }) {
  const section = sections.find((s) => s.id === oeuvre.sectionId);
  const [c1, c2, c3] = section?.style.palette ?? ['#888', '#ccc', '#333'];

  if (oeuvre.image) {
    return (
      <img
        src={oeuvre.image}
        alt={oeuvre.titre}
        className={cn('h-full w-full rounded-md object-cover', className)}
        loading="lazy"
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${oeuvre.titre} (image à venir)`}
      className={cn('flex h-full w-full items-center justify-center rounded-md p-3 text-center', className)}
      style={{ background: `linear-gradient(135deg, ${c1}, ${c3})`, color: c2 }}
    >
      <span className={cn('text-sm font-semibold text-balance drop-shadow', miniature && 'sr-only')}>
        {oeuvre.titre}
        <br />
        <span className="font-mono text-xs opacity-80">{oeuvre.annee}</span>
      </span>
    </div>
  );
}
