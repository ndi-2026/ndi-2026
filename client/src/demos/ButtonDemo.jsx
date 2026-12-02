import { PlusIcon, TrashIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function ButtonDemo() {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button>Principal</Button>
      <Button variant="secondary">Secondaire</Button>
      <Button variant="outline">Contour</Button>
      <Button variant="ghost">Discret</Button>
      <Button variant="link">Lien</Button>
      <Button variant="destructive">
        <TrashIcon /> Supprimer
      </Button>
      <Button size="sm">Petit</Button>
      <Button size="lg">Grand</Button>
      <Button size="icon" aria-label="Ajouter">
        <PlusIcon />
      </Button>
      <Button disabled>Désactivé</Button>
    </div>
  );
}
