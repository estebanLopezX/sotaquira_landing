import { useCallback, useEffect, useRef, useState } from 'react';

// Simulación: a velocidad 1× todo recorrido dura lo mismo (no representa el tiempo ni el ritmo reales).
export const BASE_SECONDS = 45;
export const SPEEDS = [0.5, 1, 2, 4];

/**
 * Reproducción animada a lo largo de un trazado de `total` metros.
 * `pos`: metros recorridos (null = sin empezar). Avanza con requestAnimationFrame y se detiene al llegar.
 */
export function usePlayback(total) {
  const [pos, setPos] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const posRef = useRef(null);
  const raf = useRef(0);

  const set = (v) => { posRef.current = v; setPos(v); };

  useEffect(() => {
    if (!playing || !total) return undefined;
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.1, (now - last) / 1000); last = now;
      const next = Math.min(total, (posRef.current ?? 0) + (total / BASE_SECONDS) * speed * dt);
      set(next);
      if (next >= total) { setPlaying(false); return; }
      raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf.current);
  }, [playing, speed, total]);

  // Otro recorrido: la reproducción vuelve a cero.
  useEffect(() => { setPlaying(false); set(null); }, [total]);

  const play = useCallback(() => {
    if (posRef.current == null || posRef.current >= total) set(0);
    setPlaying(true);
  }, [total]);
  const pause = useCallback(() => setPlaying(false), []);
  const restart = useCallback(() => { set(0); setPlaying(true); }, []);
  const stop = useCallback(() => { setPlaying(false); set(null); }, []);
  const seek = useCallback((m) => set(Math.max(0, Math.min(total, m))), [total]);

  return { pos, playing, speed, setSpeed, play, pause, restart, stop, seek };
}
