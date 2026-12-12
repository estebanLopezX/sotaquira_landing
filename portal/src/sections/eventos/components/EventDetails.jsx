import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { GoldLink } from '@/components/ui/GoldButton';
import { ArrowRight } from '@/components/ui/Icons';

const Box = styled.div`display: grid; justify-items: start; gap: .35rem; min-width: 0;`;
const Name = styled.h2`font: clamp(1.25rem, 2.3vw, 2.05rem)/1.1 ${({ theme }) => theme.font.serif}; font-weight: 400; text-shadow: 0 2px 12px rgb(0 0 0 / .5);`;
const Date_ = styled.p`color: ${({ theme }) => theme.color.goldLt}; font-weight: 500; font-size: clamp(1rem, 1.55vw, 1.3rem);`;
const Desc = styled.p`max-width: 38ch; margin: .1rem 0 .7rem; font-size: clamp(.85rem, 1.15vw, 1rem); color: ${({ theme }) => theme.color.mist};`;
const Soon = styled.span`padding: .55rem 1.1rem; border: 1px dashed rgb(246 247 244 / .45); border-radius: 999px; font-size: .82rem; color: ${({ theme }) => theme.color.mist};`;

/** Se remonta por evento (key) y entra con una breve secuencia GSAP. */
export default function EventDetails({ event }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from(ref.current.children, { y: 24, autoAlpha: 0, duration: 0.8, stagger: 0.09, ease: 'power3.out' });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Box ref={ref}>
      <Name>{event.name}</Name>
      <Date_>{event.dateLabel}</Date_>
      <Desc>{event.description}</Desc>
      {/* GSAP anima el contenedor: el botón tiene su propia transición CSS en transform. */}
      <div>
        {event.href
          ? <GoldLink href={event.href}>Descubrir evento <ArrowRight /></GoldLink>
          : <Soon>Próximamente</Soon>}
      </div>
    </Box>
  );
}
