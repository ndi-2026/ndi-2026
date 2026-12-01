// Page exemple : liste les items et permet d'en ajouter.
// Montre le trio à réutiliser : useApi (charger), composants ui (afficher), api.js (envoyer).
import { useState } from 'react';
import { api } from '../api.js';
import { useApi } from '../hooks/useApi.js';
import { Alert, Button, EmptyState, Field, Loading } from '../components/ui';

export default function Home() {
  const { data: items, setData: setItems, loading, error } = useApi(api.getItems);
  const [title, setTitle] = useState('');
  const [sending, setSending] = useState(false);
  const [sendError, setSendError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setSendError('');
    setSending(true);
    try {
      const item = await api.addItem(title);
      setItems((prev) => [item, ...(prev ?? [])]);
      setTitle('');
    } catch (e) {
      setSendError(e.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <section>
      <h1>Items</h1>
      <form onSubmit={handleSubmit} className="row">
        <Field
          label="Nouvel item"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
        />
        <Button type="submit" loading={sending}>Ajouter</Button>
      </form>

      <Alert type="erreur">{error || sendError}</Alert>
      {loading ? (
        <Loading />
      ) : items?.length ? (
        <ul className="list">
          {items.map((item) => (
            <li key={item.id} className={item.done ? 'done' : ''}>{item.title}</li>
          ))}
        </ul>
      ) : (
        <EmptyState titre="Aucun item pour l'instant">Ajoute le premier avec le formulaire.</EmptyState>
      )}
    </section>
  );
}
