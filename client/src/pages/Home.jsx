// Page exemple : liste les items et permet d'en ajouter.
// Montre le trio à réutiliser : useApi (charger), composants (afficher), api.js (envoyer).
import { useState } from 'react';
import { toast } from 'sonner';
import { api } from '@/api.js';
import { useApi } from '@/hooks/useApi.js';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import EmptyState from '@/components/EmptyState.jsx';
import Field from '@/components/Field.jsx';
import Loading from '@/components/Loading.jsx';
import { cn } from '@/lib/utils';

export default function Home() {
  const { data: items, setData: setItems, loading, error } = useApi(api.getItems);
  const [title, setTitle] = useState('');
  const [sending, setSending] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setSending(true);
    try {
      const item = await api.addItem(title);
      setItems((prev) => [item, ...(prev ?? [])]);
      setTitle('');
      toast.success('Item ajouté');
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section>
      <h1>Items</h1>
      <form onSubmit={handleSubmit} className="mb-6 flex flex-wrap items-end gap-2">
        <Field
          className="flex-1"
          label="Nouvel item"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
        />
        <Button type="submit" disabled={sending}>
          {sending ? 'Patiente…' : 'Ajouter'}
        </Button>
      </form>

      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}
      {loading ? (
        <Loading />
      ) : items?.length ? (
        <ul className="grid gap-2">
          {items.map((item) => (
            <li
              key={item.id}
              className={cn(
                'rounded-md border bg-card px-3 py-2 shadow-xs',
                item.done && 'text-muted-foreground line-through',
              )}
            >
              {item.title}
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState titre="Aucun item pour l'instant">Ajoute le premier avec le formulaire.</EmptyState>
      )}
    </section>
  );
}
