import { useLayoutEffect } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { mq } from '@/styles/theme';

/*
 * Ficha del lugar elegido en el carrusel en anillo (Dónde dormir y Gastronomía).
 * Legibilidad ante todo: la superficie es casi opaca (sin foto dentro) y el desenfoque solo suaviza el borde
 * con el fondo, así el texto mantiene contraste alto (AA) sobre cielo claro, montaña o fachada blanca.
 * Jerarquía: tipo → nombre → ubicación → resumen → servicios → dato final y acción.
 * Fondo de la ficha: --card-bg (por defecto, verde de montaña).
 */
export const Card = styled.article`
  grid-area: detail; position: relative; align-self: end; min-width: 0; overflow: hidden;
  margin: 0 clamp(1rem, 4.6vw, 4rem); padding: clamp(1rem, 2.4svh, 1.5rem) clamp(1.1rem, 2vw, 1.7rem);
  border-radius: 24px; border: 1px solid rgb(240 215 124 / .3);
  background: var(--card-bg, rgb(12 24 21 / .9)); backdrop-filter: blur(16px) saturate(1.2); -webkit-backdrop-filter: blur(16px) saturate(1.2);
  box-shadow: 0 24px 50px rgb(0 0 0 / .4);
  color: ${({ theme }) => theme.color.warm};
  /* Filete dorado superior: acento institucional, sin ruido detrás del texto. */
  &::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px; background: linear-gradient(90deg, ${({ theme }) => theme.color.gold}, ${({ theme }) => theme.color.goldLt} 45%, transparent); }
  ${mq.tablet} { width: clamp(340px, 36vw, 500px); margin-right: 0; }
  @media (max-height: 780px) { padding: .8rem 1.2rem; border-radius: 20px; }
`;
export const Kicker = styled.p`font: 700 .7rem/1 ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt};`;
export const Name = styled.h2`margin-top: .45rem; font: 400 clamp(1.35rem, 2.2vw, 1.95rem)/1.12 ${({ theme }) => theme.font.serif};
  @media (max-height: 780px) { font-size: 1.3rem; margin-top: .35rem; }`;
export const Location = styled.p`display: flex; align-items: center; gap: .4rem; margin-top: .4rem; font-size: clamp(.86rem, 1.1vw, .98rem); color: ${({ theme }) => theme.color.mist};
  svg { flex: none; color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 560px) { display: none; }`;
export const Summary = styled.p`margin-top: .65rem; max-width: 48ch; font-size: clamp(.86rem, 1.05vw, .96rem); line-height: 1.5; color: rgb(246 247 244 / .86);
  display: -webkit-box; -webkit-box-orient: vertical; -webkit-line-clamp: 2; overflow: hidden;
  @media (max-height: 960px), (max-width: 699px) { display: none; }`;
export const Services = styled.ul`display: flex; flex-wrap: wrap; gap: .4rem; margin: .8rem 0 0; padding: 0; list-style: none;
  li { display: inline-flex; align-items: center; gap: .35rem; padding: .3rem .65rem; border-radius: 999px; font-size: .78rem; font-weight: 500;
    background: rgb(246 247 244 / .08); border: 1px solid rgb(246 247 244 / .14); color: ${({ theme }) => theme.color.warm}; }
  svg { width: 15px; height: 15px; color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 780px) { margin-top: .55rem; li { padding: .22rem .55rem; font-size: .74rem; } }
  /* Teléfonos bajos: sin servicios en la ficha, para que no tape el título (siguen en «Ver todos»). */
  @media (max-width: 699px) and (max-height: 900px) { display: none; }`;
export const Footer = styled.div`display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .7rem 1rem;
  margin-top: clamp(.8rem, 2svh, 1.1rem); padding-top: clamp(.7rem, 1.8svh, 1rem); border-top: 1px solid rgb(246 247 244 / .12);
  @media (max-height: 780px) { margin-top: .6rem; padding-top: .6rem; }`;
export const Rate = styled.p`display: grid; line-height: 1.2;
  small { font-size: .7rem; letter-spacing: .04em; color: rgb(227 233 230 / .75); }
  strong { font-size: clamp(1rem, 1.4vw, 1.15rem); font-weight: 700; }`;

/** Entrada breve de la ficha (los hijos con data-reveal); sin animación con movimiento reducido. */
export function useReveal(ref) {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-reveal]', { y: 14, autoAlpha: 0, duration: 0.55, stagger: 0.05, ease: 'power3.out' });
      });
    }, ref);
    return () => ctx.revert();
  }, [ref]);
}
