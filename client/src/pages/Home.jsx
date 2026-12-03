// Landing page du musée (sujet NDI 2026 : « votre musée des réussites de l'Humanité », 2006 → 2046).
// Effets : Magic UI (components/magicui) ; le reste : shadcn/ui + Tailwind.
import { ArrowRightIcon, DicesIcon, DoorOpenIcon, EyeIcon, LockOpenIcon } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatedShinyText } from '@/components/magicui/animated-shiny-text';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { GridPattern } from '@/components/magicui/grid-pattern';
import { MagicCard } from '@/components/magicui/magic-card';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { WordRotate } from '@/components/magicui/word-rotate';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { LIBELLES_RARETE, RARETES } from '@/musee/regles.js';
import { COULEURS_RARETE } from '@/musee/composants/rarete.js';
import Roue from '@/musee/composants/Roue.jsx';
import { mascotte, oeuvres, reglesRoue, sections } from '@/musee/store.js';

const ETAPES = [
  {
    icone: DoorOpenIcon,
    titre: 'Avancez dans le couloir',
    texte: 'Huit sections, de 2006 à 2046. Une porte au fond de chacune.',
  },
  {
    icone: EyeIcon,
    titre: 'Regardez les œuvres',
    texte: 'Chaque tableau est une réussite de l’Humanité. Cliquez pour le voir de près.',
  },
  {
    icone: DicesIcon,
    titre: 'Faites tourner la roue',
    texte: 'Un jeton, une carte. Plus elle est rare, plus elle en dit.',
  },
  {
    icone: LockOpenIcon,
    titre: 'Lisez ce qui était caché',
    texte: 'Chaque carte déverrouille la description d’une œuvre. Et un bout de l’histoire.',
  },
];

// Ton de chaque époque sur la frise : du vert (environnement) au rouge (IA).
const TON = ['#4d9a5b', '#4f9d8f', '#4a90a4', '#5b7fb0', '#6a6fb8', '#7c5bb8', '#9a3d6b', '#b3261e'];

export default function Home() {
  const navigate = useNavigate();

  return (
    <>
      {/* --- Hero --- */}
      <section className="relative overflow-hidden bg-zinc-950 text-zinc-100">
        <GridPattern
          width={40}
          height={40}
          className={cn(
            'stroke-zinc-800 fill-zinc-900/40',
            '[mask-image:radial-gradient(700px_circle_at_top,white,transparent)]',
          )}
        />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 pt-24 pb-24 text-center sm:px-6 sm:pt-32">
          <BlurFade delay={0.05}>
            <span className="inline-flex items-center rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5 text-sm">
              <AnimatedShinyText className="text-zinc-400">Nuit de l'Info 2026 · Équipe USMB</AnimatedShinyText>
            </span>
          </BlurFade>

          <BlurFade delay={0.15}>
            <h1 className="m-0 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              Le musée des réussites de l'Humanité
            </h1>
          </BlurFade>

          <BlurFade delay={0.2} className="h-16">
            <WordRotate
              words={sections.map((s) => s.periode.replace('-', ' → '))}
              duration={1800}
              className="m-0 font-mono text-3xl font-semibold tracking-widest text-zinc-400 sm:text-4xl"
            />
          </BlurFade>

          <BlurFade delay={0.3}>
            <p className="mx-auto max-w-2xl text-lg text-balance text-zinc-400">
              Quarante ans d'inventions, un seul couloir. Votre guide, {mascotte.nom}, est une intelligence venue de
              2046. Elle a construit ce musée pour vous. Elle tient beaucoup à ce que vous restiez.
            </p>
          </BlurFade>

          <BlurFade delay={0.4} className="flex flex-wrap justify-center gap-3">
            <ShimmerButton
              background="var(--primary)"
              className="h-12 px-7 font-medium text-primary-foreground"
              onClick={() => navigate('/musee')}
            >
              Entrer dans le musée
              <ArrowRightIcon className="ml-2 size-4" />
            </ShimmerButton>
            <Button
              variant="outline"
              size="lg"
              className="h-12 rounded-full border-zinc-700 bg-transparent px-6 text-zinc-100 hover:bg-zinc-800 hover:text-white"
              asChild
            >
              <a href="#roue">Essayer la roue</a>
            </Button>
          </BlurFade>
        </div>
      </section>

      {/* --- Frise des époques --- */}
      <section className="border-b bg-card/50" aria-labelledby="titre-frise">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 id="titre-frise" className="m-0 mb-2 text-center text-2xl font-bold tracking-tight">
            Un couloir, huit époques
          </h2>
          <p className="mx-auto mb-10 max-w-xl text-center text-muted-foreground">
            Plus on avance, plus l'image est belle. Et moins on parle de la planète.
          </p>
          <ol className="m-0 grid grid-cols-2 gap-3 p-0 sm:grid-cols-4 lg:grid-cols-8">
            {sections.map((s, i) => (
              <BlurFade key={s.id} delay={0.04 * i} inView>
                <li className="grid list-none gap-1 rounded-lg border bg-card p-3 text-center">
                  <span className="h-1.5 rounded-full" style={{ background: TON[i] }} aria-hidden />
                  <span className="font-mono text-sm font-semibold">{s.periode}</span>
                  <span className="text-xs text-muted-foreground">
                    {oeuvres.filter((o) => o.sectionId === s.id).length} œuvres
                  </span>
                </li>
              </BlurFade>
            ))}
          </ol>
        </div>
      </section>

      {/* --- Comment ça marche --- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6" aria-labelledby="titre-etapes">
        <div className="mx-auto mb-12 grid max-w-2xl gap-3 text-center">
          <Badge variant="secondary" className="mx-auto">
            La visite
          </Badge>
          <h2 id="titre-etapes" className="m-0 text-3xl font-bold tracking-tight sm:text-4xl">
            Comment ça marche
          </h2>
        </div>
        <ol className="m-0 grid gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {ETAPES.map((e, i) => (
            <BlurFade key={e.titre} delay={0.05 * i} inView>
              <li className="h-full list-none">
                <MagicCard
                  className="h-full rounded-xl"
                  gradientColor="color-mix(in oklab, var(--primary) 12%, transparent)"
                  gradientFrom="var(--chart-1)"
                  gradientTo="var(--chart-5)"
                >
                  <div className="grid gap-3 p-6">
                    <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                      <e.icone className="size-5" aria-hidden />
                    </span>
                    <h3 className="m-0 text-lg font-semibold">
                      <span className="text-muted-foreground">{i + 1}. </span>
                      {e.titre}
                    </h3>
                    <p className="text-sm text-muted-foreground">{e.texte}</p>
                  </div>
                </MagicCard>
              </li>
            </BlurFade>
          ))}
        </ol>
      </section>

      {/* --- La roue --- */}
      <section id="roue" className="scroll-mt-20 border-y bg-card/50" aria-label="Essayer la roue">
        <div className="mx-auto grid max-w-6xl items-center gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2">
          <div className="grid gap-4">
            <Badge variant="secondary" className="w-fit">
              La machine
            </Badge>
            <h2 className="m-0 text-3xl font-bold tracking-tight sm:text-4xl">Une roue, quatre raretés</h2>
            <p className="m-0 text-muted-foreground">
              Vous commencez avec {reglesRoue.jetonsDepart} jetons, et vous en regagnez un toutes les{' '}
              {reglesRoue.rechargeSecondes === 60
                ? 'minutes'
                : reglesRoue.rechargeSecondes % 60 === 0
                  ? `${reglesRoue.rechargeSecondes / 60} minutes`
                  : `${reglesRoue.rechargeSecondes} secondes`}
              . Une carte en double ? Revendez-la contre des jetons. Les cartes légendaires racontent ce que le musée
              préfère taire.
            </p>
            <ul className="m-0 grid grid-cols-2 gap-3 p-0">
              {RARETES.map((r) => (
                <li key={r} className={cn('list-none rounded-lg border-2 p-3', COULEURS_RARETE[r].classe)}>
                  <p className="m-0 font-semibold">{LIBELLES_RARETE[r]}</p>
                  <p className="m-0 text-2xl font-bold tabular-nums">{reglesRoue.probabilites[r]} %</p>
                </li>
              ))}
            </ul>
            <p className="m-0 text-sm text-muted-foreground">
              Oui, c'est une machine à sous. C'est voulu : demandez-vous combien de fois vous allez cliquer.
            </p>
          </div>
          <div className="relative overflow-hidden rounded-2xl border bg-background p-6 shadow-sm">
            <Roue />
            <BorderBeam size={120} duration={8} colorFrom="var(--chart-1)" colorTo="var(--chart-5)" />
          </div>
        </div>
      </section>

      {/* --- Appel à l'action --- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border bg-zinc-950 px-6 py-16 text-center text-zinc-100 shadow-sm">
          <h2 className="m-0 text-3xl font-bold tracking-tight">Le couloir vous attend</h2>
          <p className="mx-auto mt-3 max-w-xl text-zinc-400">
            Sur ordinateur, au clavier ou à la souris. Option « réduire les effets » disponible dans le musée.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link to="/musee">Entrer dans le musée</Link>
            </Button>
            <Button size="lg" variant="ghost" className="text-zinc-300 hover:bg-zinc-800 hover:text-white" asChild>
              <Link to="/a-propos">À propos</Link>
            </Button>
          </div>
        </div>
      </section>
    </>
  );
}
