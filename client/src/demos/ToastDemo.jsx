import { toast } from 'sonner';
import { Button } from '@/components/ui/button';

// Le <Toaster /> est déjà posé dans App.jsx : il suffit d'appeler toast() n'importe où.
export default function ToastDemo() {
  return (
    <div className="flex flex-wrap gap-2">
      <Button variant="outline" onClick={() => toast.success('Enregistré !')}>
        Succès
      </Button>
      <Button variant="outline" onClick={() => toast.error('Quelque chose a raté.')}>
        Erreur
      </Button>
      <Button variant="outline" onClick={() => toast('Nouvelle image', { description: 'Envoyée par admin' })}>
        Info
      </Button>
      <Button
        variant="outline"
        onClick={() => toast('Item supprimé', { action: { label: 'Annuler', onClick: () => toast('Restauré') } })}
      >
        Avec action
      </Button>
    </div>
  );
}
