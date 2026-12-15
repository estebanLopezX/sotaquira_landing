import { useCallback, useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq, posterType } from '@/styles/theme';
import NavSpace from '@/components/ui/NavSpace';
import { RESTAURANTS, FEATURED, PRICE_LABEL } from './data';
import { useScrollSteps } from './useScrollSteps';
import { PrimaryButton } from '@/components/ui/Actions';
import RestaurantDialog from './components/RestaurantDialog';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Pin, Pot, Storefront } from '@/components/ui/Icons';

/*
 * Portada y recorrido en una sola sección.
 * Un único índice (`active`) decide fondo, ficha, consejo, contador, miniatura resaltada y ficha del diálogo.
 * El contenedor mide varias pantallas de alto y el escenario queda fijo (sticky): el scroll vertical avanza de parada.
 * El recorrido muestra hasta cuatro lugares destacados; «Ver todos los lugares para comer» convierte el área del
 * carrusel en el listado completo (PlaceDirectory), sin salir de la sección.
 */
const N = FEATURED.length;
const pad = (n) => String(n).padStart(2, '0');

const Wrapper = styled.div`
  position: relative; height: calc(100svh + ${N - 1} * 70svh);
  background: ${({ theme }) => theme.color.wood}; color: ${({ theme }) => theme.color.warm};
`;
const Stage = styled.div`
  --px: clamp(1rem, 4.5vw, 3.2rem);
  position: sticky; top: 0; height: 100svh; overflow: hidden; isolation: isolate;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto minmax(0, 1fr) auto;
`;

/* ---------- Fondo ---------- */
const Backs = styled.div`
  position: absolute; inset: 0; z-index: -2;
  img {
    position: absolute; inset: 0 0 auto; width: 100%; height: 72%; object-fit: cover; object-position: 50% 62%;
    opacity: 0; transition: opacity .55s ease;
  }
  img[data-on='true'] { opacity: 1; }
  /* Móvil: la foto ocupa la parte alta, entre el consejo y la ficha. */
  /* Pantallas grandes: la foto del lugar queda de ambiente (desenfocada); la foto nítida va en la postal. */
  ${mq.tablet} { img { height: 100%; inset: -2%; width: 104%; height: 104%; filter: blur(5px) brightness(.82) saturate(1.05); } }
  ${mq.desktop} { img { object-position: 56% 60%; } }
`;
const Shade = styled.div`
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background: linear-gradient(180deg, rgb(16 10 5 / .8) 0%, rgb(16 10 5 / .25) 18%, rgb(16 10 5 / .05) 40%, rgb(16 10 5 / .68) 58%, rgb(16 10 5 / .96) 72%, #100A05 100%);
  ${mq.desktop} {
    background:
      linear-gradient(90deg, rgb(16 10 5 / .93) 0%, rgb(16 10 5 / .66) 30%, rgb(16 10 5 / .08) 58%, rgb(16 10 5 / .15) 100%),
      linear-gradient(180deg, rgb(16 10 5 / .72) 0%, transparent 18%, transparent 62%, rgb(16 10 5 / .92) 100%);
  }
`;

/* ---------- Zona central ---------- */
const Main = styled.div`position: relative; padding: .4rem var(--px) 1rem; min-height: 0;`;
const Editorial = styled.div`
  position: absolute; top: .4rem; left: var(--px); right: var(--px);
  h2 { display: flex; align-items: center; gap: .6rem; font: 400 clamp(.95rem, 1.4vw, 1.15rem)/1.2 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.goldLt}; }
  h2::before { content: ''; flex: none; width: 26px; height: 1.5px; background: currentColor; }
  p { margin: .3rem 0 0 calc(26px + .6rem); font-size: .78rem; color: rgb(246 247 244 / .7); }
  ${mq.desktop} { top: 1.2rem; }
`;
const fade = keyframes`from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: none; }`;
/* La ficha se ancla abajo: los botones no se mueven aunque cambie el largo del texto. */
const Info = styled.div`
  position: absolute; left: var(--px); right: var(--px); bottom: 1rem; display: grid; gap: .55rem; max-width: 36rem;
  text-shadow: 0 1px 14px rgb(0 0 0 / .5);
  .anim { display: grid; gap: .55rem; animation: ${fade} .45s ease both; }
  .tags { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; font-size: .7rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .cat { color: ${({ theme }) => theme.color.goldLt}; }
  h3 { ${({ theme }) => posterType(theme, { onPhoto: true })} font-size: clamp(2.1rem, 4.8vw, 4.3rem); text-wrap: balance; padding-top: .05em;
       display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .dish { display: flex; align-items: center; gap: .5rem; font: 600 clamp(1.25rem, 2vw, 1.65rem)/1.1 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.goldLt}; }
  .desc { color: rgb(246 247 244 / .88); font-size: .95rem; max-width: 31rem; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
  .meta { display: flex; flex-wrap: wrap; gap: .3rem 1rem; font-size: .84rem; color: rgb(246 247 244 / .86); }
  .meta span { display: inline-flex; align-items: center; gap: .4rem; }
  .meta svg, .meta b { color: ${({ theme }) => theme.color.gold}; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: .5rem 1.2rem; margin-top: .25rem; }
  .actions a { display: inline-flex; align-items: center; gap: .4rem; color: ${({ theme }) => theme.color.warm}; font-weight: 600; font-size: .88rem; text-decoration: none; padding: .5rem 0; }
  .actions a:hover { color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 760px) and (max-width: 1023px) { .desc { display: none; } }
  @media (max-height: 640px) { .meta { display: none; } }
  @media (max-width: 699px) { .actions a { display: none; } }
  ${mq.desktop} { bottom: 1.6rem; gap: .75rem; .anim { gap: .75rem; } .desc { font-size: 1.02rem; -webkit-line-clamp: 3; } }
`;
const BigNum = styled.span`
  position: absolute; z-index: -1; pointer-events: none; user-select: none; right: -1vw; top: 0;
  font: 400 clamp(8rem, 30vw, 24rem)/.8 ${({ theme }) => theme.font.serif}; letter-spacing: -.04em;
  color: transparent; -webkit-text-stroke: 1.5px rgb(240 215 124 / .3); animation: ${fade} .5s ease both;
  ${mq.desktop} { right: auto; left: 34vw; top: 4vh; }
`;

/* ---------- Columna derecha: postal con la foto real ---------- */
/* Solo en tableta y escritorio (en móvil la foto ya se ve de fondo). Es decorativa. */
const Aside = styled.div`
  position: absolute; z-index: 1; top: 4rem; right: var(--px); width: min(64vw, 250px); pointer-events: none;
  ${mq.tablet} { top: 3.6rem; width: clamp(240px, 32vw, 320px); }
  ${mq.desktop} { top: max(3.5rem, 10svh); right: calc(var(--px) + 2vw); width: clamp(280px, 27vw, 420px); }
  @media (min-width: 1024px) and (max-height: 760px) { width: clamp(230px, 21vw, 320px); }
`;
const postalIn = keyframes`from { opacity: 0; transform: translateY(14px) rotate(-1deg) scale(.97); } to { opacity: 1; transform: rotate(-2.5deg); }`;
const Postal = styled.figure`
  display: none; margin: 0; padding: 10px 10px 2.5rem; border-radius: 14px; background: ${({ theme }) => theme.color.paperLt};
  box-shadow: 0 30px 60px -12px rgb(0 0 0 / .65); transform: rotate(-2.5deg); animation: ${postalIn} .55s ${({ theme }) => theme.ease} both;
  position: relative;
  img { display: block; width: 100%; aspect-ratio: 4 / 3; object-fit: cover; border-radius: 8px; }
  figcaption { position: absolute; left: 14px; right: 14px; bottom: .55rem; font: 600 1.1rem/1.3 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.cocoa};
    white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  ${mq.tablet} { display: block; }
`;
/* ---------- «Ver todos»: el listado ocupa el área del recorrido, bajo el encabezado ---------- */
const DirectoryArea = styled.div`
  position: absolute; z-index: 2; top: 3.6rem; left: var(--px); right: var(--px); bottom: clamp(.8rem, 3vh, 1.6rem);
  display: flex; flex-direction: column; justify-content: flex-start;
  ${mq.desktop} { top: 5rem; max-width: 1180px; margin-inline: auto; }
`;

/* ---------- Controles inferiores ---------- */
const Controls = styled.div`
  position: relative; padding: .4rem var(--px) clamp(.9rem, 3vh, 1.6rem);
  display: grid; gap: .6rem; grid-template-columns: minmax(0, 1fr);
  ${mq.desktop} { gap: .8rem; }
`;
/* Una sola fila de controles sobre las miniaturas: listado a la izquierda; contador y flechas a la derecha.
   Si no cabe (móvil estrecho), el grupo de navegación baja a su propia fila, alineado a la derecha. */
const ControlRow = styled.div`
  display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .6rem 1.2rem; padding-top: 4px;
  > div { margin-left: auto; }
`;
const Bar = styled.div`
  height: 2px; border-radius: 2px; background: rgb(246 247 244 / .16); overflow: hidden;
  i { display: block; height: 100%; background: ${({ theme }) => theme.color.gold}; transform-origin: left; transform: scaleX(calc((var(--p, 0) + 1) / ${N})); }
`;
const NavBox = styled.div`
  display: flex; align-items: center; gap: .7rem;
  .count { font: 400 1.5rem/1 ${({ theme }) => theme.font.serif}; font-variant-numeric: tabular-nums; min-width: 4.4rem; }
  .count small { font: 500 .78rem ${({ theme }) => theme.font.sans}; color: rgb(246 247 244 / .6); margin-left: .25rem; }
  button { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; cursor: pointer;
    border: 1px solid rgb(246 247 244 / .4); background: rgb(16 10 5 / .45); color: ${({ theme }) => theme.color.warm}; backdrop-filter: blur(6px);
    transition: background .2s, border-color .2s, color .2s; }
  button:hover:not(:disabled) { background: ${({ theme }) => theme.color.gold}; border-color: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; }
  button:disabled { opacity: .35; cursor: default; }
`;
const Minis = styled.ol`
  display: flex; gap: .6rem; overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: var(--px);
  margin-inline: calc(-1 * var(--px)); padding: .5rem var(--px) .3rem; scrollbar-width: none; &::-webkit-scrollbar { display: none; }
  li { flex: none; width: min(70vw, 250px); scroll-snap-align: start; }
  ${mq.desktop} {
    display: grid; grid-template-columns: repeat(${N}, minmax(0, 1fr)); gap: .9rem; overflow: visible; margin: 0; padding: .5rem 0 0;
    li { width: auto; }
  }
`;
const Mini = styled.button`
  width: 100%; display: grid; grid-template-columns: 78px minmax(0, 1fr); align-items: center; gap: .7rem; padding: .4rem .7rem .4rem .4rem;
  text-align: left; cursor: pointer; border-radius: 14px; border: 0; background: rgb(255 253 248 / .94); color: ${({ theme }) => theme.color.ink};
  box-shadow: 0 12px 26px -14px rgb(0 0 0 / .8); outline: 2px solid transparent; outline-offset: 3px;
  transition: transform .35s ${({ theme }) => theme.ease}, box-shadow .35s, outline-color .25s, background .25s;
  .ph { position: relative; aspect-ratio: 4 / 3; border-radius: 10px; overflow: hidden; }
  .ph img { width: 100%; height: 100%; object-fit: cover; }
  .tx { display: grid; gap: .1rem; min-width: 0; }
  .n { display: flex; align-items: center; gap: .4rem; font: 400 .74rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.terracotta}; }
  strong { font-family: ${({ theme }) => theme.font.poster}; font-weight: 800; font-stretch: 92%; text-transform: uppercase; font-size: .8rem; line-height: 1.18; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  ${mq.desktop} { grid-template-columns: 64px minmax(0, 1fr); strong { white-space: normal; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; } .d { display: none; } }
  .d { font-size: .74rem; color: ${({ theme }) => theme.color.inkSoft}; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  &:hover { background: #FFFDF8; }
  &[aria-current='true'] {
    background: #FFFDF8; transform: translateY(-6px); outline-color: ${({ theme }) => theme.color.gold};
    box-shadow: 0 22px 44px -14px rgb(0 0 0 / .85), 0 0 0 6px rgb(201 162 39 / .2);
  }
  &:focus-visible { outline-color: ${({ theme }) => theme.color.goldLt}; }
`;

/** Datos que muestra el listado: nombre, especialidad y sector (solo los que existen). */
const toPlace = (x) => ({
  id: x.id, name: x.name, photo: x.photo, photoAlt: x.photoAlt, kicker: [x.kind, x.category].filter(Boolean).join(' · '), raw: x,
  facts: [x.dish && { icon: <Pot size={14} />, text: x.dish }, x.sector && { icon: <Pin size={14} />, text: x.sector }].filter(Boolean),
});
const PLACES = RESTAURANTS.map(toPlace);

function RestaurantDetail({ raw: r }) {
  return (
    <>
      {r.description && <p className="desc">{r.description}</p>}
      <dl>
        {r.dish && <div><dt><Pot size={18} /><span className="sr-only">Especialidad</span></dt><dd><strong>Para probar:</strong> {r.dish}</dd></div>}
        {r.sector && <div><dt><Pin size={18} /><span className="sr-only">Ubicación</span></dt><dd>{r.sector === 'Sotaquirá' ? 'Sotaquirá, Boyacá' : `${r.sector}, Sotaquirá`}</dd></div>}
        {r.hours && <div><dt><Clock size={18} /><span className="sr-only">Horario</span></dt><dd>{r.hours}</dd></div>}
        {r.price ? <div><dt aria-hidden="true">$</dt><dd><span className="sr-only">Precio: </span>{PRICE_LABEL[r.price]}</dd></div> : null}
      </dl>
      <p className="note">Información y fotos de la guía SITUR Sotaquirá.</p>
    </>
  );
}

export default function GastronomiaSection() {
  const { wrapper, target, active, goTo } = useScrollSteps(N);
  const [open, setOpen] = useState(null);
  const [list, setList] = useState(false);
  const [preview, setPreview] = useState(null);
  const saved = useRef(0);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const minis = useRef(null);
  const btns = useRef([]);
  const r = FEATURED[active];
  const bgId = (list && preview) || r.id;

  // En móvil, la miniatura activa se mantiene a la vista dentro de la tira.
  useEffect(() => {
    const strip = minis.current; const el = btns.current[active]?.parentElement;
    if (!strip || !el || strip.scrollWidth <= strip.clientWidth) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    strip.scrollTo({ left: el.offsetLeft - (strip.clientWidth - el.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }, [active]);

  const openList = () => { saved.current = active; setList(true); };
  // «Volver al recorrido»: regresa a la tarjeta que se estaba viendo al abrir el listado.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) goTo(saved.current);
    requestAnimationFrame(() => allBtn.current?.focus({ preventScroll: true }));
  }, [active, goTo]);

  const onKey = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = Math.min(N - 1, Math.max(0, i + d));
    btns.current[j]?.focus({ preventScroll: true });
    goTo(j);
  };

  return (
    <Wrapper ref={wrapper} aria-label="Gastronomía de Sotaquirá" role="region">
      <Stage ref={target}>
        <Backs aria-hidden="true">
          {RESTAURANTS.map((x) => <img key={x.id} src={x.background} alt="" data-on={x.id === bgId} decoding="async" />)}
        </Backs>
        <Shade />

        <NavSpace area="auto" />

        <div style={{ display: 'contents' }}>
        <Main>
          <Editorial>
            <h2>Sabores que cuentan nuestra historia</h2>
            <p>Ruta del sabor · Restaurantes de la guía SITUR Sotaquirá</p>
          </Editorial>

          {list ? (
            <DirectoryArea>
              <PlaceDirectory
                id="gastro-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} lugares`} title="Todos los lugares para comer"
                items={PLACES} renderDetail={RestaurantDetail} onClose={closeList} onPreview={setPreview}
              />
            </DirectoryArea>
          ) : (
            <>
              <BigNum aria-hidden="true" key={`n${active}`}>{pad(active + 1)}</BigNum>
              <Aside>
                <Postal key={`p${active}`} aria-hidden="true">
                  <img src={r.photo} alt="" decoding="async" />
                  <figcaption>{r.dish}</figcaption>
                </Postal>
              </Aside>

              <Info>
                <div className="anim" key={r.id}>
                  <p className="tags"><span className="cat">{r.kind} · {r.category}</span></p>
                  <h3 id="parada-actual"><span className="sr-only">{r.kind} </span>{r.short}</h3>
                  <p className="dish"><Pot size={20} />{r.dish}</p>
                  <p className="desc">{r.description}</p>
                  <p className="meta">
                    <span><Pin size={16} />{r.sector}</span>
                    <span><Clock size={16} />{r.hours || 'Horario por confirmar'}</span>
                    <span>{r.price ? <b aria-hidden="true">{'$'.repeat(r.price)}</b> : null}<span className="sr-only">Precio: </span>{PRICE_LABEL[r.price || 0]}</span>
                  </p>
                </div>
                <div className="actions">
                  <PrimaryButton ref={openBtn} type="button" onClick={() => setOpen(r)} aria-haspopup="dialog" aria-describedby="parada-actual"><Storefront />Ver restaurante<ArrowRight /></PrimaryButton>
                </div>
              </Info>
            </>
          )}
        </Main>

        <Controls style={{ display: list ? 'none' : undefined }}>
          <ControlRow>
          <SeeAllButton ref={allBtn} type="button" onClick={openList}><SeeAllIcon size={18} />Ver todos los lugares para comer</SeeAllButton>
          <NavBox>
            <p className="count" aria-hidden="true">{pad(active + 1)}<small>/ {pad(N)}</small></p>
            <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Restaurante anterior"><ChevronLeft /></button>
            <button type="button" onClick={() => goTo(active + 1)} disabled={active === N - 1} aria-label="Restaurante siguiente"><ChevronRight /></button>
          </NavBox>
          </ControlRow>
          <Bar aria-hidden="true"><i /></Bar>
          <Minis ref={minis} id="paradas" aria-label="Lugares destacados del recorrido" tabIndex={-1}>
            {FEATURED.map((x, i) => (
              <li key={x.id}>
                <Mini
                  ref={(el) => { btns.current[i] = el; }} type="button"
                  aria-current={i === active} onClick={() => goTo(i)} onKeyDown={(e) => onKey(e, i)}
                  aria-label={`Parada ${i + 1} de ${N}: ${x.name}, ${x.dish}`}
                >
                  <span className="ph"><img src={x.photo} alt="" decoding="async" /></span>
                  <span className="tx">
                    <span className="n">{pad(i + 1)}</span>
                    <strong>{x.short}</strong>
                    <span className="d">{x.dish}</span>
                  </span>
                </Mini>
              </li>
            ))}
          </Minis>
        </Controls>

        </div>
        <p className="sr-only" aria-live="polite">{list ? '' : `Parada ${active + 1} de ${N}: ${r.name}. ${r.dish}.`}</p>
      </Stage>
      <RestaurantDialog restaurant={open} onClose={() => setOpen(null)} />
    </Wrapper>
  );
}
