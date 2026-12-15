import { useEffect } from 'react';
import { getLenis } from '@/lib/scroller';

/**
 * Mientras una ficha (<dialog> modal) está abierta, Lenis se detiene: la rueda desplaza la ficha
 * (que además lleva data-lenis-prevent) y no la página de fondo.
 */
export function useModalScrollLock(open) {
  useEffect(() => {
    if (!open) return undefined;
    const lenis = getLenis();
    lenis?.stop();
    return () => lenis?.start();
  }, [open]);
}
