// La liste vient de data/equipe.js : chacun y ajoute sa ligne (premier exercice Git).
import { equipe } from '../data/equipe.js';
import { Card } from '../components/ui';

export default function Equipe() {
  return (
    <section>
      <h1>L'équipe</h1>
      <div className="grid">
        {equipe.map((m) => (
          <Card key={m.prenom} title={m.prenom}>
            <p className="muted">{m.niveau} · {m.role}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
