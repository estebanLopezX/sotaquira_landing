import { forwardRef, useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { isReducedMotion } from '@/hooks/useReducedMotion';

/*
 * Línea de tiempo de doce meses. El trazo dorado avanza con el scroll (variable --fill, escrita
 * directamente desde el ScrollTrigger); el marcador salta al mes activo y lo resalta con un pulso breve.
 * En pantallas angostas la línea se desplaza horizontalmente para mantener visible el mes activo.
 */
const Area = styled.div`
  grid-area: line; min-width: 0; overflow-x: auto; scrollbar-width: none; overscroll-behavior-x: contain;
  padding: 0 clamp(1rem, 4.5vw, 3.2rem) 0 clamp(.25rem, 1.5vw, 1.2rem);
  -webkit-mask-image: linear-gradient(90deg, transparent, #000 1.2rem, #000 calc(100% - 1.2rem), transparent);
  mask-image: linear-gradient(90deg, transparent, #000 1.2rem, #000 calc(100% - 1.2rem), transparent);
  &::-webkit-scrollbar { display: none; }
  ${mq.desktop} { -webkit-mask-image: none; mask-image: none; }
`;
const Track = styled.ol`
  position: relative; height: 66px; min-width: calc(var(--n) * 3.6rem); --inset: clamp(1.6rem, 4%, 3rem); --fill: 0;
  ${mq.desktop} { min-width: 0; }
`;
const pos = 'calc(var(--inset) + (100% - var(--inset) * 2) * var(--p))';
const Line = styled.li`position: absolute; left: 0; right: 0; top: 36px; height: 1px; background: rgb(246 247 244 / .5);`;
const Fill = styled.li`
  position: absolute; left: 0; top: 35px; height: 3px; border-radius: 3px; width: calc(var(--inset) + (100% - var(--inset) * 2) * var(--fill));
  background: linear-gradient(90deg, rgb(201 162 39 / .2), ${({ theme }) => theme.color.gold}); box-shadow: 0 0 10px rgb(240 215 124 / .35);
`;
const Marker = styled.li`position: absolute; top: 0; bottom: 0; left: ${pos}; width: 3.4rem; margin-left: -1.7rem;`;
const Btn = styled.button`
  position: relative; display: flex; justify-content: center; align-items: flex-start; width: 100%; height: 100%; padding: 6px 0 0; background: none; border: 0; cursor: pointer; text-align: center;
  font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: ${({ theme }) => theme.color.warm};
  transition: color .4s; text-shadow: 0 1px 8px rgb(0 0 0 / .7);
  &[aria-current='step'] { color: ${({ theme }) => theme.color.goldLt}; font-weight: 700; }
  &:hover { color: ${({ theme }) => theme.color.goldLt}; }
  &:focus-visible { outline-offset: -2px; border-radius: 8px; }
`;
const Dot = styled.span`
  position: absolute; pointer-events: none; left: 50%; top: 36px; width: 7px; height: 7px; border-radius: 50%; transform: translate(-50%, -50%);
  background: rgb(246 247 244 / .75); transition: background .4s;
  [data-past='true'] > & { background: ${({ theme }) => theme.color.gold}; }
  /* Meses con un evento registrado: punto con aro dorado. */
  [data-event='true'] > & { width: 10px; height: 10px; background: ${({ theme }) => theme.color.warm}; box-shadow: 0 0 0 2px ${({ theme }) => theme.color.gold}; }
  [data-event='true'][data-past='true'] > & { background: ${({ theme }) => theme.color.gold}; }
`;
const Pulse = styled.span`
  position: absolute; pointer-events: none; left: 50%; top: 36px; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%;
  border: 2px solid ${({ theme }) => theme.color.goldLt}; opacity: 0;
  animation: pulsoMes .9s ${({ theme }) => theme.ease} both;
  @keyframes pulsoMes { 0% { transform: scale(1); opacity: .9; } 100% { transform: scale(2.6); opacity: 0; } }
  ${mq.reduce} { display: none; }
  html[data-movimiento='reducido'] & { display: none; }
`;
const Knob = styled.li`
  position: absolute; z-index: 2; top: 36px; left: ${pos}; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; pointer-events: none;
  background: ${({ theme }) => theme.color.gold}; border: 2px solid ${({ theme }) => theme.color.goldLt}; box-shadow: 0 0 0 5px rgb(201 162 39 / .3);
  transition: left .6s ${({ theme }) => theme.ease};
`;

const EventsTimeline = forwardRef(function EventsTimeline({ events, active, onSelect }, trackRef) {
  const area = useRef(null);
  const n = events.length;
  const at = (i) => (n > 1 ? i / (n - 1) : 0.5);

  // En pantallas angostas, mantiene visible (centrado) el mes activo.
  useEffect(() => {
    const a = area.current;
    const el = a?.querySelector('[aria-current="step"]');
    if (!el || a.scrollWidth <= a.clientWidth) return;
    const marker = el.parentElement;
    a.scrollTo({ left: marker.offsetLeft + marker.offsetWidth / 2 - a.clientWidth / 2, behavior: isReducedMotion() ? 'auto' : 'smooth' });
  }, [active]);

  // Flechas izquierda/derecha, Inicio y Fin dentro de la línea de tiempo.
  const onKeyDown = (e) => {
    const map = { ArrowRight: active + 1, ArrowLeft: active - 1, Home: 0, End: n - 1 };
    if (!(e.key in map)) return;
    e.preventDefault();
    const i = Math.max(0, Math.min(n - 1, map[e.key]));
    onSelect(i);
    area.current?.querySelectorAll('button')[i]?.focus({ preventScroll: true });
  };

  return (
    <Area ref={area}>
      <Track ref={trackRef} style={{ '--n': n }} aria-label="Línea de tiempo de eventos, de enero a diciembre" onKeyDown={onKeyDown}>
        <Line aria-hidden="true" />
        <Fill aria-hidden="true" />
        {events.map((e, i) => (
          <Marker key={e.id} style={{ '--p': at(i) }} data-past={i < active} data-event={e.registered}>
            <Btn type="button" onClick={() => onSelect(i)} aria-current={i === active ? 'step' : undefined}
              aria-label={`${e.month}: ${e.name}${e.dateLabel ? `, ${e.dateLabel}` : ''}`} tabIndex={i === active ? 0 : -1}>
              {e.short}
            </Btn>
            <Dot aria-hidden="true" />
            {i === active && <Pulse key={`p-${active}`} aria-hidden="true" />}
          </Marker>
        ))}
        <Knob aria-hidden="true" style={{ '--p': at(active) }} />
      </Track>
    </Area>
  );
});

export default EventsTimeline;
