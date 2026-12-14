import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '@/styles/theme';
import { ChevronLeft, ChevronRight, Grid } from '@/components/ui/Icons';

/*
 * «Ver todos»: listado completo de una sección (restaurantes o alojamientos) dentro de la misma sección.
 * Mismo patrón en Gastronomía y Dónde dormir; cada sección pone sus fotos y su ficha de detalle.
 *
 * - Superficie crema cálida, títulos en el verde del portal, tipografía del portal.
 * - Escritorio: cuadrícula de tres columnas con miniaturas iguales. Móvil: filas cortas (miniatura a la izquierda);
 *   toda la tarjeta o fila es un botón.
 * - Elegir una ficha abre su detalle en el mismo panel; «Volver al listado» recupera la posición y el foco.
 * - Escape: del detalle vuelve al listado; del listado, al recorrido.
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
/* Detalle dentro del panel: foto + ficha. */
const Detail = styled.article`
  display: grid; gap: 1rem; animation: ${rise} .4s ${({ theme }) => theme.ease} both; ${noMotion}
  ${mq.tablet} { grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: clamp(1.2rem, 3vw, 2.4rem); align-items: start; }
  figure { margin: 0; border-radius: 16px; overflow: hidden; background: ${({ theme }) => theme.color.paperDk}; box-shadow: 0 16px 34px -18px rgb(74 52 38 / .7); }
  figure img { display: block; width: 100%; aspect-ratio: 16 / 10; object-fit: cover; }
  ${mq.tablet} { figure img { aspect-ratio: 4 / 3; } }
  .side { display: grid; gap: .75rem; align-content: start; min-width: 0; }
  p { margin: 0; }
  .kick { font: 700 .7rem ${({ theme }) => theme.font.sans}; letter-spacing: .14em; text-transform: uppercase; color: ${({ theme }) => theme.color.terracotta}; }
  h4 { margin: 0; font: 400 clamp(1.45rem, 2.6vw, 2.1rem)/1.1 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.bosque}; outline: none; }
  .desc { font-size: .96rem; line-height: 1.55; color: ${({ theme }) => theme.color.ink}; max-width: 56ch; }
  dl { display: grid; gap: .5rem; margin: 0; padding: .85rem 1rem; border-radius: 14px; background: ${({ theme }) => theme.color.paper}; }
  dl div { display: flex; gap: .6rem; align-items: flex-start; font-size: .92rem; }
  dt { flex: none; color: ${({ theme }) => theme.color.mustardDk}; padding-top: .1rem; }
  dd { margin: 0; }
  .chips { display: flex; flex-wrap: wrap; gap: .4rem; margin: 0; padding: 0; list-style: none; }
  .chips li { display: inline-flex; align-items: center; gap: .35rem; padding: .32rem .7rem; border-radius: 999px; font-size: .8rem; font-weight: 500;
    background: #FFFDF8; border: 1px solid ${({ theme }) => theme.color.paperDk}; }
  .chips svg { width: 15px; height: 15px; color: ${({ theme }) => theme.color.mustardDk}; }
  .note { font-size: .8rem; color: ${({ theme }) => theme.color.inkSoft}; border-left: 3px solid ${({ theme }) => theme.color.mustard}; padding-left: .7rem; }
`;
const BackLink = styled.button`
  justify-self: start; display: inline-flex; align-items: center; gap: .3rem; min-height: 40px; padding: .3rem .2rem; margin-bottom: .2rem;
  border: 0; background: none; cursor: pointer; font: 600 .9rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.bosque};
  text-decoration: underline; text-decoration-color: ${({ theme }) => theme.color.mustard}; text-decoration-thickness: 2px; text-underline-offset: 4px;
  &:hover { color: ${({ theme }) => theme.color.terracotta}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; border-radius: 6px; }
`;

/** Botón «Ver todos…» que va junto a los controles del carrusel (sobre fondo oscuro). */
export const SeeAllButton = styled.button`
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 44px; padding: .5rem 1.05rem; border-radius: 999px; cursor: pointer;
  font: 700 .86rem/1.15 ${({ theme }) => theme.font.sans}; text-align: left; color: ${({ theme }) => theme.color.bosque};
  background: ${({ theme }) => theme.color.paperLt}; border: 1.5px solid ${({ theme }) => theme.color.paperLt};
  box-shadow: 0 10px 24px -10px rgb(0 0 0 / .75); transition: transform .3s ${({ theme }) => theme.ease}, background .25s, border-color .25s;
  svg { flex: none; color: ${({ theme }) => theme.color.mustardDk}; }
  &:hover { transform: translateY(-2px); background: #FFFDF8; border-color: ${({ theme }) => theme.color.mustard}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 3px; }
`;
export const SeeAllIcon = Grid;

/**
 * @param items  [{ id, name, photo, position?, facts: [{ icon, text }] }] (los datos que faltan simplemente no se pasan)
 * @param renderDetail  (item) => contenido de la ficha (sin el título; lo pone este componente)
 * @param onClose  vuelve al recorrido
 * @param onPreview  (id | null) => la sección puede cambiar su fondo a la ficha abierta
 */
export default function PlaceDirectory({ id, kicker, title, items, renderDetail, onClose, onPreview, closeLabel = 'Volver al recorrido' }) {
  const [openId, setOpenId] = useState(null);
  const titleRef = useRef(null);
  const detailTitle = useRef(null);
  const body = useRef(null);
  const scrollPos = useRef(0);
  const btns = useRef({});
  const lastOpened = useRef(null);
  const item = items.find((x) => x.id === openId);

  useEffect(() => { titleRef.current?.focus({ preventScroll: true }); }, []);
  useEffect(() => { onPreview?.(openId); }, [openId, onPreview]);
  useEffect(() => () => onPreview?.(null), [onPreview]);

  // Al abrir el detalle: arriba y foco en su título. Al volver: misma posición del listado y foco en la ficha.
  useLayoutEffect(() => {
    if (!body.current) return;
    if (openId) { body.current.scrollTop = 0; detailTitle.current?.focus({ preventScroll: true }); return; }
    body.current.scrollTop = scrollPos.current;
    if (lastOpened.current) btns.current[lastOpened.current]?.focus({ preventScroll: true });
  }, [openId]);

  const open = (x) => { scrollPos.current = body.current?.scrollTop || 0; lastOpened.current = x.id; setOpenId(x.id); };
  const backToList = () => setOpenId(null);
  const onKeyDown = (e) => {
    if (e.key !== 'Escape') return;
    e.stopPropagation();
    if (openId) backToList(); else onClose();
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
      <Body ref={body} data-lenis-prevent>
        {item ? (
          <Detail aria-labelledby={`${id}-detalle`}>
            <div style={{ gridColumn: '1 / -1' }}>
              <BackLink type="button" onClick={backToList}><ChevronLeft size={18} />Volver al listado</BackLink>
            </div>
            <figure><img src={item.photo} alt={item.photoAlt || ''} style={{ objectPosition: item.position }} decoding="async" /></figure>
            <div className="side">
              {item.kicker && <p className="kick">{item.kicker}</p>}
              <h4 id={`${id}-detalle`} ref={detailTitle} tabIndex={-1}>{item.name}</h4>
              {renderDetail(item)}
            </div>
          </Detail>
        ) : (
          <List aria-label={title}>
            {items.map((x, i) => (
              <li key={x.id}>
                <Item type="button" ref={(el) => { btns.current[x.id] = el; }} onClick={() => open(x)} style={{ animationDelay: `${i * 40}ms` }}>
                  <span className="ph"><img src={x.photo} alt="" style={{ objectPosition: x.position }} decoding="async" /></span>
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
        )}
      </Body>
    </Panel>
  );
}
