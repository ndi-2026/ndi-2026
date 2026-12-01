// Petit voyant : le back et la base répondent-ils ?
import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function HealthBadge() {
  const [state, setState] = useState({ label: '…', ok: null });

  useEffect(() => {
    api
      .health()
      .then((h) => setState({ label: `API ok · base ${h.db}`, ok: true }))
      .catch((e) => setState({ label: `API : ${e.message}`, ok: false }));
  }, []);

  return <span className={`badge ${state.ok === false ? 'badge-ko' : 'badge-ok'}`}>{state.label}</span>;
}
