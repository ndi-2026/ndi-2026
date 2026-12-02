// La liste vient de data/equipe.js : chacun y ajoute sa ligne (premier exercice Git).
import { equipe } from '@/data/equipe.js';
import { BlurFade } from '@/components/magicui/blur-fade';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import PageHeader from '@/components/PageHeader.jsx';
import { initiales } from '@/components/UserMenu.jsx';

export default function Equipe() {
  return (
    <section className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6">
      <PageHeader
        titre="L'équipe"
        description={`${equipe.length} personne${equipe.length > 1 ? 's' : ''} pour une nuit de code. Ajoute ta ligne dans client/src/data/equipe.js.`}
      />
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {equipe.map((m, i) => (
          <BlurFade key={m.prenom} delay={0.05 * i} inView>
            <Card className="transition-shadow hover:shadow-md">
              <CardHeader className="flex flex-row items-center gap-4">
                <Avatar className="size-12">
                  <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                    {initiales(m.prenom)}
                  </AvatarFallback>
                </Avatar>
                <div className="grid gap-1">
                  <CardTitle className="flex items-center gap-2">
                    {m.prenom}
                    <Badge variant="secondary">{m.niveau}</Badge>
                  </CardTitle>
                  <CardDescription>{m.role}</CardDescription>
                </div>
              </CardHeader>
            </Card>
          </BlurFade>
        ))}
      </div>
    </section>
  );
}
