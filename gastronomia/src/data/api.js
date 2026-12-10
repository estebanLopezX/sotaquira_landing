import { RESTAURANTS } from './restaurants';

/**
 * Devuelve una "página" de restaurantes, como lo haría un servicio web.
 * Hoy lee los datos de ejemplo locales y simula la espera de la red.
 * Para conectar el directorio real basta con reemplazar el cuerpo por un fetch:
 *   const r = await fetch(`/api/restaurantes?categoria=${category}&desde=${cursor}&limite=${limit}`, { signal });
 *   return r.json(); // { items, nextCursor, total }
 */
export async function fetchRestaurants({ category = 'todos', cursor = 0, limit = 8, signal } = {}) {
  const all = category === 'todos' ? RESTAURANTS : RESTAURANTS.filter((r) => r.category === category);
  await new Promise((resolve, reject) => {
    const t = setTimeout(resolve, 550);
    signal?.addEventListener('abort', () => { clearTimeout(t); reject(new DOMException('Cancelado', 'AbortError')); });
  });
  const items = all.slice(cursor, cursor + limit);
  const next = cursor + items.length;
  return { items, total: all.length, nextCursor: next < all.length ? next : null };
}
