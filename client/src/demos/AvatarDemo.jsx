import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Separator } from '@/components/ui/separator';

const membres = [{ nom: 'Elliott', image: '/favicon.svg' }, { nom: 'Lohan' }, { nom: 'Sam' }];

export default function AvatarDemo() {
  return (
    <div className="flex items-center gap-4">
      <div className="flex -space-x-2">
        {membres.map((m) => (
          <Avatar key={m.nom} className="border-2 border-background">
            {m.image && <AvatarImage src={m.image} alt={m.nom} />}
            <AvatarFallback>{m.nom.slice(0, 2).toUpperCase()}</AvatarFallback>
          </Avatar>
        ))}
      </div>
      <Separator orientation="vertical" className="h-8!" />
      <span className="text-sm text-muted-foreground">3 membres en ligne</span>
    </div>
  );
}
