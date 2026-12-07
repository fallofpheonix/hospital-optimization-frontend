import { useCallback, useEffect, useState } from 'react';

interface AsyncState<T> {
  data: T | null;
  error: string | null;
  loading: boolean;
}

export function useAsync<T>(loader: () => Promise<T>, deps: React.DependencyList = []) {
  const [state, setState] = useState<AsyncState<T>>({ data: null, error: null, loading: true });

  const load = useCallback(async () => {
    setState((current) => ({ ...current, loading: true, error: null }));
    try {
      const data = await loader();
      setState({ data, error: null, loading: false });
      return data;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Request failed';
      setState({ data: null, error: message, loading: false });
      throw error;
    }
  // Dependencies are supplied by callers so the hook matches useEffect-style loading.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  useEffect(() => {
    void load().catch(() => undefined);
  }, [load]);

  return { ...state, reload: load };
}

export function useMutation() {
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function run<T>(operation: () => Promise<T>): Promise<T | null> {
    setError(null);
    setLoading(true);
    try {
      return await operation();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Operation failed');
      return null;
    } finally {
      setLoading(false);
    }
  }

  return { error, loading, run };
}
