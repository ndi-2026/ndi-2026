// Charge des données depuis l'API et gère chargement + erreur.
//
//   const { data: scores, loading, error, reload } = useApi(api.getScores);
//
// `fn` est une fonction de api.js. `deps` : relancer quand ces valeurs changent.
import { useCallback, useEffect, useState } from 'react';

export function useApi(fn, deps = []) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const load = useCallback(() => {
    setLoading(true);
    setError('');
    return fn()
      .then(setData)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, deps);

  useEffect(() => {
    load();
  }, [load]);

  return { data, setData, loading, error, reload: load };
}
