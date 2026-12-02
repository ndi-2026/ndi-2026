import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import EmptyState from '@/components/EmptyState.jsx';
import Loading from '@/components/Loading.jsx';

// Chargement (Loading ou Skeleton) et liste vide (EmptyState).
export default function EtatsDemo() {
  return (
    <div className="grid gap-4">
      <Loading />
      <div className="flex items-center gap-3">
        <Skeleton className="size-10 rounded-full" />
        <div className="grid flex-1 gap-2">
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      </div>
      <EmptyState titre="Aucun score" action={<Button>Lancer une partie</Button>}>
        Les scores apparaîtront ici.
      </EmptyState>
    </div>
  );
}
