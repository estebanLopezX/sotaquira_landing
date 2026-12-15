import { useLayoutEffect } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/*
 * Maqueta de las secciones con carrusel en anillo (Dónde dormir y Gastronomía): título grande arriba a la izquierda,
 * ficha del lugar abajo a la izquierda, «Ver todos» y el anillo de tarjetas abajo, riel de progreso a la derecha.
 * La sección mide 100svh + un tramo por tarjeta (--span) y el escenario queda fijo (sticky).
 */
export const Section = styled.section`position: relative; height: calc(100vh + var(--span)); height: calc(100svh + var(--span));`;
export const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr) auto auto auto;
  grid-template-areas: 'nav' 'intro' '.' 'detail' 'all' 'ribbon'; row-gap: clamp(.3rem, 1.4svh, 1rem);
`;
/* Fila propia para «Ver todos los alojamientos», sobre la tira y alineada con el borde izquierdo de la ficha. */
export const AllRow = styled.div`grid-area: all; display: flex; padding: 4px clamp(1rem, 4.6vw, 4rem) 0;`;
/* «Ver todos los alojamientos»: el listado ocupa el área del carrusel y de la ficha, bajo el encabezado. */
export const DirectoryArea = styled.div`
  grid-row: 3 / -1; grid-column: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;
  padding: 0 clamp(1rem, 4.6vw, 4rem) clamp(.8rem, 3svh, 1.8rem);
  @media (min-width: 1024px) { width: min(100%, 1280px); }
`;
export const Intro = styled.div`grid-area: intro; padding: clamp(.5rem, 2svh, 1.6rem) clamp(1rem, 4.6vw, 4rem) 0; max-width: 100%;`;
export const Title = styled.h2`font: clamp(2.4rem, min(7.2vw, 7.2svh), 5.9rem)/1.02 ${({ theme }) => theme.font.serif}; font-weight: 400; color: #FFFFFF; text-shadow: 0 4px 24px rgb(0 0 0 / .45);
  [data-list='true'] & { font-size: clamp(1.9rem, min(4.4vw, 6svh), 3.6rem); transition: font-size .4s; }
  [data-list='true'] & > span { display: inline-block; vertical-align: top; margin-right: .26em; }
  /* Teléfonos bajos: título en una línea más pequeña para que la ficha no lo tape. */
  @media (max-width: 699px) and (max-height: 700px) { font-size: 1.9rem; > span { display: inline-block; vertical-align: top; margin-right: .26em; } }`;
export const Line = styled.span`display: block; overflow: hidden; padding-bottom: .12em; margin-bottom: -.12em;`;
export const More = styled.em`font-family: 'Playfair Display', ${({ theme }) => theme.font.serif}; font-weight: 700; font-style: italic;
  background: linear-gradient(180deg, #F6DE8A, #C9A227 90%); -webkit-background-clip: text; background-clip: text; color: transparent;`;
export const Sub = styled.p`margin-top: clamp(.5rem, 1.6svh, 1rem); max-width: 34ch; @media (min-width: 1024px) { max-width: 52ch; } font-size: clamp(1rem, min(1.9vw, 3.2svh), 1.6rem);
  @media (max-aspect-ratio: 1/1) { max-width: 23ch; } line-height: 1.35; color: #FFFFFF; text-shadow: 0 2px 14px rgb(0 0 0 / .6);
  [data-list='true'] & { display: none; }
  @media (max-width: 699px) and (max-height: 700px) { display: none; }
  @media (min-width: 700px) and (max-height: 740px) { display: none; }`;

export const Note = styled.p`margin-top: .5rem; font-size: .78rem; font-weight: 500; letter-spacing: .04em; color: #FFFFFF; text-shadow: 0 1px 3px rgb(0 0 0 / .9), 0 1px 10px rgb(0 0 0 / .7); @media (max-height: 800px), (max-width: 699px) { display: none; } [data-list='true'] & { display: none; }`;


/** Entrada del título y de las tarjetas, parallax del fondo con el scroll y, con mouse, con el puntero. */
export function useRingIntro(sectionRef) {
  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // Parallax suave del fondo con el scroll.
        const trig = { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 };
        gsap.fromTo('[data-parallax="bg"]', { yPercent: -2.5, scale: 1.06 }, { yPercent: 2.5, scale: 1.1, ease: 'none', scrollTrigger: trig });
        gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: sectionRef.current, start: 'top 35%', once: true } })
          .from('[data-mask]', { yPercent: 115, duration: 1, stagger: 0.12 }, 0.2)
          .from('[data-fade]', { y: 18, autoAlpha: 0, duration: 0.8 }, 0.7)
          .from('[data-card]', { y: 60, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.6);
      });
      // Parallax sutil con el puntero: solo con mouse y sin movimiento reducido.
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
        const stage = sectionRef.current;
        const bgX = gsap.quickTo(stage.querySelector('[data-parallax="bg"]'), 'x', { duration: 1, ease: 'power3' });
        const move = (e) => { const nx = e.clientX / window.innerWidth - 0.5; bgX(nx * -14); };
        stage.addEventListener('pointermove', move, { passive: true });
        return () => stage.removeEventListener('pointermove', move);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, [sectionRef]);
}

/**
 * Devuelve el foco al botón que abrió el panel. La ficha entra con una animación que la deja oculta
 * (visibility: hidden) los primeros fotogramas, y un elemento oculto no recibe el foco: se reintenta un momento.
 */
export function focusWhenShown(getEl, tries = 12) {
  requestAnimationFrame(() => {
    const el = getEl();
    if (el) el.focus({ preventScroll: true });
    if ((!el || document.activeElement !== el) && tries > 0) setTimeout(() => focusWhenShown(getEl, tries - 1), 60);
  });
}
