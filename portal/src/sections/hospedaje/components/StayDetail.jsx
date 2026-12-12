import { useLayoutEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import gsap from 'gsap';
import { formatCop } from '../data';
import { AMENITIES } from './amenities';
import { ArrowRight, Building, Pin } from '@/components/ui/Icons';
import { mq } from '@/styles/theme';

const fade = keyframes`from { opacity: 0; transform: scale(1.06); } to { opacity: .26; transform: scale(1); }`;

const Card = styled.article`
  grid-area: detail; position: relative; overflow: hidden; isolation: isolate; align-self: end; min-width: 0;
  margin: 0 clamp(1rem, 4.6vw, 4rem); padding: clamp(1rem, 2.6svh, 1.7rem) clamp(1.1rem, 2vw, 1.8rem);
  border-radius: 30px; border: 1.5px solid rgb(240 215 124 / .38);
  background: linear-gradient(135deg, rgb(16 28 25 / .82), rgb(16 28 25 / .5)); backdrop-filter: blur(14px);
  box-shadow: 0 24px 50px rgb(0 0 0 / .35), inset 0 1px 0 rgb(255 255 255 / .12);
  ${mq.tablet} { width: clamp(330px, 36vw, 500px); margin-right: 0; }
  /* Alturas cortas (laptops): versión compacta para que nada se solape. */
  @media (max-height: 780px) {
    padding: .75rem 1.2rem; border-radius: 24px;
    h2 { font-size: 1.3rem; } p, ul { margin-top: .4rem; }
    a { padding: .5rem 1.1rem; font-size: .82rem; }
  }
`;
const Bg = styled.div`position: absolute; inset: 0; z-index: -1; background-size: cover; background-position: center; opacity: .26; animation: ${fade} 1s ease both; mask-image: linear-gradient(90deg, transparent, #000 80%);`;
const Name = styled.h2`font: clamp(1.25rem, 2.2vw, 1.95rem)/1.12 ${({ theme }) => theme.font.serif}; font-weight: 400;`;
const Meta = styled.p`@media (max-height: 560px) { display: none; } display: flex; flex-wrap: wrap; align-items: center; gap: .4rem .9rem; margin-top: .55rem; font-size: clamp(.85rem, 1.15vw, 1rem); color: ${({ theme }) => theme.color.mist};
  span { display: inline-flex; align-items: center; gap: .45rem; } i { width: 1px; height: 1em; background: rgb(246 247 244 / .4); } svg { color: ${({ theme }) => theme.color.goldLt}; }`;
const Price = styled.p`margin-top: clamp(.5rem, 1.6svh, .9rem); font-size: clamp(.9rem, 1.2vw, 1.05rem);
  strong { font-size: clamp(1.15rem, 1.8vw, 1.5rem); font-weight: 700; margin-left: .3rem; } small { font-size: .72em; color: ${({ theme }) => theme.color.mist}; }`;
const Summary = styled.p`margin-top: clamp(.4rem, 1.2svh, .7rem); max-width: 46ch; font-size: clamp(.82rem, 1.05vw, .95rem); line-height: 1.4; color: ${({ theme }) => theme.color.mist};
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
  @media (max-height: 800px) { display: none; }`;
const Badge = styled.span`display: inline-block; margin-left: .5rem; padding: .05rem .45rem; border-radius: 999px; border: 1px dashed rgb(246 247 244 / .7); font-size: .58rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; vertical-align: middle;`;
const Services = styled.ul`display: flex; padding: 0; margin-left: 0; list-style: none; flex-wrap: wrap; gap: .5rem 1.1rem; margin-top: clamp(.5rem, 1.6svh, .9rem); font-size: clamp(.72rem, .95vw, .82rem); color: ${({ theme }) => theme.color.mist};
  li { display: inline-flex; align-items: center; gap: .4rem; } svg { width: 16px; height: 16px; }`;
/* Botón dorado de la v15 (esta sección conserva su estilo anterior). */
const GoldLink = styled.a`
  display: inline-flex; align-items: center; gap: .55rem; padding: .7rem 1.35rem; border-radius: 999px; border: 0; cursor: pointer;
  font: 600 .88rem ${({ theme }) => theme.font.sans}; text-decoration: none; color: ${({ theme }) => theme.color.deep}; white-space: nowrap;
  background: linear-gradient(180deg, #E4C351, ${({ theme }) => theme.color.gold}); box-shadow: 0 6px 16px rgb(0 0 0 / .3);
  transition: transform .3s ${({ theme }) => theme.ease}, filter .3s;
  &:hover { transform: translateY(-2px); filter: brightness(1.08); }
`;
const Action = styled.div`margin-top: clamp(.7rem, 2svh, 1.2rem);`;

/** Una sola tarjeta dinámica: se remonta con `key` y entra con una breve secuencia. */
export default function StayDetail({ lodging }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-reveal]', { y: 16, autoAlpha: 0, duration: 0.6, stagger: 0.06, ease: 'power3.out' });
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return (
    <Card ref={ref} aria-live="polite" aria-label={`Alojamiento seleccionado: ${lodging.name}`}>
      <Bg aria-hidden="true" style={{ backgroundImage: `url(${lodging.image})`, backgroundPosition: lodging.position }} />
      <Name data-reveal>{lodging.name}{lodging.sample && <Badge>Ejemplo</Badge>}</Name>
      <Meta data-reveal>
        <span><Building /> {lodging.type}</span><i aria-hidden="true" /><span><Pin /> {lodging.location}</span>
      </Meta>
      {lodging.summary && <Summary data-reveal>{lodging.summary}</Summary>}
      {lodging.price
        ? <Price data-reveal>Desde <strong>${formatCop(lodging.price)}</strong> <small>COP</small> / noche</Price>
        : <Price data-reveal><small>Tarifa por confirmar · Fuente: guía SITUR Sotaquirá</small></Price>}
      <Services data-reveal aria-label="Servicios">
        {lodging.amenities.map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
      </Services>
      <Action data-reveal><GoldLink href={lodging.href}>Conocer alojamiento <ArrowRight /></GoldLink></Action>
    </Card>
  );
}
