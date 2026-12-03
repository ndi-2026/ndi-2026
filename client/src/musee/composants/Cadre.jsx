// Image d'une œuvre. Sans image (musee.json : image null), une « affiche » typographique
// aux couleurs de la salle : grande année, titre, texture qui suit l'époque (trame rétro au début).
import { cn } from '@/lib/utils';
import { sections } from '../store.js';

export default function Cadre({ oeuvre, miniature = false, className }) {
  const section = sections.find((s) => s.id === oeuvre.sectionId);
  const [c1, c2, c3] = section?.style.palette ?? ['#888', '#ccc', '#333'];
  const retro = section?.style.filtreRetro ?? 0;

  if (oeuvre.image) {
    return (
      <img
        src={oeuvre.image}
        alt={oeuvre.titre}
        className={cn('h-full w-full object-cover', className)}
        style={retro > 0.5 ? { imageRendering: 'pixelated' } : undefined}
        loading="lazy"
      />
    );
  }
  return (
    <div
      role="img"
      aria-label={`${oeuvre.titre} (image à venir)`}
      className={cn(
        'relative flex h-full w-full flex-col justify-between overflow-hidden p-[6%] [container-type:inline-size]',
        className,
      )}
      style={{ background: c3, color: c2 }}
    >
      {/* trame : grosse et visible en 2006, invisible en 2046 */}
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage: `radial-gradient(${c1} 1px, transparent 1.2px)`,
          backgroundSize: `${4 + retro * 4}px ${4 + retro * 4}px`,
          opacity: 0.15 + retro * 0.35,
        }}
      />
      <span
        aria-hidden
        className="absolute -right-[4%] -bottom-[14%] h-[70%] w-[55%] rounded-full"
        style={{ background: c1, opacity: 0.55 }}
      />
      {!miniature && (
        <>
          <span className="relative font-mono text-[clamp(0.5rem,1.2cqw,0.7rem)] tracking-widest uppercase opacity-70">
            {section?.periode}
          </span>
          <span className="relative">
            <span className="block font-serif text-[clamp(1.4rem,9cqw,4.5rem)] leading-none">{oeuvre.annee}</span>
            <span className="mt-1 block max-w-[80%] text-[clamp(0.6rem,3.2cqw,1rem)] leading-tight font-medium text-balance">
              {oeuvre.titre}
            </span>
          </span>
        </>
      )}
    </div>
  );
}
