import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '@/styles/theme';
import { ChevronLeft, ChevronRight, Grid } from '@/components/ui/Icons';
import { imgResp } from '@/lib/fotosPrueba';

/*
 * «Ver todos»: listado completo de una sección (restaurantes o alojamientos) dentro de la misma sección.
 * Mismo patrón en Gastronomía y Dónde dormir; cada sección pone sus fotos y su ficha de detalle.
 *
 * - Superficie crema cálida, títulos en el verde del portal, tipografía del portal.
 * - Escritorio: cuadrícula de tres columnas con miniaturas iguales. Móvil: filas cortas (miniatura a la izquierda);
 *   toda la tarjeta o fila es un botón.
 * - Elegir una tarjeta abre la ficha de detalle del lugar (components/place/PlaceSheet) encima del listado:
 *   el listado sigue montado debajo, así que al volver conserva su posición y el foco regresa a la tarjeta.
 * - Escape: del listado vuelve al recorrido.
 * - El cuerpo del panel se desplaza por dentro (data-lenis-prevent: la rueda no mueve la página mientras tanto).
 */

const rise = keyframes`from { opacity: 0; transform: translateY(14px) scale(.985); } to { opacity: 1; transform: none; }`;
const fadeIn = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const noMotion = `@media (prefers-reduced-motion: reduce) { animation: none; } html[data-movimiento='reducido'] & { animation: none; }`;

const Panel = styled.section`
  position: relative; display: flex; flex-direction: column; min-height: 0; max-height: 100%; overflow: hidden;
  border-radius: 22px; background: ${({ theme }) => theme.color.paperLt}; color: ${({ theme }) => theme.color.ink};
  border: 1px solid rgb(255 255 255 / .6); box-shadow: 0 30px 70px -18px rgb(0 0 0 / .7);
  animation: ${rise} .45s ${({ theme }) => theme.ease} both; ${noMotion}
  /* Filete mostaza: el mismo acento de las fichas del portal. */
  &::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px; z-index: 2;
    background: linear-gradient(90deg, ${({ theme }) => theme.color.mustard}, ${({ theme }) => theme.color.goldLt} 50%, transparent); }
`;
const Head = styled.header`
  flex: none; display: grid; grid-template-columns: minmax(0, 1fr) auto; grid-template-areas: 'kick back' 'title title'; align-items: center; gap: .3rem .8rem;
  .kick { grid-area: kick; }
  @media (max-width: 699px) { .kick .src { display: none; } } h3 { grid-area: title; } > button { grid-area: back; }
  ${mq.tablet} { grid-template-areas: 'kick back' 'title back'; column-gap: 1.2rem; }
  padding: clamp(.85rem, 2svh, 1.3rem) clamp(1rem, 2.4vw, 1.8rem) .75rem; border-bottom: 1px solid ${({ theme }) => theme.color.paperDk};
  p { margin: 0; }
  .kick { font: 700 .66rem ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase; color: ${({ theme }) => theme.color.terracotta}; }
  h3 { margin: 0; font: 400 clamp(1.25rem, 2.1vw, 1.75rem)/1.1 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.bosque}; outline: none; }
`;
const Back = styled.button`
  display: inline-flex; align-items: center; gap: .3rem; min-height: 40px; padding: .35rem .85rem .35rem .55rem; border-radius: 999px; cursor: pointer; white-space: nowrap;
  font: 600 .8rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.bosque};
  background: transparent; border: 1.5px solid ${({ theme }) => theme.color.bosque}; transition: background .25s, color .25s;
  &:hover { background: ${({ theme }) => theme.color.bosque}; color: ${({ theme }) => theme.color.marfil}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; }
`;
const Body = styled.div`
  flex: 1 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  padding: clamp(.75rem, 2svh, 1.3rem) clamp(.75rem, 2.4vw, 1.8rem) clamp(.9rem, 2.4svh, 1.5rem);
  scrollbar-width: thin; scrollbar-color: ${({ theme }) => theme.color.paperDk} transparent;
`;
const List = styled.ul`
  display: grid; gap: .55rem; margin: 0; padding: 0; list-style: none;
  ${mq.tablet} { grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .9rem; }
  ${mq.desktop} { grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 1rem 1.1rem; }
  li { min-width: 0; }
`;
const Item = styled.button`
  width: 100%; height: 100%; display: grid; grid-template-columns: 76px minmax(0, 1fr) auto; align-items: center; gap: .85rem;
  padding: .5rem .75rem .5rem .5rem; border-radius: 16px; cursor: pointer; text-align: left; color: inherit; font: inherit;
  background: #FFFDF8; border: 1px solid ${({ theme }) => theme.color.paperDk};
  box-shadow: 0 1px 0 rgb(74 52 38 / .06); transition: transform .3s ${({ theme }) => theme.ease}, box-shadow .3s, border-color .3s;
  animation: ${fadeIn} .4s ease both; ${noMotion}
  .ph { width: 76px; aspect-ratio: 1; border-radius: 12px; overflow: hidden; background: ${({ theme }) => theme.color.paperDk}; }
  .ph img { display: block; width: 100%; height: 100%; object-fit: cover; }
  .tx { display: grid; gap: .25rem; min-width: 0; }
  .n { font: 400 .72rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.terracotta}; }
  strong { font: 400 1.02rem/1.2 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.bosque};
    display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .facts { display: grid; gap: .12rem; font-size: .8rem; line-height: 1.3; color: ${({ theme }) => theme.color.inkSoft}; }
  .facts span { display: flex; align-items: center; gap: .35rem; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .facts svg { flex: none; width: 14px; height: 14px; color: ${({ theme }) => theme.color.mustardDk}; }
  .go { color: ${({ theme }) => theme.color.mustardDk}; transition: transform .3s ${({ theme }) => theme.ease}; }
  &:hover { transform: translateY(-2px); border-color: ${({ theme }) => theme.color.mustard}; box-shadow: 0 14px 28px -16px rgb(74 52 38 / .55); }
  &:hover .go { transform: translateX(3px); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; }
  /* Móvil: filas cortas, como mucho dos datos por lugar. */
  .facts span:nth-of-type(n+3) { display: none; }
  ${mq.tablet} {
    .facts span:nth-of-type(n+3) { display: flex; }
    grid-template-columns: 104px minmax(0, 1fr) auto; padding: .6rem .85rem .6rem .6rem; gap: 1rem;
    .ph { width: 104px; } strong { font-size: 1.1rem; } .facts { font-size: .84rem; }
  }
`;
/** Botón «Ver todos…»: acción secundaria (crema con texto verde), junto a los controles del carrusel. */
export { SecondaryButton as SeeAllButton } from '@/components/ui/Actions';
export const SeeAllIcon = Grid;

/**
 * @param items  [{ id, name, photo, position?, facts: [{ icon, text }] }] (los datos que faltan simplemente no se pasan)
 * @param onOpenItem  (item, botón) => abre la ficha de detalle del lugar
 * @param onClose  vuelve al recorrido
 * @param focusId  tarjeta que recibe el foco al aparecer el listado (si no, el título)
 */
export default function PlaceDirectory({ id, kicker, title, items, onOpenItem, onClose, focusId = null, closeLabel = 'Volver al recorrido' }) {
  const titleRef = useRef(null);
  const btns = useRef({});

  useEffect(() => {
    const el = (focusId && btns.current[focusId]) || titleRef.current;
    el?.focus({ preventScroll: true });
  }, [focusId]);

  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    onClose();
  };

  return (
    <Panel aria-labelledby={`${id}-titulo`} onKeyDown={onKeyDown}>
      <Head>
        {/* «Fuente · cantidad»: en móvil solo la cantidad, para que el encabezado quede en dos líneas. */}
        <p className="kick">{kicker.split(' · ').map((part, i, all) => (i < all.length - 1
          ? <span key={i} className="src">{part} · </span> : <span key={i}>{part}</span>))}</p>
        <h3 id={`${id}-titulo`} ref={titleRef} tabIndex={-1}>{title}</h3>
        <Back type="button" onClick={onClose}><ChevronLeft size={18} />{closeLabel}</Back>
      </Head>
      <Body data-lenis-prevent>
        <List aria-label={title}>
          {items.map((x, i) => (
            <li key={x.id}>
              <Item type="button" ref={(el) => { btns.current[x.id] = el; }} onClick={(e) => onOpenItem(x, e.currentTarget)}
                aria-haspopup="dialog" style={{ animationDelay: `${i * 40}ms` }}>
                <span className="ph"><img src={x.photo} {...imgResp(x.photo, '(max-width: 700px) 50vw, 360px')} loading="lazy" alt="" style={{ objectPosition: x.position }} decoding="async" /></span>
                <span className="tx">
                  <strong>{x.name}</strong>
                  {x.facts.length > 0 && (
                    <span className="facts">{x.facts.map((f) => <span key={f.text}>{f.icon}{f.text}</span>)}</span>
                  )}
                </span>
                <span className="go" aria-hidden="true"><ChevronRight size={18} /></span>
              </Item>
            </li>
          ))}
        </List>
      </Body>
    </Panel>
  );
}
