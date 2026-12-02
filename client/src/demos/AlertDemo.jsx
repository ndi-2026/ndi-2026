import { CircleCheckIcon, InfoIcon, TriangleAlertIcon } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

export default function AlertDemo() {
  return (
    <div className="grid gap-3">
      <Alert role="status">
        <InfoIcon />
        <AlertTitle>Information</AlertTitle>
        <AlertDescription>Un message qui reste affiché dans la page.</AlertDescription>
      </Alert>
      <Alert variant="success" role="status">
        <CircleCheckIcon />
        <AlertTitle>Enregistré</AlertTitle>
      </Alert>
      <Alert variant="destructive">
        <TriangleAlertIcon />
        <AlertTitle>Impossible de charger les scores</AlertTitle>
        <AlertDescription>Vérifie ta connexion puis réessaie.</AlertDescription>
      </Alert>
    </div>
  );
}
