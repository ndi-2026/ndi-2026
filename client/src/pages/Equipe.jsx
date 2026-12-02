// La liste vient de data/equipe.js : chacun y ajoute sa ligne (premier exercice Git).
import { equipe } from '@/data/equipe.js';
import { Card, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

export default function Equipe() {
  return (
    <section>
      <h1>L'équipe</h1>
      <div className="grid grid-cols-[repeat(auto-fill,minmax(180px,1fr))] gap-3">
        {equipe.map((m) => (
          <Card key={m.prenom}>
            <CardHeader>
              <CardTitle>{m.prenom}</CardTitle>
              <CardDescription>
                {m.niveau} · {m.role}
              </CardDescription>
            </CardHeader>
          </Card>
        ))}
      </div>
    </section>
  );
}
