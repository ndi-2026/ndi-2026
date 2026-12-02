// Page d'accueil (vitrine). Textes à remplacer par ceux du projet le jour J.
// Effets : Magic UI (components/magicui) ; le reste : shadcn/ui + Tailwind.
import {
  ArrowRightIcon,
  DatabaseIcon,
  ImageIcon,
  PaletteIcon,
  RocketIcon,
  ShieldCheckIcon,
  SmartphoneIcon,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth.jsx';
import { AnimatedGradientText } from '@/components/magicui/animated-gradient-text';
import { AnimatedShinyText } from '@/components/magicui/animated-shiny-text';
import { BlurFade } from '@/components/magicui/blur-fade';
import { BorderBeam } from '@/components/magicui/border-beam';
import { GridPattern } from '@/components/magicui/grid-pattern';
import { MagicCard } from '@/components/magicui/magic-card';
import { Marquee } from '@/components/magicui/marquee';
import { NumberTicker } from '@/components/magicui/number-ticker';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const CHIFFRES = [
  { valeur: 9, texte: 'équipiers' },
  { valeur: 3, texte: 'niveaux, de la L1 au M2' },
  { valeur: 1, texte: 'nuit pour tout construire' },
  { valeur: 2, texte: 'sites en ligne : dev et jury' },
];

const FONCTIONS = [
  {
    icone: ShieldCheckIcon,
    titre: 'Comptes et rôles',
    texte: 'Inscription, connexion par nom ou email, espace admin.',
  },
  { icone: ImageIcon, titre: 'Images', texte: 'Envoi, aperçu et galerie, stockées sur Supabase.' },
  { icone: DatabaseIcon, titre: 'Base PostgreSQL', texte: 'Migrations automatiques, une base locale par développeur.' },
  { icone: PaletteIcon, titre: 'Design system', texte: 'shadcn/ui et Magic UI, mode clair et sombre.' },
  {
    icone: RocketIcon,
    titre: 'Déploiement continu',
    texte: 'Chaque fusion part en ligne, livraison au jury toutes les 2 h.',
  },
  { icone: SmartphoneIcon, titre: 'Accessible et mobile', texte: 'Clavier, lecteurs d’écran, tous les écrans.' },
];

const TECHNOS = [
  'React',
  'Vite',
  'Tailwind CSS',
  'shadcn/ui',
  'Magic UI',
  'Express',
  'PostgreSQL',
  'Supabase',
  'Railway',
  'GitHub Actions',
];

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();

  return (
    <>
      {/* --- Hero --- */}
      <section className="relative overflow-hidden">
        <GridPattern
          width={48}
          height={48}
          className={cn(
            'stroke-border fill-border/30',
            '[mask-image:radial-gradient(700px_circle_at_top,white,transparent)]',
          )}
        />
        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-6 px-4 pt-24 pb-20 text-center sm:px-6 sm:pt-32">
          <BlurFade delay={0.05}>
            <Link
              to="/equipe"
              className="group inline-flex items-center rounded-full border bg-card px-4 py-1.5 text-sm no-underline shadow-sm hover:no-underline"
            >
              <AnimatedShinyText className="inline-flex items-center gap-1">
                Nuit de l'Info 2026 · USMB
                <ArrowRightIcon className="size-3.5 transition-transform group-hover:translate-x-0.5" />
              </AnimatedShinyText>
            </Link>
          </BlurFade>

          <BlurFade delay={0.15}>
            <h1 className="m-0 text-4xl font-bold tracking-tight text-balance sm:text-6xl">
              Une nuit pour construire{' '}
              <AnimatedGradientText colorFrom="var(--chart-1)" colorTo="var(--chart-5)">
                quelque chose de grand.
              </AnimatedGradientText>
            </h1>
          </BlurFade>

          <BlurFade delay={0.25}>
            <p className="mx-auto max-w-2xl text-lg text-balance text-muted-foreground">
              Neuf étudiants, une idée, et jusqu'au lever du soleil pour la mettre en ligne. Voici notre point de départ
              : tout est prêt, il ne reste plus qu'à coder.
            </p>
          </BlurFade>

          <BlurFade delay={0.35} className="flex flex-wrap justify-center gap-3">
            <ShimmerButton
              background="var(--primary)"
              className="h-11 px-6 font-medium text-primary-foreground"
              onClick={() => navigate(user ? '/images' : '/inscription')}
            >
              {user ? 'Voir les images' : 'Créer un compte'}
              <ArrowRightIcon className="ml-2 size-4" />
            </ShimmerButton>
            <Button variant="outline" size="lg" className="h-11 rounded-full px-6" asChild>
              <Link to="/equipe">Rencontrer l'équipe</Link>
            </Button>
          </BlurFade>
        </div>
      </section>

      {/* --- Chiffres --- */}
      <section className="border-y bg-card/50">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-8 px-4 py-12 sm:px-6 md:grid-cols-4">
          {CHIFFRES.map((c) => (
            <div key={c.texte} className="grid gap-1 text-center">
              <dt className="order-2 text-sm text-muted-foreground">{c.texte}</dt>
              <dd className="order-1 m-0 text-4xl font-bold tracking-tight">
                <NumberTicker value={c.valeur} className="text-foreground" />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* --- Fonctionnalités --- */}
      <section className="mx-auto w-full max-w-6xl px-4 py-24 sm:px-6">
        <div className="mx-auto mb-12 grid max-w-2xl gap-3 text-center">
          <Badge variant="secondary" className="mx-auto">
            Déjà en place
          </Badge>
          <h2 className="m-0 text-3xl font-bold tracking-tight sm:text-4xl">Tout ce qu'il faut pour aller vite</h2>
          <p className="text-muted-foreground">
            Une base solide pour se concentrer sur le sujet, pas sur la plomberie.
          </p>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FONCTIONS.map((f, i) => (
            <BlurFade key={f.titre} delay={0.05 * i} inView>
              <MagicCard
                className="h-full rounded-xl"
                gradientColor="color-mix(in oklab, var(--primary) 12%, transparent)"
                gradientFrom="var(--chart-1)"
                gradientTo="var(--chart-5)"
              >
                <div className="grid gap-3 p-6">
                  <span className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <f.icone className="size-5" />
                  </span>
                  <h3 className="m-0 text-lg font-semibold">{f.titre}</h3>
                  <p className="text-sm text-muted-foreground">{f.texte}</p>
                </div>
              </MagicCard>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* --- Technos --- */}
      <section className="pb-24" aria-label="Technologies utilisées">
        <p className="mb-6 text-center text-sm font-medium text-muted-foreground">Construit avec</p>
        <div className="relative">
          <Marquee pauseOnHover className="[--duration:30s]">
            {TECHNOS.map((t) => (
              <span key={t} className="rounded-full border bg-card px-5 py-2 text-sm font-medium shadow-xs">
                {t}
              </span>
            ))}
          </Marquee>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-1/6 bg-linear-to-r from-background" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-1/6 bg-linear-to-l from-background" />
        </div>
      </section>

      {/* --- Appel à l'action --- */}
      <section className="mx-auto w-full max-w-6xl px-4 pb-24 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl border bg-card px-6 py-16 text-center shadow-sm">
          <h2 className="m-0 text-3xl font-bold tracking-tight">Prêts pour le jour J ?</h2>
          <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
            Rejoins l'aventure, partage tes images et suis l'avancement de l'équipe toute la nuit.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link to={user ? '/images' : '/inscription'}>{user ? 'Partager une image' : 'Créer un compte'}</Link>
            </Button>
            <Button size="lg" variant="ghost" asChild>
              <Link to="/equipe">Voir l'équipe</Link>
            </Button>
          </div>
          <BorderBeam size={120} duration={8} colorFrom="var(--chart-1)" colorTo="var(--chart-5)" />
        </div>
      </section>
    </>
  );
}
