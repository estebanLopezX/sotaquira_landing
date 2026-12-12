import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LODGINGS, STAY_STEP_SVH } from './data';
import { useStayScroll } from './useStayScroll';
import { useRibbon } from './useRibbon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { posterType } from '@/styles/theme';
import NavSpace from '@/components/ui/NavSpace';
import StayDetail from './components/StayDetail';
import LodgingRibbon from './components/LodgingRibbon';
import ScrollRail from './components/ScrollRail';
import SceneLayers from './components/SceneLayers';

gsap.registerPlugin(ScrollTrigger);

const Section = styled.section`position: relative; height: calc(100vh + var(--span)); height: calc(100svh + var(--span));`;
const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr) auto auto;
  grid-template-areas: 'nav' 'intro' '.' 'detail' 'ribbon'; row-gap: clamp(.3rem, 1.4svh, 1rem);
`;
const Intro = styled.div`grid-area: intro; padding: clamp(.8rem, 4svh, 2.4rem) clamp(1rem, 4.6vw, 4rem) 0; max-width: 100%;`;
const Kicker = styled.p`font: 600 clamp(1.2rem, 2.2vw, 1.9rem)/1 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.goldLt}; text-shadow: 0 2px 4px rgb(0 0 0 / .5), 0 2px 16px rgb(0 0 0 / .5); margin-bottom: .2rem;`;
const Title = styled.h2`${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(2.5rem, min(7.4vw, 9svh), 6.4rem);
  /* Escritorio: una sola línea para dejar sitio a la ficha y a las postales. */
  @media (min-width: 900px) { font-size: clamp(2.6rem, min(5.2vw, 8svh), 5.2rem); > span { display: inline-block; } > span + span { margin-left: .28em; } }`;
const Line = styled.span`display: block; overflow: hidden; padding: .06em 0 .14em; margin-bottom: -.14em;`;
const More = styled.em`font-style: normal; color: ${({ theme }) => theme.color.goldLt};`;
const Sub = styled.p`margin-top: clamp(.5rem, 1.6svh, 1rem); max-width: 34ch; @media (min-width: 1024px) { max-width: 52ch; } font-size: clamp(1rem, min(1.9vw, 3.2svh), 1.6rem);
  @media (max-aspect-ratio: 1/1) { max-width: 23ch; } line-height: 1.35; text-shadow: 0 2px 14px rgb(0 0 0 / .6);
  @media (max-width: 699px) and (max-height: 700px) { display: none; }
  @media (min-width: 700px) and (max-height: 660px) { display: none; }`;

const Note = styled.p`margin-top: .5rem; font-size: .74rem; letter-spacing: .04em; color: ${({ theme }) => theme.color.goldLt}; text-shadow: 0 1px 8px rgb(0 0 0 / .6); @media (max-height: 640px), (max-width: 699px) { display: none; }`;

export default function StayHero() {
  const sectionRef = useRef(null);
  const itemsRef = useRef([]);
  const listRef = useRef(null);
  const lock = useRef(false);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const n = LODGINGS.length;

  const { moveTo } = useRibbon({ count: n, itemsRef, containerRef: listRef, onChange: setActive, reduced });
  const { scrollToIndex } = useStayScroll({ sectionRef, count: n, onIndex: (i) => { if (!lock.current) moveTo(i); } });

  // Scroll y tarjeta siempre van juntos: elegir una tarjeta lleva el scroll a su tramo.
  const select = useCallback((i) => {
    lock.current = true;
    moveTo(i);
    const unlock = () => { lock.current = false; };
    scrollToIndex(i, unlock);
    setTimeout(unlock, 2400); // seguro si el usuario interrumpe el desplazamiento
  }, [moveTo, scrollToIndex]);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // Parallax en capas: el fondo y el caballo se desplazan en sentidos opuestos (profundidad).
        const trig = { trigger: sectionRef.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 };
        gsap.fromTo('[data-parallax="bg"]', { yPercent: -2.5, scale: 1.06 }, { yPercent: 2.5, scale: 1.1, ease: 'none', scrollTrigger: trig });
        gsap.fromTo('[data-parallax="horse"]', { yPercent: 2.5 }, { yPercent: -2.5, ease: 'none', scrollTrigger: trig });
        gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: sectionRef.current, start: 'top 35%', once: true } })
          .from('[data-mask]', { yPercent: 115, duration: 1, stagger: 0.12 }, 0.2)
          .from('[data-fade]', { y: 18, autoAlpha: 0, duration: 0.8 }, 0.7)
          .from('[data-card]', { y: 60, autoAlpha: 0, duration: 0.9, stagger: 0.07 }, 0.6);
      });
      // Parallax sutil con el puntero: solo con mouse y sin movimiento reducido.
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)', () => {
        const stage = sectionRef.current;
        const bgX = gsap.quickTo(stage.querySelector('[data-parallax="bg"]'), 'x', { duration: 1, ease: 'power3' });
        const horseX = gsap.quickTo(stage.querySelector('[data-parallax="horse"]'), 'x', { duration: 1, ease: 'power3' });
        const move = (e) => { const nx = e.clientX / window.innerWidth - 0.5; bgX(nx * -14); horseX(nx * -34); };
        stage.addEventListener('pointermove', move, { passive: true });
        return () => stage.removeEventListener('pointermove', move);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <Section ref={sectionRef} style={{ '--span': `${n * STAY_STEP_SVH}svh` }} aria-label="Dónde dormir en Sotaquirá">
      <Stage>
        <SceneLayers lodgings={LODGINGS} active={active} reduced={reduced} />
        <NavSpace />
        <Intro>
          <Kicker data-fade>Posadas, fincas y glamping</Kicker>
          <Title>
            <Line><span data-mask style={{ display: 'block' }}>Quédate</span></Line>
            <Line><span data-mask style={{ display: 'block' }}>un poco <More>más</More></span></Line>
          </Title>
          <Sub data-fade>Descansa rodeado de la tranquilidad de nuestras montañas.</Sub>
          <Note data-fade>Alojamientos y fotos de la guía SITUR Sotaquirá · tarifas por confirmar</Note>
        </Intro>
        <StayDetail key={LODGINGS[active].id} lodging={LODGINGS[active]} />
        <LodgingRibbon lodgings={LODGINGS} active={active} onSelect={select} itemsRef={itemsRef} containerRef={listRef} />
        <ScrollRail sectionRef={sectionRef} />
      </Stage>
    </Section>
  );
}
