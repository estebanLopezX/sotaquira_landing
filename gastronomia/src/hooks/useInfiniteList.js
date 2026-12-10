import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * Lista paginada con carga incremental.
 * - `loadMore()` pide la siguiente página (ignora llamadas repetidas mientras carga).
 * - Al cambiar `key` (p. ej. el filtro) se cancela la petición en curso y se empieza de cero.
 */
export function useInfiniteList(fetchPage, key, pageSize = 8) {
  const [state, setState] = useState({ items: [], total: null, cursor: 0, done: false, loading: false, error: null });
  const ctrl = useRef(null);
  const busy = useRef(false);
  const stateRef = useRef(state);
  stateRef.current = state;

  const loadMore = useCallback(async () => {
    const s = stateRef.current;
    if (busy.current || s.done) return null;
    busy.current = true;
    const ac = new AbortController();
    ctrl.current = ac;
    setState((p) => ({ ...p, loading: true, error: null }));
    try {
      const page = await fetchPage({ category: key, cursor: s.cursor, limit: pageSize, signal: ac.signal });
      if (ac.signal.aborted) return null;
      setState((p) => ({
        items: [...p.items, ...page.items], total: page.total,
        cursor: page.nextCursor ?? p.cursor + page.items.length, done: page.nextCursor == null, loading: false, error: null,
      }));
      return page.items;
    } catch (err) {
      if (err.name !== 'AbortError') setState((p) => ({ ...p, loading: false, error: err }));
      return null;
    } finally {
      if (ctrl.current === ac) busy.current = false;
    }
  }, [fetchPage, key, pageSize]);

  // Reinicio al cambiar el filtro.
  useEffect(() => {
    ctrl.current?.abort();
    busy.current = false;
    const fresh = { items: [], total: null, cursor: 0, done: false, loading: false, error: null };
    stateRef.current = fresh;
    setState(fresh);
    loadMore();
    return () => ctrl.current?.abort();
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  return { ...state, loadMore };
}
