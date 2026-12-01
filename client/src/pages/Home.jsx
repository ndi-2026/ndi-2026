// Page exemple : liste les items et permet d'en ajouter.
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Home() {
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .getItems()
      .then(setItems)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      const item = await api.addItem(title);
      setItems((prev) => [item, ...prev]);
      setTitle('');
    } catch (e) {
      setError(e.message);
    }
  }

  return (
    <section>
      <h1>Items</h1>
      <form onSubmit={handleSubmit} className="row">
        <label htmlFor="title" className="sr-only">Nouvel item</label>
        <input
          id="title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Nouvel item"
          maxLength={200}
          required
        />
        <button type="submit">Ajouter</button>
      </form>

      {error && <p className="error" role="alert">{error}</p>}
      {loading ? (
        <p>Chargement…</p>
      ) : (
        <ul className="list">
          {items.map((item) => (
            <li key={item.id} className={item.done ? 'done' : ''}>{item.title}</li>
          ))}
          {items.length === 0 && <li>Aucun item pour l'instant.</li>}
        </ul>
      )}
    </section>
  );
}
