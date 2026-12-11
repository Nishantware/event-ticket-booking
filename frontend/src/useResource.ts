import { useCallback, useEffect, useState } from 'react';
import { useApi } from './api';

/** Loads a list from the API, with a reload function for use after changes. */
export function useResource<T>(path: string) {
  const api = useApi();
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState('');
  const [version, setVersion] = useState(0);

  useEffect(() => {
    // A slow reply for an old path must not replace a newer one.
    let stale = false;
    api<T[]>(path)
      .then((result) => {
        if (stale) return;
        setData(result);
        setError('');
      })
      .catch((cause: Error) => !stale && setError(cause.message));
    return () => {
      stale = true;
    };
  }, [api, path, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);
  return { data, error, reload };
}
