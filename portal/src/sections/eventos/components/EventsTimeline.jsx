import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';

const Area = styled.div`
  grid-area: line; min-width: 0; overflow-x: auto; scrollbar-width: none; padding: 0 clamp(1rem, 4.5vw, 3.2rem) 0 clamp(.25rem, 1.5vw, 1.2rem);
  &::-webkit-scrollbar { display: none; }
`;
const Track = styled.ol`
  position: relative; height: 66px; min-width: calc(var(--n) * 4.6rem); --inset: clamp(1.8rem, 6.5%, 4.6rem);
  ${mq.tablet} { min-width: 0; }
`;
const pos = 'calc(var(--inset) + (100% - var(--inset) * 2) * var(--p))';
const Line = styled.li`position: absolute; left: 0; right: 0; top: 36px; height: 1px; background: rgb(246 247 244 / .5);`;
const Fill = styled.li`
  position: absolute; left: 0; top: 35px; height: 3px; border-radius: 3px; width: calc(var(--inset) + (100% - var(--inset) * 2) * var(--p));
  background: linear-gradient(90deg, rgb(201 162 39 / .2), ${({ theme }) => theme.color.gold}); transition: width .9s ${({ theme }) => theme.ease};
`;
const Tick = styled.li`position: absolute; top: 33px; left: ${pos}; width: 5px; height: 5px; margin-left: -2.5px; border-radius: 50%; background: rgb(246 247 244 / .6);`;
const Marker = styled.li`position: absolute; top: 0; bottom: 0; left: ${pos}; width: 4.4rem; margin-left: -2.2rem;`;
const Btn = styled.button`
  position: relative; display: flex; justify-content: center; align-items: flex-start; width: 100%; height: 100%; padding: 6px 0 0; background: none; border: 0; cursor: pointer; text-align: center;
  font-size: .72rem; letter-spacing: .1em; text-transform: uppercase; color: ${({ theme }) => theme.color.warm};
  transition: color .4s; text-shadow: 0 1px 8px rgb(0 0 0 / .7);
  &[aria-current='step'] { color: ${({ theme }) => theme.color.goldLt}; font-weight: 700; }
  &:hover { color: ${({ theme }) => theme.color.goldLt}; }
`;
const Dot = styled.span`
  position: absolute; pointer-events: none; left: 50%; top: 36px; width: 9px; height: 9px; border-radius: 50%; transform: translate(-50%, -50%);
  background: ${({ theme }) => theme.color.warm}; transition: background .4s;
  [data-past='true'] > & { background: ${({ theme }) => theme.color.gold}; }
`;
const Knob = styled.li`
  position: absolute; z-index: 2; top: 36px; left: ${pos}; width: 18px; height: 18px; margin: -9px 0 0 -9px; border-radius: 50%; pointer-events: none;
  background: ${({ theme }) => theme.color.gold}; border: 2px solid ${({ theme }) => theme.color.goldLt}; box-shadow: 0 0 0 5px rgb(201 162 39 / .3);
  transition: left .9s ${({ theme }) => theme.ease};
`;

export default function EventsTimeline({ events, active, onSelect }) {
  const area = useRef(null);
  const n = events.length;
  const at = (i) => (n > 1 ? i / (n - 1) : 0.5);

  // En pantallas angostas, mantiene visible el mes activo.
  useEffect(() => {
    const el = area.current?.querySelector('[aria-current="step"]');
    if (!el) return;
    const a = area.current;
    a.scrollTo({ left: el.parentElement.offsetLeft + el.offsetWidth / 2 - a.clientWidth / 2, behavior: 'smooth' });
  }, [active]);

  return (
    <Area ref={area}>
      <Track style={{ '--n': n }} aria-label="Línea de tiempo anual de eventos">
        <Line aria-hidden="true" />
        <Fill aria-hidden="true" style={{ '--p': at(active) }} />
        {events.slice(0, -1).map((e, i) => <Tick key={`t-${e.id}`} aria-hidden="true" style={{ '--p': (i + 0.5) / (n - 1) }} />)}
        {events.map((e, i) => (
          <Marker key={e.id} style={{ '--p': at(i) }} data-past={i < active}>
            <Btn type="button" onClick={() => onSelect(i)} aria-current={i === active ? 'step' : undefined} aria-label={`${e.month}: ${e.name}`}>
              {e.month}
            </Btn>
            <Dot aria-hidden="true" />
          </Marker>
        ))}
        <Knob aria-hidden="true" style={{ '--p': at(active) }} />
      </Track>
    </Area>
  );
}
