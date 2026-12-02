// Mise en page des écrans Connexion / Inscription : carte centrée sur un fond à points.
import { DotPattern } from '@/components/magicui/dot-pattern';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';

export default function AuthLayout({ titre, description, children, pied }) {
  return (
    <section className="relative flex flex-1 items-center justify-center overflow-hidden px-4 py-16">
      <DotPattern
        className={cn('text-border', '[mask-image:radial-gradient(420px_circle_at_center,white,transparent)]')}
      />
      <Card className="relative w-full max-w-sm shadow-lg">
        <CardHeader className="text-center">
          <CardTitle>
            <h1 className="m-0 text-2xl font-bold">{titre}</h1>
          </CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-6">
          {children}
          {pied && <p className="text-center text-sm text-muted-foreground">{pied}</p>}
        </CardContent>
      </Card>
    </section>
  );
}
