import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { LODGINGS, FEATURED_LODGINGS, STAY_STEP_SVH } from './data';
import { AMENITIES } from './components/amenities';
import { useStayScroll } from './useStayScroll';
import { useRibbon } from './useRibbon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import NavSpace from '@/components/ui/NavSpace';
import StayDetail from './components/StayDetail';
import LodgingRibbon from './components/LodgingRibbon';
import ScrollRail from './components/ScrollRail';
import SceneLayers from './components/SceneLayers';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { Building, Pin } from '@/components/ui/Icons';

gsap.registerPlugin(ScrollTrigger);

const Section = styled.section`position: relative; height: calc(100vh + var(--span)); height: calc(100svh + var(--span));`;
const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto auto minmax(0, 1fr) auto auto auto;
  grid-template-areas: 'nav' 'intro' '.' 'detail' 'all' 'ribbon'; row-gap: clamp(.3rem, 1.4svh, 1rem);
`;
/* Fila propia para «Ver todos los alojamientos», sobre la tira y alineada con el borde izquierdo de la ficha. */
const AllRow = styled.div`grid-area: all; display: flex; padding: 4px clamp(1rem, 4.6vw, 4rem) 0;`;
/* «Ver todos los alojamientos»: el listado ocupa el área del carrusel y de la ficha, bajo el encabezado. */
const DirectoryArea = styled.div`
  grid-row: 3 / -1; grid-column: 1; min-height: 0; display: flex; flex-direction: column; justify-content: flex-start;
  padding: 0 clamp(1rem, 4.6vw, 4rem) clamp(.8rem, 3svh, 1.8rem);
  @media (min-width: 1024px) { width: min(100%, 1280px); }
`;
const Intro = styled.div`grid-area: intro; padding: clamp(.5rem, 2svh, 1.6rem) clamp(1rem, 4.6vw, 4rem) 0; max-width: 100%;`;
const Title = styled.h2`font: clamp(2.4rem, min(7.2vw, 7.2svh), 5.9rem)/1.02 ${({ theme }) => theme.font.serif}; font-weight: 400; color: #FFFFFF; text-shadow: 0 4px 24px rgb(0 0 0 / .45);
  [data-list='true'] & { font-size: clamp(1.9rem, min(4.4vw, 6svh), 3.6rem); transition: font-size .4s; }
  [data-list='true'] & > span { display: inline-block; vertical-align: top; margin-right: .26em; }
  /* Teléfonos bajos: título en una línea más pequeña para que la ficha no lo tape. */
  @media (max-width: 699px) and (max-height: 700px) { font-size: 1.9rem; > span { display: inline-block; vertical-align: top; margin-right: .26em; } }`;
const Line = styled.span`display: block; overflow: hidden; padding-bottom: .12em; margin-bottom: -.12em;`;
const More = styled.em`font-family: 'Playfair Display', ${({ theme }) => theme.font.serif}; font-weight: 700; font-style: italic;
  background: linear-gradient(180deg, #F6DE8A, #C9A227 90%); -webkit-background-clip: text; background-clip: text; color: transparent;`;
const Sub = styled.p`margin-top: clamp(.5rem, 1.6svh, 1rem); max-width: 34ch; @media (min-width: 1024px) { max-width: 52ch; } font-size: clamp(1rem, min(1.9vw, 3.2svh), 1.6rem);
  @media (max-aspect-ratio: 1/1) { max-width: 23ch; } line-height: 1.35; color: #FFFFFF; text-shadow: 0 2px 14px rgb(0 0 0 / .6);
  [data-list='true'] & { display: none; }
  @media (max-width: 699px) and (max-height: 700px) { display: none; }
  @media (min-width: 700px) and (max-height: 740px) { display: none; }`;

const Note = styled.p`margin-top: .5rem; font-size: .78rem; font-weight: 500; letter-spacing: .04em; color: #FFFFFF; text-shadow: 0 1px 3px rgb(0 0 0 / .9), 0 1px 10px rgb(0 0 0 / .7); @media (max-height: 800px), (max-width: 699px) { display: none; } [data-list='true'] & { display: none; }`;

/** Datos del listado: nombre, tipo y hasta dos servicios distintivos (solo los que existen). */
const PLACES = LODGINGS.map((l) => ({
  id: l.id, name: l.name, photo: l.image, position: l.position, kicker: l.type, raw: l,
  facts: [
    l.type && { icon: <Building size={14} />, text: l.type },
    ...(l.amenities || []).slice(0, 2).filter((k) => AMENITIES[k]).map((k) => ({ icon: AMENITIES[k].icon, text: AMENITIES[k].label })),
  ].filter(Boolean),
}));

function LodgingDetail({ raw: l }) {
  return (
    <>
      {l.location && <p style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.92rem' }}><Pin size={16} />{l.location}</p>}
      {l.summary && <p className="desc">{l.summary}</p>}
      {l.amenities?.length > 0 && (
        <ul className="chips" aria-label="Servicios">
          {l.amenities.filter((k) => AMENITIES[k]).map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
        </ul>
      )}
      <p className="note">Fuente: guía SITUR Sotaquirá · Tarifa por confirmar con el alojamiento.</p>
    </>
  );
}

export default function StayHero() {
  const sectionRef = useRef(null);
  const itemsRef = useRef([]);
  const listRef = useRef(null);
  const lock = useRef(false);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [list, setList] = useState(false);
  const [preview, setPreview] = useState(null);
  const [initial, setInitial] = useState(null);
  const saved = useRef(0);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const opener = useRef(null);
  const n = FEATURED_LODGINGS.length;
  const bgIndex = Math.max(0, LODGINGS.findIndex((l) => l.id === ((list && preview) || FEATURED_LODGINGS[active].id)));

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

  // Principal: ficha del alojamiento que se muestra. Secundaria: listado completo. Ambas dentro de la sección.
  const openPanel = (id, from) => { saved.current = active; opener.current = from; setInitial(id); setList(true); };
  // «Volver al recorrido»: conserva la tarjeta que se estaba viendo y devuelve el foco al botón que abrió el panel.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) select(saved.current);
    requestAnimationFrame(() => opener.current?.current?.focus({ preventScroll: true }));
  }, [active, select]);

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
  }, []);

  return (
    <Section ref={sectionRef} style={{ '--span': `${n * STAY_STEP_SVH}svh` }} aria-label="Dónde dormir en Sotaquirá">
      <Stage data-list={list}>
        <SceneLayers lodgings={LODGINGS} active={bgIndex} reduced={reduced} />
        <NavSpace />
        <Intro>
          <Title>
            <Line><span data-mask style={{ display: 'block' }}>Quédate</span></Line>
            <Line><span data-mask style={{ display: 'block' }}>un poco <More>más</More></span></Line>
          </Title>
          <Sub data-fade>Descansa rodeado de la tranquilidad de nuestras montañas.</Sub>
          <Note data-fade>Alojamientos y fotos de la guía SITUR Sotaquirá · tarifas por confirmar</Note>
        </Intro>
        {list ? (
          <DirectoryArea>
            <PlaceDirectory
              id="dormir-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} alojamientos`} title="Todos los alojamientos"
              items={PLACES} renderDetail={LodgingDetail} onClose={closeList} onPreview={setPreview} initialId={initial}
            />
          </DirectoryArea>
        ) : (
          <StayDetail key={FEATURED_LODGINGS[active].id} lodging={FEATURED_LODGINGS[active]}
            openRef={openBtn} onOpen={() => openPanel(FEATURED_LODGINGS[active].id, openBtn)} />
        )}
        {/* El anillo sigue montado (oculto) mientras se ve el listado: conserva su giro y sus medidas. */}
        <div style={{ display: list ? 'none' : 'contents' }}>
          <AllRow>
            <SeeAllButton ref={allBtn} type="button" onClick={() => openPanel(null, allBtn)}><SeeAllIcon size={18} />Ver todos los alojamientos</SeeAllButton>
          </AllRow>
          <LodgingRibbon lodgings={FEATURED_LODGINGS} active={active} onSelect={select} itemsRef={itemsRef} containerRef={listRef} />
        </div>
        <ScrollRail sectionRef={sectionRef} />
      </Stage>
    </Section>
  );
}
