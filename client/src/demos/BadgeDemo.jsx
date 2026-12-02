import { Badge } from '@/components/ui/badge';

export default function BadgeDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Badge>Nouveau</Badge>
      <Badge variant="secondary">Brouillon</Badge>
      <Badge variant="outline">Admin</Badge>
      <Badge variant="destructive">Erreur</Badge>
      <Badge className="bg-success text-white">Validé</Badge>
    </div>
  );
}
