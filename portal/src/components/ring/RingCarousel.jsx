import { useRef } from 'react';
import styled from '@emotion/styled';
import { RADIUS } from './useRibbon';
import { ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import { mq } from '@/styles/theme';
import { imgResp } from '@/lib/fotosPrueba';

const Wrap = styled.div`
  grid-area: ribbon; position: relative; min-width: 0; display: grid; justify-items: center; gap: clamp(.3rem, 1.2svh, .7rem);
  --cw: min(58vw, 250px); --ch: calc(var(--cw) * .7);
  ${mq.tablet} { --ch: clamp(92px, 13.5svh, 170px); --cw: calc(var(--ch) * 1.9); }
  padding: .3rem 0 0;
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
  &::after { content: ''; position: absolute; inset: 0; background: linear-gradient(0deg, rgb(var(--tint, 8 16 14) / .92) 0%, rgb(var(--tint, 8 16 14) / .25) 55%, transparent 100%); }
`;
const Dim = styled.span`position: absolute; inset: 0; z-index: 3; background: rgb(var(--tint, 8 16 14)); opacity: var(--dim, 0); pointer-events: none;`;
const Text = styled.span`position: absolute; z-index: 2; left: 1rem; right: 1rem; bottom: .85rem; display: grid; gap: .15rem;
  strong { font: clamp(.9rem, 1.15vw, 1.05rem)/1.15 ${({ theme }) => theme.font.serif}; font-weight: 400; color: #FFFFFF; text-shadow: 0 1px 2px rgb(0 0 0 / .9), 0 2px 10px rgb(0 0 0 / .8); }
  em { font-style: normal; font-weight: 700; font-size: clamp(.85rem, 1.1vw, 1rem); color: ${({ theme }) => theme.color.goldLt}; }
  em small { font-size: .7em; font-weight: 600; color: #FFFFFF; text-shadow: 0 1px 6px rgb(0 0 0 / .9); }`;
/* Flechas: en tableta y escritorio, a los lados de la tira (cerca de sus extremos); en móvil, junto a los puntos. */
const Arrow = styled.button`
  display: grid; place-items: center; flex: none; width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
  color: ${({ theme }) => theme.color.goldLt}; background: rgb(16 28 25 / .55); border: 1.5px solid ${({ theme }) => theme.color.gold}; backdrop-filter: blur(6px);
  transition: background .3s, transform .3s;
  &:hover { background: rgb(201 162 39 / .22); transform: scale(1.06); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 3px; }
`;
const SideArrow = styled(Arrow)`
  display: none; position: absolute; z-index: 40; top: 50%; margin-top: -22px;
  ${mq.tablet} { display: grid; }
`;
const MobileArrow = styled(Arrow)`${mq.tablet} { display: none; }`;
const Pager = styled.div`display: flex; align-items: center; justify-content: center; gap: .5rem; padding-bottom: clamp(.4rem, 1.6svh, 1rem);`;
/* Puntos centrados bajo la tira. Cada punto tiene un área táctil de 44 × 44 px. */
const Dots = styled.ol`display: flex; margin: 0; padding: 0; list-style: none;
  li { display: grid; place-items: center; width: 32px; height: 44px; }`;
const Dot = styled.button`display: block; width: ${({ on }) => (on ? '10px' : '7px')}; height: ${({ on }) => (on ? '10px' : '7px')}; padding: 0; border: 0; border-radius: 50%; cursor: pointer;
  background: ${({ on, theme }) => (on ? theme.color.gold : 'rgb(246 247 244 / .55)')}; box-shadow: ${({ on }) => (on ? '0 0 0 4px rgb(201 162 39 / .28)' : 'none')}; transition: all .35s;
  position: relative; &::before { content: ''; position: absolute; left: 50%; top: 50%; width: 44px; height: 44px; transform: translate(-50%, -50%); }
  &:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 4px; }`;

/*
 * Carrusel en anillo 3D compartido por Dónde dormir y Gastronomía (antes LodgingRibbon de Dónde dormir).
 * Cada sección pasa sus tarjetas ({ id, name, image, position; cardName opcional: nombre corto en la tarjeta }), el texto inferior de cada tarjeta (`caption`),
 * la etiqueta accesible (`describe`) y los nombres de los controles (`labels`).
 * Teclado: flechas izquierda/derecha sobre el anillo. Táctil: deslizar con el dedo. Color de sombras: --tint.
 */
export default function RingCarousel({ items, active, onSelect, itemsRef, containerRef, caption, describe, labels }) {
  const drag = useRef({ x: 0, moved: false });
  const n = items.length;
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
        <List ref={containerRef} aria-label={labels.list} onPointerDown={onPointerDown} onPointerUp={onPointerUp} onKeyDown={onKeyDown}>
          {items.map((l, i) => (
            <Item key={l.id} ref={(el) => { itemsRef.current[i] = el; }}>
              <Card type="button" active={i === active} aria-current={i === active ? 'true' : undefined}
                aria-label={describe(l)} data-card
                onClick={() => { if (!drag.current.moved && i !== active) onSelect(i); drag.current.moved = false; }}>
                <img src={l.image} {...imgResp(l.image, '(max-width: 700px) 72vw, 440px')} alt="" loading="eager" decoding="async" draggable="false" style={{ objectPosition: l.position }} />
                <Text><strong>{l.cardName || l.name}</strong>{caption(l)}</Text>
                <Dim aria-hidden="true" />
              </Card>
            </Item>
          ))}
        </List>
        {/* La tira visible mide unas 2,8 tarjetas: las flechas quedan justo afuera de sus extremos. */}
        <SideArrow type="button" style={{ left: 'max(.8rem, calc(50% - var(--cw) * 1.42 - 60px))' }} onClick={() => go(active - 1)} aria-label={labels.prev}><ChevronLeft /></SideArrow>
        <SideArrow type="button" style={{ right: 'max(.8rem, calc(50% - var(--cw) * 1.42 - 60px))' }} onClick={() => go(active + 1)} aria-label={labels.next}><ChevronRight /></SideArrow>
      </Stagepoint>
      <Pager>
      <MobileArrow type="button" onClick={() => go(active - 1)} aria-label={labels.prev}><ChevronLeft /></MobileArrow>
      <Dots aria-label={labels.pager}>
        {items.map((l, i) => (
          <li key={l.id}><Dot type="button" on={i === active} onClick={() => i !== active && onSelect(i)} aria-label={`Ver ${l.name}`} aria-current={i === active ? 'true' : undefined} /></li>
        ))}
      </Dots>
      <MobileArrow type="button" onClick={() => go(active + 1)} aria-label={labels.next}><ChevronRight /></MobileArrow>
      </Pager>
    </Wrap>
  );
}
