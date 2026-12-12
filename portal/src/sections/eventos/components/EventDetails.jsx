import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { GoldLink } from '@/components/ui/GoldButton';
import { ArrowRight } from '@/components/ui/Icons';

/* Alturas reservadas (fecha y descripción de 2 líneas, aunque el mes no las tenga): cambiar de mes no mueve el resto del diseño. */
const Box = styled.div`display: grid; justify-items: start; gap: .25rem; min-width: 0;`;
const Month = styled.p`font-size: .72rem; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: ${({ theme }) => theme.color.mist}; text-shadow: 0 1px 8px rgb(0 0 0 / .7);`;
const Name = styled.h2`
  min-height: 1.1em;
  font: clamp(1.25rem, 2.3vw, 2.05rem)/1.1 ${({ theme }) => theme.font.serif}; font-weight: 400; text-shadow: 0 2px 12px rgb(0 0 0 / .5);
`;
const Date_ = styled.p`min-height: 1.4em; color: ${({ theme }) => theme.color.goldLt}; font-weight: 500; font-size: clamp(1rem, 1.55vw, 1.3rem); line-height: 1.4;`;
const Desc = styled.p`max-width: 38ch; min-height: 2.9em; margin: .1rem 0 .6rem; font-size: clamp(.85rem, 1.15vw, 1rem); line-height: 1.45; color: ${({ theme }) => theme.color.mist};`;
const Soon = styled.span`display: inline-block; padding: .55rem 1.1rem; border: 1px dashed rgb(246 247 244 / .45); border-radius: 999px; font-size: .82rem; color: ${({ theme }) => theme.color.mist};`;
const Action = styled.div`min-height: 2.75rem; display: flex; align-items: center;`;

/** Se remonta por mes (key): nombre y fecha entran con un fundido y un pequeño desplazamiento vertical. */
export default function EventDetails({ event }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        if (document.documentElement.dataset.movimiento === 'reducido') return;
        gsap.from(ref.current.children, { y: 12, autoAlpha: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out' });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Box ref={ref}>
      <Month>{event.month}</Month>
      <Name>{event.name}</Name>
      {/* Los meses sin programación no muestran fecha, pero conservan el espacio. */}
      <Date_ aria-hidden={event.dateLabel ? undefined : true}>{event.dateLabel ?? ' '}</Date_>
      <Desc>{event.description}</Desc>
      {/* GSAP anima el contenedor: el botón tiene su propia transición CSS en transform. */}
      <Action>
        {event.href
          ? <GoldLink href={event.href}>Descubrir evento <ArrowRight /></GoldLink>
          : <Soon>Próximamente</Soon>}
      </Action>
    </Box>
  );
}
