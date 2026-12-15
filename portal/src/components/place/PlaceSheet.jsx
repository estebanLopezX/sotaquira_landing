import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '@/styles/theme';
import { getLenis } from '@/lib/scroller';
import { ChevronLeft, Pin } from '@/components/ui/Icons';
import Gallery from './Gallery.jsx'; // extensión explícita: en Windows ./Gallery resuelve a gallery.js
import Lightbox from './Lightbox';

/*
 * Ficha de detalle de un establecimiento (alojamiento o restaurante). Un solo diseño para las dos secciones:
 * cada sección arma el objeto `place` con sus datos y sus bloques (ver hospedaje/sheet.jsx y gastronomia/sheet.jsx).
 *
 * - Escritorio: a la izquierda la galería (foto principal + miniaturas) y, debajo, los bloques de información;
 *   a la derecha, fija al desplazarse, la tarjeta con tipo, nombre, ubicación, descripción breve, datos clave y la acción principal.
 * - Móvil: una sola columna (galería → tarjeta → bloques) y una barra inferior con las acciones siempre visibles.
 * - Se abre sobre la página sin moverla (el scroll del portal queda en pausa). «Volver» o Escape la cierran y el foco
 *   regresa al botón o a la tarjeta que la abrió; el listado conserva su posición.
 * - Este componente se carga bajo demanda (React.lazy) y sus fotos son archivos de /public: nada de esto pesa
 *   en la carga inicial; las fotos se descargan al abrir la ficha.
 */
const enter = keyframes`from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; }`;
const noMotion = `@media (prefers-reduced-motion: reduce) { animation: none; } html[data-movimiento='reducido'] & { animation: none; }`;

const Overlay = styled.div`
  position: fixed; inset: 0; z-index: 120; background: ${({ theme }) => theme.color.paperLt}; color: ${({ theme }) => theme.color.ink};
  animation: ${enter} .4s ${({ theme }) => theme.ease} both; ${noMotion}
`;
const Scroller = styled.div`
  position: absolute; inset: 0; overflow-y: auto; overscroll-behavior: contain; -webkit-overflow-scrolling: touch;
  scrollbar-width: thin; scrollbar-color: ${({ theme }) => theme.color.paperDk} transparent;
`;
const Bar = styled.header`
  position: sticky; top: 0; z-index: 3; display: flex; align-items: center; gap: .8rem; min-height: 64px;
  padding: .55rem clamp(1rem, 4vw, 3rem); background: rgb(251 246 234 / .94); backdrop-filter: blur(10px);
  border-bottom: 1px solid ${({ theme }) => theme.color.paperDk};
  &::before { content: ''; position: absolute; inset: 0 0 auto; height: 3px;
    background: linear-gradient(90deg, ${({ theme }) => theme.color.mustard}, ${({ theme }) => theme.color.goldLt} 50%, transparent); }
  .crumb { min-width: 0; margin: 0; font: 700 .68rem ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase;
    color: ${({ theme }) => theme.color.terracotta}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .crumb span { color: ${({ theme }) => theme.color.inkSoft}; }
  @media (max-width: 699px) { .crumb span { display: none; } }
`;
const BackBtn = styled.button`
  display: inline-flex; align-items: center; gap: .3rem; flex: none; min-height: 44px; padding: .35rem .95rem .35rem .6rem; border-radius: 999px; cursor: pointer;
  font: 700 .86rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.bosque};
  background: transparent; border: 1.5px solid ${({ theme }) => theme.color.bosque}; transition: background .25s, color .25s;
  &:hover { background: ${({ theme }) => theme.color.bosque}; color: ${({ theme }) => theme.color.marfil}; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; }
`;
const Layout = styled.div`
  display: grid; gap: 1.4rem; width: min(100%, 1280px); margin: 0 auto;
  padding: clamp(1rem, 3svh, 2rem) clamp(1rem, 4vw, 3rem) clamp(6rem, 12svh, 7rem);
  grid-template-areas: 'gallery' 'aside' 'blocks';
  ${mq.desktop} {
    grid-template-columns: minmax(0, 7fr) minmax(320px, 5fr); column-gap: clamp(1.6rem, 3.4vw, 3.4rem); row-gap: 2rem;
    grid-template-areas: 'gallery aside' 'blocks aside'; padding-bottom: 4rem;
  }
  > .g { grid-area: gallery; min-width: 0; } > .b { grid-area: blocks; min-width: 0; }
`;
const Aside = styled.aside`
  grid-area: aside; align-self: start; min-width: 0; display: grid; gap: .85rem;
  ${mq.desktop} { position: sticky; top: calc(64px + 1.4rem); padding: 1.6rem 1.6rem 1.5rem; border-radius: 22px;
    background: #FFFDF8; border: 1px solid ${({ theme }) => theme.color.paperDk}; box-shadow: 0 24px 50px -30px rgb(74 52 38 / .55); }
  p { margin: 0; }
  .kick { font: 700 .72rem ${({ theme }) => theme.font.sans}; letter-spacing: .16em; text-transform: uppercase; color: ${({ theme }) => theme.color.terracotta}; }
  h2 { margin: 0; font: 400 clamp(1.7rem, 3vw, 2.5rem)/1.08 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.bosque}; outline: none; }
  .loc { display: flex; align-items: flex-start; gap: .4rem; font-size: .95rem; color: ${({ theme }) => theme.color.inkSoft}; }
  .loc svg { flex: none; margin-top: .1rem; color: ${({ theme }) => theme.color.mustardDk}; }
  .lead { font-size: 1rem; line-height: 1.55; max-width: 60ch; }
  dl { display: grid; gap: .1rem; margin: .2rem 0 0; padding: .3rem 1rem; border-radius: 14px; background: ${({ theme }) => theme.color.paper}; }
  dl div { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: .1rem .65rem; align-items: start; padding: .55rem 0; }
  dl div + div { border-top: 1px solid ${({ theme }) => theme.color.paperDk}; }
  dt { grid-row: span 2; color: ${({ theme }) => theme.color.mustardDk}; padding-top: .1rem; }
  dt svg { width: 20px; height: 20px; }
  dd { margin: 0; } .lbl { font-size: .72rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: ${({ theme }) => theme.color.inkSoft}; }
  .val { font-size: .98rem; font-weight: 600; color: ${({ theme }) => theme.color.ink}; }
  .val[data-pending='true'] { font-weight: 500; font-style: italic; color: ${({ theme }) => theme.color.inkSoft}; }
  .note { font-size: .8rem; line-height: 1.45; color: ${({ theme }) => theme.color.inkSoft}; }
`;
const Actions = styled.div`
  display: flex; flex-wrap: wrap; gap: .6rem; margin-top: .3rem;
  @media (max-width: 1023px) { display: none; }
`;
/* Móvil y tableta: acciones fijas abajo, siempre a mano. */
const DockBar = styled.div`
  position: fixed; left: 0; right: 0; bottom: 0; z-index: 3; display: flex; gap: .55rem; align-items: center;
  padding: .65rem clamp(1rem, 4vw, 3rem) max(.65rem, env(safe-area-inset-bottom));
  background: rgb(251 246 234 / .96); backdrop-filter: blur(10px); border-top: 1px solid ${({ theme }) => theme.color.paperDk};
  box-shadow: 0 -12px 30px -20px rgb(46 32 23 / .6);
  > * { flex: 1 1 0; }
  ${mq.desktop} { display: none; }
`;
const btn = (t) => `
  display: inline-flex; align-items: center; justify-content: center; gap: .5rem; min-height: 48px; padding: .55rem 1.2rem; border-radius: 999px;
  font: 700 .92rem/1.15 ${t.font.sans}; text-decoration: none; cursor: pointer; text-align: center; transition: transform .3s ${t.ease}, filter .3s, background .25s;
  svg { flex: none; width: 18px; height: 18px; }
  &:hover { transform: translateY(-2px); }
  &:focus-visible { outline: 3px solid ${t.color.bosque}; outline-offset: 3px; }
`;
const Primary = styled.a`${({ theme }) => btn(theme)}
  color: ${({ theme }) => theme.color.cocoaDk}; border: 1.5px solid ${({ theme }) => theme.color.mustardDk};
  background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard}); box-shadow: 0 8px 18px -8px rgb(46 32 23 / .6);
  &:hover { filter: brightness(1.06); }
`;
const Secondary = styled.a`${({ theme }) => btn(theme)}
  color: ${({ theme }) => theme.color.bosque}; background: transparent; border: 1.5px solid ${({ theme }) => theme.color.bosque};
  svg { color: ${({ theme }) => theme.color.mustardDk}; }
  &:hover { background: ${({ theme }) => theme.color.paper}; }
`;
const Jump = styled.nav`
  display: flex; flex-wrap: wrap; gap: .45rem; margin-bottom: 1.2rem;
  button { min-height: 40px; padding: .3rem .95rem; border-radius: 999px; cursor: pointer; font: 600 .85rem ${({ theme }) => theme.font.sans};
    color: ${({ theme }) => theme.color.bosque}; background: #FFFDF8; border: 1px solid ${({ theme }) => theme.color.paperDk}; transition: border-color .25s, background .25s; }
  button:hover { border-color: ${({ theme }) => theme.color.mustard}; }
  button:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; }
`;
const Block = styled.section`
  padding: 1.4rem 0; border-top: 1px solid ${({ theme }) => theme.color.paperDk}; scroll-margin-top: 80px;
  &:first-of-type { border-top: 0; padding-top: 0; }
  h3 { margin: 0 0 .8rem; font: 400 clamp(1.25rem, 2vw, 1.55rem)/1.15 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.bosque}; }
  p { margin: 0 0 .7rem; font-size: 1rem; line-height: 1.6; max-width: 68ch; }
  ul.chips { display: flex; flex-wrap: wrap; gap: .45rem; margin: 0 0 1rem; padding: 0; list-style: none; }
  ul.chips li { display: inline-flex; align-items: center; gap: .4rem; padding: .38rem .8rem; border-radius: 999px; font-size: .86rem; font-weight: 500;
    background: #FFFDF8; border: 1px solid ${({ theme }) => theme.color.paperDk}; }
  ul.chips svg { width: 16px; height: 16px; color: ${({ theme }) => theme.color.mustardDk}; }
  ul.rows { display: grid; gap: .1rem; margin: 0 0 .8rem; padding: 0; list-style: none; max-width: 640px; }
  ul.rows li { display: grid; grid-template-columns: 22px minmax(0, 1fr); gap: .65rem; align-items: start; padding: .6rem 0; border-bottom: 1px dashed ${({ theme }) => theme.color.paperDk}; }
  ul.rows li > svg { width: 20px; height: 20px; color: ${({ theme }) => theme.color.mustardDk}; margin-top: .1rem; }
  ul.rows strong { display: block; font-size: .72rem; letter-spacing: .08em; text-transform: uppercase; color: ${({ theme }) => theme.color.inkSoft}; }
  ul.rows a { color: ${({ theme }) => theme.color.bosque}; font-weight: 700; text-decoration-color: ${({ theme }) => theme.color.mustard}; text-decoration-thickness: 2px; text-underline-offset: 3px; }
  .pending { font-style: italic; color: ${({ theme }) => theme.color.inkSoft}; }
  .note { font-size: .82rem; color: ${({ theme }) => theme.color.inkSoft}; border-left: 3px solid ${({ theme }) => theme.color.mustard}; padding-left: .75rem; }
`;

/** Enlace de acción: abre fuera del portal cuando es una web (mapas, reservas); tel: se queda. */
function ActionLink({ as: As, action, ...rest }) {
  const external = /^https?:/.test(action.href);
  return (
    <As href={action.href} {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})} {...rest}>
      {action.icon}{action.label}{external && <span className="sr-only"> (se abre en otra pestaña)</span>}
    </As>
  );
}

export default function PlaceSheet({ place, onClose, backLabel }) {
  const [photo, setPhoto] = useState(0);
  const [zoom, setZoom] = useState(false);
  const root = useRef(null);
  const scroller = useRef(null);
  const title = useRef(null);
  const zoomBtn = useRef(null);
  const titleId = `ficha-${place.id}-titulo`;

  // Al abrir: el portal deja de desplazarse (Lenis en pausa) y el foco va al nombre del lugar.
  useEffect(() => {
    const lenis = getLenis();
    lenis?.stop();
    title.current?.focus({ preventScroll: true });
    return () => lenis?.start();
  }, []);
  // Otra ficha en la misma ventana: arriba y primera foto.
  useEffect(() => { setPhoto(0); setZoom(false); if (scroller.current) scroller.current.scrollTop = 0; }, [place.id]);

  const closeZoom = () => { setZoom(false); requestAnimationFrame(() => zoomBtn.current?.focus({ preventScroll: true })); };

  const onKeyDown = (e) => {
    if (e.key === 'Escape' && !zoom) { e.stopPropagation(); onClose(); return; }
    // Foco atrapado dentro de la ficha (y de la foto ampliada cuando está abierta).
    if (e.key !== 'Tab') return;
    const scope = (zoom && root.current.querySelector('[aria-modal="true"]')) || root.current;
    const items = [...scope.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')].filter((el) => el.offsetParent !== null || el === document.activeElement);
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  };

  const jumpTo = (id) => {
    const el = scroller.current?.querySelector(`#${id}`);
    if (!el) return;
    el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
    el.querySelector('h3')?.focus({ preventScroll: true });
  };

  return createPortal(
    <Overlay ref={root} role="dialog" aria-modal="true" aria-labelledby={titleId} onKeyDown={onKeyDown}>
      <Scroller ref={scroller} data-lenis-prevent>
        <Bar>
          <BackBtn type="button" onClick={onClose}><ChevronLeft size={18} />{backLabel}</BackBtn>
          <p className="crumb">{place.section}<span> · {place.name}</span></p>
        </Bar>
        <Layout>
          <div className="g">
            <Gallery photos={place.gallery} index={photo} onIndex={setPhoto} onZoom={() => setZoom(true)} zoomRef={zoomBtn} name={place.name} />
          </div>
          <Aside aria-label={`Datos de ${place.name}`}>
            <p className="kick">{place.type}</p>
            <h2 id={titleId} ref={title} tabIndex={-1}>{place.name}</h2>
            {place.location && <p className="loc"><Pin size={18} />{place.location}</p>}
            {place.lead && <p className="lead">{place.lead}</p>}
            {place.facts?.length > 0 && (
              <dl>
                {place.facts.map((f) => (
                  <div key={f.label}>
                    <dt>{f.icon}</dt>
                    <dd className="lbl">{f.label}</dd>
                    <dd className="val" data-pending={!!f.pending}>{f.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <Actions>
              <ActionLink as={Primary} action={place.primary} />
              {place.secondary && <ActionLink as={Secondary} action={place.secondary} />}
            </Actions>
            {place.actionNote && <p className="note">{place.actionNote}</p>}
          </Aside>
          <div className="b">
            <Jump aria-label="Secciones de la ficha">
              {place.blocks.map((b) => <button key={b.id} type="button" onClick={() => jumpTo(`${place.id}-${b.id}`)}>{b.title}</button>)}
            </Jump>
            {place.blocks.map((b) => (
              <Block key={b.id} id={`${place.id}-${b.id}`} aria-labelledby={`${place.id}-${b.id}-t`}>
                <h3 id={`${place.id}-${b.id}-t`} tabIndex={-1}>{b.title}</h3>
                {b.body}
              </Block>
            ))}
            {place.source && <p className="note" style={{ fontSize: '.8rem', color: '#6B5D4D', marginTop: '1rem' }}>{place.source}</p>}
          </div>
        </Layout>
        <DockBar>
          <ActionLink as={Primary} action={place.primary} />
          {place.secondary && <ActionLink as={Secondary} action={place.secondary} />}
        </DockBar>
      </Scroller>
      {zoom && <Lightbox photos={place.gallery} index={photo} onIndex={setPhoto} onClose={closeZoom} title={place.name} />}
    </Overlay>,
    document.body,
  );
}

