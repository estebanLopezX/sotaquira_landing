import { useRef } from 'react';
import styled from '@emotion/styled';
import { formatCop, priceLabel } from '../data';
import { RADIUS } from '../useRibbon';
import { ChevronLeft, ChevronRight, Pin } from '@/components/ui/Icons';
import { mq, posterType } from '@/styles/theme';

const Wrap = styled.div`
  grid-area: ribbon; position: relative; min-width: 0; display: grid; justify-items: center; gap: clamp(.3rem, 1.2svh, .7rem);
  /* Tarjeta vertical tipo postal (foto arriba, datos abajo). */
  --cw: min(46vw, 184px); --ch: calc(var(--cw) * 1.3);
  ${mq.tablet} { --ch: clamp(190px, 28svh, 280px); --cw: calc(var(--ch) * .8); }
  padding: .5rem 0 clamp(.6rem, 2.2svh, 1.4rem);
`;
const Stagepoint = styled.div`position: relative; width: 100%; perspective: 1700px; perspective-origin: 50% 30%;`;
const List = styled.ul`
  position: relative; height: calc(var(--ch) * 1.1); margin: 0; padding: 0; list-style: none; touch-action: pan-y; user-select: none;
  transform-style: preserve-3d; transform: translateZ(calc(var(--cw) * ${-RADIUS}));
  &:focus-visible { outline-offset: -4px; }
`;
/* Resplandor de "suelo" bajo el anillo (barato, sin box-reflect). */
const Floor = styled.div`position: absolute; left: 50%; bottom: -4px; width: min(70%, 760px); height: 34px; transform: translateX(-50%); pointer-events: none;
  background: radial-gradient(ellipse at center, rgb(243 235 218 / .2), transparent 68%); filter: blur(6px);`;
const Item = styled.li`position: absolute; left: 50%; top: 50%; width: var(--cw); height: var(--ch); backface-visibility: hidden; will-change: transform, opacity;`;
/* Postal crema: foto arriba; nombre en rótulo, ubicación, tarifa y botón mostaza (inspirado en tarjetas de hotel de guía de viaje). */
const Card = styled.button`
  position: relative; display: grid; grid-template-rows: minmax(0, 1fr) auto; width: 100%; height: 100%; padding: 7px; overflow: hidden;
  cursor: pointer; text-align: left; backface-visibility: hidden; border-radius: 22px;
  background: ${({ theme }) => theme.color.paperLt}; color: ${({ theme }) => theme.color.cocoa};
  border: ${({ active, theme }) => (active ? `2px solid ${theme.color.mustard}` : '1px solid rgb(74 52 38 / .14)')};
  box-shadow: ${({ active }) => (active ? '0 0 0 5px rgb(217 178 58 / .28), 0 26px 50px rgb(0 0 0 / .5)' : '0 16px 34px rgb(0 0 0 / .42)')};
  transition: border-color .4s, box-shadow .4s;
`;
const Photo = styled.span`position: relative; display: block; min-height: 0; overflow: hidden; border-radius: 16px; background: ${({ theme }) => theme.color.paperDk};
  img { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; }`;
const Dim = styled.span`position: absolute; inset: 0; z-index: 3; background: rgb(8 16 14); opacity: var(--dim, 0); pointer-events: none;`;
const Text = styled.span`display: grid; gap: .3rem; padding: .7rem .55rem .35rem;
  strong { ${({ theme }) => posterType(theme)} font-size: clamp(.98rem, 1.25vw, 1.2rem); line-height: 1.1; padding-top: .08em; color: ${({ theme }) => theme.color.cocoaDk};
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .loc { display: flex; align-items: center; gap: .3rem; font-size: .74rem; color: ${({ theme }) => theme.color.inkSoft}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .loc svg { flex: none; width: 13px; height: 13px; color: ${({ theme }) => theme.color.terracotta}; }
  .row { display: flex; align-items: center; justify-content: space-between; gap: .5rem; margin-top: .15rem; }
  em { font-style: normal; font-weight: 700; font-size: .8rem; white-space: nowrap; color: ${({ theme }) => theme.color.cocoa}; }
  em small { font-weight: 500; color: ${({ theme }) => theme.color.inkSoft}; }
  .cta { flex: none; padding: .38rem .8rem; border-radius: 999px; background: ${({ theme }) => theme.color.mustard}; color: ${({ theme }) => theme.color.cocoaDk};
    font: 800 .66rem ${({ theme }) => theme.font.poster}; letter-spacing: .08em; text-transform: uppercase; }
  @media (max-height: 700px) { .loc { display: none; } }
  @media (max-width: 699px) { .cta { display: none; } }`;
const Arrow = styled.button`
  position: absolute; z-index: 40; top: 50%; margin-top: -26px; display: none; place-items: center; width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
  color: ${({ theme }) => theme.color.goldLt}; background: rgb(16 28 25 / .55); border: 1.5px solid ${({ theme }) => theme.color.gold}; backdrop-filter: blur(6px);
  transition: background .3s, transform .3s;
  &:hover { background: rgb(201 162 39 / .22); transform: scale(1.06); }
  ${mq.tablet} { display: grid; }
`;
const Dots = styled.ol`display: flex; gap: .55rem; margin: 0; padding: 0; list-style: none; @media (max-height: 640px) { display: none; }`;
const Dot = styled.button`display: block; width: ${({ on }) => (on ? '10px' : '7px')}; height: ${({ on }) => (on ? '10px' : '7px')}; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
  background: ${({ on, theme }) => (on ? theme.color.gold : 'rgb(246 247 244 / .55)')}; box-shadow: ${({ on }) => (on ? '0 0 0 4px rgb(201 162 39 / .28)' : 'none')}; transition: all .35s;
  /* Zona táctil ampliada sin cambiar el tamaño visual */
  position: relative; &::before { content: ''; position: absolute; inset: -9px; }`;

export default function LodgingRibbon({ lodgings, active, onSelect, itemsRef, containerRef }) {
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
                <Photo><img src={l.image} alt="" loading="eager" decoding="async" draggable="false" style={{ objectPosition: l.position }} /></Photo>
                <Text>
                  <strong>{l.name}</strong>
                  <span className="loc"><Pin /> {l.type}</span>
                  <span className="row">
                    {l.price ? <em>${formatCop(l.price)} <small>/ noche</small></em> : <em><small>Tarifa por confirmar</small></em>}
                    <span className="cta" aria-hidden="true">Ver</span>
                  </span>
                </Text>
                <Dim aria-hidden="true" />
              </Card>
            </Item>
          ))}
        </List>
        <Arrow type="button" style={{ left: 'clamp(.8rem, 2vw, 2rem)' }} onClick={() => go(active - 1)} aria-label="Alojamiento anterior"><ChevronLeft /></Arrow>
        <Arrow type="button" style={{ right: 'clamp(.8rem, 2vw, 2rem)' }} onClick={() => go(active + 1)} aria-label="Alojamiento siguiente"><ChevronRight /></Arrow>
      </Stagepoint>
      <Dots aria-label="Paginación de alojamientos">
        {lodgings.map((l, i) => (
          <li key={l.id}><Dot type="button" on={i === active} onClick={() => i !== active && onSelect(i)} aria-label={`Ver ${l.name}`} aria-current={i === active ? 'true' : undefined} /></li>
        ))}
      </Dots>
    </Wrap>
  );
}
