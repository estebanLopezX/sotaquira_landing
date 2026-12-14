import { useRef } from 'react';
import styled from '@emotion/styled';
import { formatCop, priceLabel } from '../data';
import { RADIUS } from '../useRibbon';
import { ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import { mq } from '@/styles/theme';

const Wrap = styled.div`
  grid-area: ribbon; position: relative; min-width: 0; display: grid; justify-items: center; gap: clamp(.3rem, 1.2svh, .7rem);
  --cw: min(66vw, 270px); --ch: calc(var(--cw) * .7);
  ${mq.tablet} { --ch: clamp(104px, 16.5svh, 176px); --cw: calc(var(--ch) * 1.9); }
  padding: .5rem 0 clamp(.5rem, 1.6svh, 1.1rem);
`;
const Stagepoint = styled.div`position: relative; width: 100%; perspective: 1700px; perspective-origin: 50% 30%;`;
const List = styled.ul`
  position: relative; height: calc(var(--ch) * 1.1); margin: 0; padding: 0; list-style: none; touch-action: pan-y; user-select: none;
  transform-style: preserve-3d; transform: translateZ(calc(var(--cw) * ${-RADIUS}));
  &:focus-visible { outline-offset: -4px; }
`;
/* Resplandor de "suelo" bajo el anillo (barato, sin box-reflect). */
const Floor = styled.div`position: absolute; left: 50%; bottom: -4px; width: min(70%, 760px); height: 34px; transform: translateX(-50%); pointer-events: none;
  background: radial-gradient(ellipse at center, rgb(240 215 124 / .22), transparent 68%); filter: blur(6px);`;
const Item = styled.li`position: absolute; left: 50%; top: 50%; width: var(--cw); height: var(--ch); backface-visibility: hidden; will-change: transform, opacity;`;
const Card = styled.button`
  position: relative; display: block; width: 100%; height: 100%; padding: 0; overflow: hidden; cursor: pointer; text-align: left; backface-visibility: hidden;
  border-radius: 20px; background: ${({ theme }) => theme.color.paramo};
  border: ${({ active }) => (active ? '2px solid #E2BE45' : '1px solid rgb(246 247 244 / .28)')};
  box-shadow: ${({ active }) => (active ? '0 0 0 4px rgb(201 162 39 / .22), 0 22px 44px rgb(0 0 0 / .55)' : '0 14px 30px rgb(0 0 0 / .45)')};
  transition: border-color .4s, box-shadow .4s;
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }
  &::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgb(8 16 14 / .92) 0%, rgb(8 16 14 / .25) 55%, transparent 100%); }
`;
const Dim = styled.span`position: absolute; inset: 0; z-index: 3; background: rgb(8 16 14); opacity: var(--dim, 0); pointer-events: none;`;
const Text = styled.span`position: absolute; z-index: 2; left: 1rem; right: 1rem; bottom: .85rem; display: grid; gap: .15rem;
  .ej { justify-self: start; margin-bottom: .2rem; padding: .05rem .45rem; border-radius: 999px; border: 1px dashed rgb(246 247 244 / .7); font-size: .58rem; font-weight: 700; letter-spacing: .1em; text-transform: uppercase; }
  strong { font: clamp(.9rem, 1.15vw, 1.05rem)/1.15 ${({ theme }) => theme.font.serif}; font-weight: 400; color: #FFFFFF; text-shadow: 0 1px 2px rgb(0 0 0 / .9), 0 2px 10px rgb(0 0 0 / .8); }
  em { font-style: normal; font-weight: 700; font-size: clamp(.85rem, 1.1vw, 1rem); color: ${({ theme }) => theme.color.goldLt}; }
  em small { font-size: .7em; font-weight: 600; color: #FFFFFF; text-shadow: 0 1px 6px rgb(0 0 0 / .9); }`;
const Arrow = styled.button`
  position: absolute; z-index: 40; top: 50%; margin-top: -26px; display: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
  color: ${({ theme }) => theme.color.goldLt}; background: rgb(16 28 25 / .55); border: 1.5px solid ${({ theme }) => theme.color.gold}; backdrop-filter: blur(6px);
  transition: background .3s, transform .3s;
  &:hover { background: rgb(201 162 39 / .22); transform: scale(1.06); }
  ${mq.tablet} { display: grid; }
`;
const Dots = styled.ol`display: flex; gap: .55rem; margin: 0; padding: 0; list-style: none; @media (max-height: 640px) { display: none; }`;
/* Fila de controles bajo el anillo: puntos + «Ver todos los alojamientos». */
const ControlsRow = styled.div`display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: .5rem 1.4rem; padding-inline: 1rem;
  /* Márgenes negativos: el botón no agrega alto a la fila (la ficha y el título no se mueven). */
  > button { min-height: 40px; padding-block: .4rem; margin-block: -15px; }
  @media (max-height: 640px) { > button { margin-block: 0; } }`;
const Dot = styled.button`display: block; width: ${({ on }) => (on ? '10px' : '7px')}; height: ${({ on }) => (on ? '10px' : '7px')}; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
  background: ${({ on, theme }) => (on ? theme.color.gold : 'rgb(246 247 244 / .55)')}; box-shadow: ${({ on }) => (on ? '0 0 0 4px rgb(201 162 39 / .28)' : 'none')}; transition: all .35s;
  /* Zona táctil ampliada sin cambiar el tamaño visual */
  position: relative; &::before { content: ''; position: absolute; inset: -9px; }`;

export default function LodgingRibbon({ lodgings, active, onSelect, itemsRef, containerRef, actions }) {
  const drag = useRef({ x: 0, moved: false });
  const n = lodgings.length;
  const go = (i) => onSelect(((i % n) + n) % n);

  const onPointerDown = (e) => { drag.current = { x: e.clientX, moved: false }; };
  const onPointerUp = (e) => {
    const dx = e.clientX - drag.current.x;
    if (Math.abs(dx) > 40) { drag.current.moved = true; go(active + (dx < 0 ? 1 : -1)); }
  };
  const onKeyDown = (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(active + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(active - 1); }
  };

  return (
    <Wrap>
      <Stagepoint>
        <Floor aria-hidden="true" />
        <List ref={containerRef} aria-label="Alojamientos disponibles" onPointerDown={onPointerDown} onPointerUp={onPointerUp} onKeyDown={onKeyDown}>
          {lodgings.map((l, i) => (
            <Item key={l.id} ref={(el) => { itemsRef.current[i] = el; }}>
              <Card type="button" active={i === active} aria-current={i === active ? 'true' : undefined}
                aria-label={`${l.name}, ${l.type}, ${priceLabel(l)}`} data-card
                onClick={() => { if (!drag.current.moved && i !== active) onSelect(i); drag.current.moved = false; }}>
                <img src={l.image} alt="" loading="eager" decoding="async" draggable="false" style={{ objectPosition: l.position }} />
                <Text>{l.sample && <span className="ej">Ejemplo</span>}<strong>{l.name}</strong>
                  {l.price ? <em>${formatCop(l.price)} <small>COP</small> / noche</em> : <em><small>{l.type}</small></em>}</Text>
                <Dim aria-hidden="true" />
              </Card>
            </Item>
          ))}
        </List>
        <Arrow type="button" style={{ left: 'clamp(.8rem, 2vw, 2rem)' }} onClick={() => go(active - 1)} aria-label="Alojamiento anterior"><ChevronLeft /></Arrow>
        <Arrow type="button" style={{ right: 'clamp(.8rem, 2vw, 2rem)' }} onClick={() => go(active + 1)} aria-label="Alojamiento siguiente"><ChevronRight /></Arrow>
      </Stagepoint>
      <ControlsRow>
      <Dots aria-label="Paginación de alojamientos">
        {lodgings.map((l, i) => (
          <li key={l.id}><Dot type="button" on={i === active} onClick={() => i !== active && onSelect(i)} aria-label={`Ver ${l.name}`} aria-current={i === active ? 'true' : undefined} /></li>
        ))}
      </Dots>
      {actions}
      </ControlsRow>
    </Wrap>
  );
}
