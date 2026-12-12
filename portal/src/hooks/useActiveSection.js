import { useEffect, useState } from 'react';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

/** Sección que ocupa el centro de la pantalla (para marcar el enlace activo de la barra). */
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const triggers = ids.map((id) => ScrollTrigger.create({
      trigger: `#${id}`, start: 'top center', end: 'bottom center',
      onToggle: (self) => self.isActive && setActive(id),
    }));
    return () => triggers.forEach((t) => t.kill());
  }, [ids]);
  return active;
}
