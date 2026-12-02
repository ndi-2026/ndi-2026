import { BlurFade } from '@/components/magicui/blur-fade';
import { DotPattern } from '@/components/magicui/dot-pattern';
import { GridPattern } from '@/components/magicui/grid-pattern';
import { Marquee } from '@/components/magicui/marquee';
import { cn } from '@/lib/utils';

const avis = ['Trop bien !', 'Le jury a adoré', 'Zéro bug (presque)', 'Café illimité', 'Vive la nuit'];

// Fonds décoratifs, défilement infini, apparition en fondu.
export default function MagicFondsDemo() {
  return (
    <div className="grid gap-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border">
          <DotPattern className="text-border [mask-image:radial-gradient(200px_circle_at_center,white,transparent)]" />
          <span className="relative font-semibold">DotPattern</span>
        </div>
        <div className="relative flex h-40 items-center justify-center overflow-hidden rounded-xl border">
          <GridPattern
            width={24}
            height={24}
            className={cn('stroke-border', '[mask-image:radial-gradient(200px_circle_at_center,white,transparent)]')}
          />
          <span className="relative font-semibold">GridPattern</span>
        </div>
      </div>
      <Marquee pauseOnHover className="rounded-xl border [--duration:20s]">
        {avis.map((a) => (
          <span key={a} className="rounded-full bg-muted px-4 py-1.5 text-sm">
            {a}
          </span>
        ))}
      </Marquee>
      <div className="flex flex-wrap gap-2">
        {['BlurFade', 'fait', 'apparaître', 'en', 'fondu'].map((mot, i) => (
          <BlurFade key={mot} delay={0.15 * i} inView>
            <span className="rounded-md border bg-card px-3 py-1 text-sm">{mot}</span>
          </BlurFade>
        ))}
      </div>
    </div>
  );
}
