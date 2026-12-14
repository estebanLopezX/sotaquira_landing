import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { formatCop } from '../data';
import { AMENITIES } from './amenities';
import { ArrowRight, Pin } from '@/components/ui/Icons';
import { mq } from '@/styles/theme';

/*
 * Ficha del alojamiento elegido.
 * Legibilidad ante todo: la superficie es casi opaca (sin foto dentro) y el desenfoque solo suaviza el borde
 * con el fondo, así el texto mantiene contraste alto (AA) sobre cielo claro, montaña o fachada blanca.
 * Jerarquía: tipo → nombre → ubicación → resumen → servicios → tarifa y acción.
 */
const Card = styled.article`
  grid-area: detail; position: relative; align-self: end; min-width: 0; overflow: hidden;
  margin: 0 clamp(1rem, 4.6vw, 4rem); padding: clamp(1rem, 2.4svh, 1.5rem) clamp(1.1rem, 2vw, 1.7rem);
  border-radius: 24px; border: 1px solid rgb(240 215 124 / .3);
  background: rgb(12 24 21 / .9); backdrop-filter: blur(16px) saturate(1.2); -webkit-backdrop-filter: blur(16px) saturate(1.2);
  box-shadow: 0 24px 50px rgb(0 0 0 / .4);
  color: ${({ theme }) => theme.color.warm};
  /* Filete dorado superior: acento institucional, sin ruido detrás del texto. */
  &::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px; background: linear-gradient(90deg, ${({ theme }) => theme.color.gold}, ${({ theme }) => theme.color.goldLt} 45%, transparent); }
  ${mq.tablet} { width: clamp(340px, 36vw, 500px); margin-right: 0; }
  @media (max-height: 780px) { padding: .8rem 1.2rem; border-radius: 20px; }
`;
const Kicker = styled.p`font: 700 .7rem/1 ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt};`;
const Name = styled.h2`margin-top: .45rem; font: 400 clamp(1.35rem, 2.2vw, 1.95rem)/1.12 ${({ theme }) => theme.font.serif};
  @media (max-height: 780px) { font-size: 1.3rem; margin-top: .35rem; }`;
const Location = styled.p`display: flex; align-items: center; gap: .4rem; margin-top: .4rem; font-size: clamp(.86rem, 1.1vw, .98rem); color: ${({ theme }) => theme.color.mist};
  svg { flex: none; color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 560px) { display: none; }`;
const Summary = styled.p`margin-top: .65rem; max-width: 48ch; font-size: clamp(.86rem, 1.05vw, .96rem); line-height: 1.5; color: rgb(246 247 244 / .86);
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
  @media (max-height: 820px), (max-width: 699px) { display: none; }`;
const Services = styled.ul`display: flex; flex-wrap: wrap; gap: .4rem; margin: .8rem 0 0; padding: 0; list-style: none;
  li { display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .65rem; border-radius: 999px; font-size: .78rem; font-weight: 500;
    background: rgb(246 247 244 / .08); border: 1px solid rgb(246 247 244 / .14); color: ${({ theme }) => theme.color.warm}; }
  svg { width: 15px; height: 15px; color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 780px) { margin-top: .55rem; li { padding: .22rem .55rem; font-size: .74rem; } }
  /* Teléfonos bajos: sin servicios en la ficha, para que no tape el título (siguen en «Ver todos»). */
  @media (max-width: 699px) and (max-height: 760px) { display: none; }`;
const Footer = styled.div`display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .7rem 1rem;
  margin-top: clamp(.8rem, 2svh, 1.1rem); padding-top: clamp(.7rem, 1.8svh, 1rem); border-top: 1px solid rgb(246 247 244 / .12);
  @media (max-height: 780px) { margin-top: .6rem; padding-top: .6rem; }`;
const Rate = styled.p`display: grid; line-height: 1.2;
  small { font-size: .7rem; letter-spacing: .04em; color: rgb(227 233 230 / .75); }
  strong { font-size: clamp(1rem, 1.4vw, 1.15rem); font-weight: 700; }`;
const GoldLink = styled.a`
  display: inline-flex; align-items: center; gap: .55rem; padding: .7rem 1.35rem; border-radius: 999px; cursor: pointer; white-space: nowrap;
  font: 600 .88rem ${({ theme }) => theme.font.sans}; text-decoration: none; color: ${({ theme }) => theme.color.deep};
  background: linear-gradient(180deg, #E4C351, ${({ theme }) => theme.color.gold}); box-shadow: 0 6px 16px rgb(0 0 0 / .3);
  transition: transform .3s ${({ theme }) => theme.ease}, filter .3s;
  &:hover { transform: translateY(-2px); filter: brightness(1.08); }
  @media (max-height: 780px) { padding: .5rem 1.1rem; font-size: .82rem; }
`;

/** Una sola ficha dinámica: se remonta con `key` y entra con una breve secuencia (sin animación con movimiento reducido). */
export default function StayDetail({ lodging }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-reveal]', { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.05, ease: 'power3.out' });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Card ref={ref} aria-live="polite" aria-label={`Alojamiento seleccionado: ${lodging.name}`}>
      <Kicker data-reveal>{lodging.type}</Kicker>
      <Name data-reveal>{lodging.name}</Name>
      <Location data-reveal><Pin /> {lodging.location}</Location>
      {lodging.summary && <Summary data-reveal>{lodging.summary}</Summary>}
      <Services data-reveal aria-label="Servicios">
        {lodging.amenities.map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
      </Services>
      <Footer data-reveal>
        {lodging.price
          ? <Rate><small>Desde</small><strong>${formatCop(lodging.price)} COP / noche</strong></Rate>
          : <Rate><small>Fuente: guía SITUR Sotaquirá</small><strong>Tarifa por confirmar</strong></Rate>}
        <GoldLink href={lodging.href}>Conocer alojamiento <ArrowRight /></GoldLink>
      </Footer>
    </Card>
  );
}
