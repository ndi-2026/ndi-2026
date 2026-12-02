// Petit voyant : le back et la base répondent-ils ?
import { useEffect, useState } from 'react';
import { api } from '@/api.js';
import { Badge } from '@/components/ui/badge';

export default function HealthBadge() {
  const [state, setState] = useState({ label: '…', ok: null });

  useEffect(() => {
    api
      .health()
      .then((h) => setState({ label: `API ok · base ${h.db}`, ok: true }))
      .catch((e) => setState({ label: `API : ${e.message}`, ok: false }));
  }, []);

  return (
    <Badge variant="outline" className={state.ok === false ? 'text-destructive' : 'text-success'}>
      {state.label}
    </Badge>
  );
}
