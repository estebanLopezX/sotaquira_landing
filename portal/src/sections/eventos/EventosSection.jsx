import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import styled from '@emotion/styled';
import gsap from 'gsap';
import { EVENTS, nextRegistered } from './data';
import { SPAN_SVH } from './layout';
import { useEventsScroll } from './useEventsScroll';
import { mq } from '@/styles/theme';
import NavSpace from '@/components/ui/NavSpace';
import BackgroundStage from './components/BackgroundStage';
import HeroTitle from './components/HeroTitle';
import HorseMascot from './components/HorseMascot';
import EventsTimeline from './components/EventsTimeline';
import PhotoStrip from './components/PhotoStrip';
import EventDetails from './components/EventDetails';
import NextEventCard from './components/NextEventCard';

const Section = styled.section`
  position: relative; height: calc(100vh + var(--span)); height: calc(100svh + var(--span));
`;
/* Móvil: una columna con la cabeza del caballo junto al título. Tablet+: caballo a la izquierda, contenido a la derecha. */
const Stage = styled.div`
  position: sticky; top: 0; height: 100vh; height: 100svh; overflow: hidden; isolation: isolate;
  --col: clamp(250px, 30vw, 500px);
  display: grid; grid-template-columns: minmax(0, 1fr) 34%; grid-template-rows: auto auto auto minmax(0, 1fr) auto;
  grid-template-areas: 'nav nav' 'title horse' 'line line' 'bottom bottom' 'thumbs thumbs';
  ${mq.tablet} {
    grid-template-columns: var(--col) minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto auto;
    grid-template-areas: 'nav nav' 'horse title' 'horse line' 'thumbs bottom';
  }
`;
const Bottom = styled.div`
  grid-area: bottom; min-width: 0; display: flex; flex-direction: column; justify-content: flex-start; gap: 1rem;
  padding: .8rem clamp(1rem, 4.5vw, 3.2rem) clamp(.8rem, 3svh, 2rem) clamp(1rem, 2vw, 1.6rem);
  ${mq.tablet} { justify-content: flex-end; padding-bottom: clamp(1rem, 4svh, 2.5rem); }
  ${mq.desktop} { flex-direction: row; align-items: flex-end; justify-content: space-between; gap: 2rem; }
  & > .next { width: 100%; ${mq.desktop} { width: clamp(290px, 32%, 400px); flex: none; } }
`;
const Info = styled.div`min-width: 0; flex: none; ${mq.desktop} { flex: 1; }`;


export default function EventsHero() {
  const sectionRef = useRef(null);
  const timelineRef = useRef(null);
  // Mes elegido en la línea de tiempo mientras el scroll viaja hasta él (evita recorrer los meses intermedios).
  const [pending, setPending] = useState(null);
  const pendingTimer = useRef(0);

  const onProgress = useCallback((p) => timelineRef.current?.style.setProperty('--fill', p.toFixed(4)), []);
  const { scrollIndex, scrollToIndex } = useEventsScroll({ sectionRef, count: EVENTS.length, onProgress });
  const active = pending ?? scrollIndex;
  const event = EVENTS[active];
  const nextIdx = nextRegistered(active);

  const [photo, setPhoto] = useState({ id: event.id, idx: 0 });
  const photoIdx = photo.id === event.id ? photo.idx : 0;
  const allPhotos = useMemo(() => [...new Map(EVENTS.flatMap((e) => e.photos).map((p) => [p.src, p])).values()], []);

  const release = useCallback(() => { clearTimeout(pendingTimer.current); setPending(null); }, []);
  const select = useCallback((i) => {
    if (i === active && pending === null) return;
    setPending(i);
    clearTimeout(pendingTimer.current);
    pendingTimer.current = setTimeout(release, 2600); // seguro si el desplazamiento se interrumpe
    scrollToIndex(i, release);
  }, [active, pending, scrollToIndex, release]);

  // Si la persona vuelve a desplazarse durante el viaje, manda su scroll.
  useEffect(() => {
    if (pending === null) return undefined;
    const keys = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', 'Home', 'End', ' ']);
    const onWheel = () => release();
    const onKey = (e) => keys.has(e.key) && release();
    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onWheel, { passive: true });
    window.addEventListener('keydown', onKey);
    return () => { window.removeEventListener('wheel', onWheel); window.removeEventListener('touchstart', onWheel); window.removeEventListener('keydown', onKey); };
  }, [pending, release]);
  useEffect(() => () => clearTimeout(pendingTimer.current), []);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      gsap.matchMedia().add('(prefers-reduced-motion: no-preference)', () => {
        // La entrada se dispara al llegar a la sección (se monta antes, fuera de pantalla).
        gsap.timeline({ defaults: { ease: 'power3.out' }, scrollTrigger: { trigger: sectionRef.current, start: 'top 35%', once: true } })
          .from('[data-anim="horse"] img', { x: -60, autoAlpha: 0, duration: 1.2 }, 0.1)
          .from('[data-mask]', { yPercent: 115, duration: 1, stagger: 0.12 }, 0.3)
          .from('[data-fade]', { y: 18, autoAlpha: 0, duration: 0.8, stagger: 0.12 }, 0.8);
      });
    }, sectionRef);
    return () => ctx.revert();
  }, []);

  return (
    <Section ref={sectionRef} style={{ '--span': `${SPAN_SVH}svh` }} aria-label="Eventos de Sotaquirá">
      <Stage>
        <BackgroundStage photos={allPhotos} activeSrc={event.photos[photoIdx].src} />
        <NavSpace />
        <HeroTitle />
        <HorseMascot />
        <EventsTimeline ref={timelineRef} events={EVENTS} active={active} onSelect={select} />
        <PhotoStrip key={event.id} photos={event.photos} activeIdx={photoIdx} onSelect={(idx) => setPhoto({ id: event.id, idx })} />
        <Bottom>
          <Info aria-live="polite"><EventDetails key={event.id} event={event} /></Info>
          <div className="next">
            <NextEventCard next={nextIdx >= 0 ? EVENTS[nextIdx] : null} onGo={() => select(nextIdx >= 0 ? nextIdx : 0)} />
          </div>
        </Bottom>
      </Stage>
    </Section>
  );
}
