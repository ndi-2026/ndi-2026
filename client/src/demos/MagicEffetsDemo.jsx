import { BorderBeam } from '@/components/magicui/border-beam';
import { MagicCard } from '@/components/magicui/magic-card';
import { ShimmerButton } from '@/components/magicui/shimmer-button';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

// Boutons et cartes animés Magic UI. Les couleurs viennent du thème (var(--primary), var(--chart-x)).
export default function MagicEffetsDemo() {
  return (
    <div className="grid gap-6">
      <div className="flex flex-wrap gap-3">
        <ShimmerButton background="var(--primary)" className="text-primary-foreground">
          ShimmerButton
        </ShimmerButton>
        <ShimmerButton>ShimmerButton (noir)</ShimmerButton>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <Card className="relative overflow-hidden">
          <CardHeader>
            <CardTitle>BorderBeam</CardTitle>
            <CardDescription>Un rayon lumineux fait le tour de la carte.</CardDescription>
          </CardHeader>
          <BorderBeam size={80} duration={6} colorFrom="var(--chart-1)" colorTo="var(--chart-5)" />
        </Card>
        <MagicCard
          className="rounded-xl"
          gradientColor="color-mix(in oklab, var(--primary) 15%, transparent)"
          gradientFrom="var(--chart-1)"
          gradientTo="var(--chart-5)"
        >
          <div className="grid gap-1.5 p-6">
            <p className="m-0 font-semibold">MagicCard</p>
            <p className="m-0 text-sm text-muted-foreground">Passe la souris dessus : la lumière suit le curseur.</p>
          </div>
        </MagicCard>
      </div>
    </div>
  );
}
