import { Button } from '@/components/ui/button';
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export default function CardDemo() {
  return (
    <Card className="max-w-sm">
      <CardHeader>
        <CardTitle>Score</CardTitle>
        <CardDescription>Partie du 3 décembre</CardDescription>
        <CardAction>
          <Badge>Record</Badge>
        </CardAction>
      </CardHeader>
      <CardContent className="text-3xl font-bold">42 points</CardContent>
      <CardFooter className="gap-2">
        <Button size="sm">Rejouer</Button>
        <Button size="sm" variant="ghost">
          Partager
        </Button>
      </CardFooter>
    </Card>
  );
}
