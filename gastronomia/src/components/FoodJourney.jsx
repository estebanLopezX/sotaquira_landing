import { useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '../theme';
import { RESTAURANTS } from '../data/restaurants';
import { useScrollSteps } from '../hooks/useScrollSteps';
import { GoldButton } from './GoldButton';
import RestaurantDialog from './RestaurantDialog';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Pin, Pot, Storefront } from './Icons';
import caballo from '../assets/caballo-v2.webp';

const N = RESTAURANTS.length;
const pad = (n) => String(n).padStart(2, '0');
const PRICE = ['', 'Económico', 'Moderado', 'Especial'];

/* ---------- Estructura ---------- */
// El contenedor mide varias pantallas de alto; dentro, el escenario queda fijo (sticky) mientras se hace scroll.
const Wrapper = styled.section`
  position: relative; height: calc(100svh + ${N - 1} * 75svh + 40svh);
  background: ${({ theme }) => theme.color.wood}; color: ${({ theme }) => theme.color.warm};
`;
const Stage = styled.div`
  position: sticky; top: 0; height: 100svh; overflow: hidden; isolation: isolate;
  display: grid; grid-template-columns: minmax(0, 1fr); grid-template-rows: auto 1fr auto; gap: 1rem;
  padding: clamp(1rem, 3.5vh, 2rem) var(--px) clamp(1.1rem, 4vh, 2.4rem);
  --px: clamp(1rem, 4.5vw, 3.2rem);
  --card: min(64vw, 270px); --gap: .8rem;
  ${mq.tablet} { --card: clamp(210px, 26vw, 280px); --gap: 1rem; }
  ${mq.desktop} { --gap: 1.15rem; --card: min(330px, calc((100vw - 2 * var(--px) - 3 * var(--gap)) / 4.25)); }
`;

/* ---------- Fondos ---------- */
const Backs = styled.div`
  position: absolute; inset: 0; z-index: -2;
  img {
    position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 50% 62%;
    opacity: 0; transform: scale(1.12); filter: saturate(.9);
    transition: opacity 1.1s ${({ theme }) => theme.ease}, transform 7s cubic-bezier(.2, .6, .2, 1);
  }
  img[data-on='true'] { opacity: 1; transform: scale(1.02); }
  ${mq.desktop} { img { object-position: 62% 60%; } }
`;
const Shade = styled.div`
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  background:
    linear-gradient(180deg, rgb(16 10 5 / .78) 0%, rgb(16 10 5 / .25) 22%, rgb(16 10 5 / .35) 45%, rgb(16 10 5 / .92) 72%, rgb(16 10 5 / .97) 100%);
  ${mq.desktop} {
    background:
      linear-gradient(90deg, rgb(16 10 5 / .92) 0%, rgb(16 10 5 / .62) 32%, rgb(16 10 5 / .05) 60%, rgb(16 10 5 / .2) 100%),
      linear-gradient(180deg, rgb(16 10 5 / .6) 0%, transparent 22%, transparent 55%, rgb(16 10 5 / .88) 100%);
  }
`;
/* Número gigante de contorno, detrás del texto. */
const BigNum = styled.span`
  position: absolute; z-index: -1; right: -2vw; top: 8vh; pointer-events: none; user-select: none;
  font: 400 clamp(9rem, 34vw, 26rem)/.8 ${({ theme }) => theme.font.serif}; letter-spacing: -.04em;
  color: transparent; -webkit-text-stroke: 1.5px rgb(240 215 124 / .32);
  transition: opacity .6s;
  ${mq.desktop} { right: auto; left: 33vw; top: 14vh; }
`;

/* ---------- Barra superior ---------- */
const Top = styled.header`
  display: flex; align-items: flex-end; justify-content: space-between; gap: 1rem;
  .eyebrow { display: flex; align-items: center; gap: .55rem; white-space: nowrap; font-size: .7rem; font-weight: 700; letter-spacing: .22em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; }
  .eyebrow::before { content: ''; width: 26px; height: 1.5px; background: currentColor; }
  .eyebrow .wide { display: none; } ${mq.tablet} { .eyebrow { gap: .55rem; } .eyebrow .wide { display: inline; } }
  h2 { margin-top: .35rem; font: 400 clamp(1.45rem, 2.6vw, 2.2rem)/1.1 ${({ theme }) => theme.font.serif}; }
`;
const Nav = styled.div`
  display: flex; align-items: center; gap: .9rem; flex: none;
  .count { font: 400 1.6rem/1 ${({ theme }) => theme.font.serif}; font-variant-numeric: tabular-nums; }
  .count small { font: 500 .8rem ${({ theme }) => theme.font.sans}; color: rgb(246 247 244 / .6); margin-left: .25rem; }
  .bars { display: none; gap: 5px; }
  .bars i { width: 26px; height: 3px; border-radius: 2px; background: rgb(246 247 244 / .22); transition: background .4s, width .4s; }
  .bars i[data-on='true'] { background: ${({ theme }) => theme.color.gold}; width: 42px; }
  button { width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%; cursor: pointer;
    border: 1px solid rgb(246 247 244 / .35); background: rgb(16 10 5 / .4); color: ${({ theme }) => theme.color.warm}; backdrop-filter: blur(6px); transition: background .25s, border-color .25s; }
  button:hover:not(:disabled) { background: ${({ theme }) => theme.color.gold}; border-color: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; }
  button:disabled { opacity: .35; cursor: default; }
  .arrows { display: none; gap: .5rem; }
  ${mq.tablet} { .bars, .arrows { display: flex; } }
`;

/* ---------- Ficha del negocio ---------- */
const rise = keyframes`from { opacity: 0; transform: translateY(22px); filter: blur(4px); } to { opacity: 1; transform: none; filter: none; }`;
const Info = styled.div`
  align-self: end; max-width: 34rem; display: grid; gap: .65rem; text-shadow: 0 1px 14px rgb(0 0 0 / .45);
  & > * { animation: ${rise} .7s ${({ theme }) => theme.ease} both; }
  & > *:nth-of-type(2) { animation-delay: .06s; } & > *:nth-of-type(3) { animation-delay: .12s; }
  & > *:nth-of-type(4) { animation-delay: .18s; } & > *:nth-of-type(5) { animation-delay: .24s; } & > *:nth-of-type(6) { animation-delay: .3s; }
  .tags { display: flex; flex-wrap: wrap; gap: .5rem; align-items: center; font-size: .72rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; }
  .tags .cat { color: ${({ theme }) => theme.color.goldLt}; }
  .tags .ej { padding: .15rem .55rem; border-radius: 999px; border: 1px dashed rgb(246 247 244 / .7); color: ${({ theme }) => theme.color.warm}; letter-spacing: .08em; }
  h3 { font: 400 clamp(1.9rem, 4.4vw, 3.6rem)/1.02 ${({ theme }) => theme.font.serif}; letter-spacing: -.01em; text-wrap: balance; }
  .dish { display: flex; align-items: center; gap: .55rem; font: 600 clamp(1.25rem, 2vw, 1.6rem)/1.1 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.goldLt}; }
  .desc { color: rgb(246 247 244 / .86); font-size: .95rem; max-width: 30rem; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden; }
  .meta { display: flex; flex-wrap: wrap; gap: .35rem 1.1rem; font-size: .86rem; color: rgb(246 247 244 / .85); }
  .meta span { display: inline-flex; align-items: center; gap: .4rem; }
  .meta svg { color: ${({ theme }) => theme.color.gold}; }
  .actions { display: flex; flex-wrap: wrap; align-items: center; gap: .6rem 1.2rem; margin-top: .3rem; }
  .actions .next { display: inline-flex; align-items: center; gap: .4rem; border: 0; background: none; cursor: pointer; color: ${({ theme }) => theme.color.warm}; font-weight: 600; font-size: .88rem; padding: .5rem 0; }
  .actions .next:hover { color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-height: 720px) and (max-width: 699px) { .desc { display: none; } }
  @media (max-height: 640px) { .meta { display: none; } }
  ${mq.desktop} { align-self: center; gap: .85rem; .desc { font-size: 1.02rem; } }
`;

/* ---------- Caballo con consejo ---------- */
const pop = keyframes`from { opacity: 0; transform: translateY(8px) scale(.96); } to { opacity: 1; transform: none; }`;
const Guide = styled.aside`
  position: absolute; z-index: 1; pointer-events: none; display: none;
  ${mq.desktop} {
    display: block; right: var(--px); bottom: calc(var(--card) * .5625 + 96px + 3.2rem); width: clamp(170px, 14vw, 230px);
    img { width: 100%; height: auto; filter: drop-shadow(0 16px 26px rgb(0 0 0 / .55)); -webkit-mask-image: linear-gradient(180deg, #000 70%, transparent); mask-image: linear-gradient(180deg, #000 70%, transparent); }
  }
`;
const Bubble = styled.p`
  position: absolute; right: calc(100% - 1rem); top: 8%; width: clamp(200px, 17vw, 250px);
  padding: .8rem 1rem; border-radius: 18px 18px 4px 18px; background: #FFFDF8; color: ${({ theme }) => theme.color.ink};
  font: 600 1.12rem/1.15 ${({ theme }) => theme.font.script}; box-shadow: 0 14px 30px rgb(0 0 0 / .35);
  animation: ${pop} .5s .25s ${({ theme }) => theme.ease} both;
  small { display: block; margin-bottom: .2rem; font: 700 .62rem ${({ theme }) => theme.font.sans}; letter-spacing: .14em; text-transform: uppercase; color: ${({ theme }) => theme.color.terracotta}; }
`;
/* En móvil, el consejo va en una línea con la cabeza del caballo. */
const MiniTip = styled.p`
  display: flex; align-items: center; gap: .6rem; font: 600 1.02rem/1.15 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.warm};
  animation: ${pop} .5s .2s ${({ theme }) => theme.ease} both;
  span.face { flex: none; width: 40px; height: 40px; border-radius: 50%; overflow: hidden; border: 2px solid ${({ theme }) => theme.color.goldLt}; background: ${({ theme }) => theme.color.paramo}; }
  span.face img { width: 170%; max-width: none; margin: -2px 0 0 -30%; }
  ${mq.desktop} { display: none; }
  @media (max-height: 700px) { display: none; }
`;

/* ---------- Carril de tarjetas ---------- */
const Rail = styled.div`
  position: relative; margin-inline: calc(-1 * var(--px)); padding-inline: var(--px);
`;
const Track = styled.ol`
  display: flex; gap: var(--gap); width: max-content;
  transform: translate3d(calc(var(--p, 0) * (var(--card) + var(--gap)) * -1), 0, 0);
  will-change: transform;
`;
const Item = styled.li`
  --d: calc(var(--p, 0) - var(--i));
  width: var(--card); flex: none;
  /* Las tarjetas que ya pasaron se desvanecen hacia la izquierda. */
  opacity: clamp(0, calc(1 - var(--d) * 1.6), 1);
  transform: scale(clamp(.86, calc(1 - var(--d) * .14), 1)); transform-origin: right center;
`;
const Card = styled.button`
  position: relative; width: 100%; display: block; text-align: left; padding: 0; cursor: pointer; overflow: hidden;
  border-radius: 16px; border: 0; background: #FFFDF8; color: ${({ theme }) => theme.color.ink};
  box-shadow: 0 18px 40px -18px rgb(0 0 0 / .7);
  transition: transform .5s ${({ theme }) => theme.ease}, box-shadow .5s, outline-color .3s;
  outline: 2px solid transparent; outline-offset: 3px;
  .ph { position: relative; aspect-ratio: 16 / 10; overflow: hidden; }
  .ph img { width: 100%; height: 100%; object-fit: cover; transition: transform .8s ${({ theme }) => theme.ease}; }
  .ej { position: absolute; top: .5rem; left: .5rem; padding: .12rem .5rem; border-radius: 999px; font-size: .62rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; background: rgb(255 253 248 / .92); color: ${({ theme }) => theme.color.terracotta}; border: 1px dashed currentColor; }
  .now { position: absolute; top: .5rem; right: .5rem; padding: .15rem .55rem; border-radius: 999px; font-size: .62rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; opacity: 0; transform: translateY(-4px); transition: opacity .3s, transform .3s; }
  .bd { display: grid; gap: .2rem; padding: .7rem .85rem .85rem; }
  .n { font: 400 .78rem ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.terracotta}; }
  strong { font-size: .98rem; line-height: 1.2; }
  .c { display: flex; align-items: center; gap: .35rem; font-size: .8rem; color: ${({ theme }) => theme.color.inkSoft}; }
  .c svg { color: ${({ theme }) => theme.color.gold}; }
  &:hover .ph img { transform: scale(1.06); }
  &[aria-current='true'] { transform: translateY(-10px); outline-color: ${({ theme }) => theme.color.gold}; box-shadow: 0 26px 50px -16px rgb(0 0 0 / .85), 0 0 0 6px rgb(201 162 39 / .18); }
  &[aria-current='true'] .now { opacity: 1; transform: none; }
  &:focus-visible { outline-color: ${({ theme }) => theme.color.goldLt}; }
  @media (max-width: 699px) { .c { display: none; } .bd { padding: .55rem .75rem .7rem; } }
  ${mq.desktop} { .ph { aspect-ratio: 16 / 9; } }
  @media (max-height: 700px) { .ph { aspect-ratio: 16 / 8; } }
`;
const Join = styled.li`
  width: var(--card); flex: none; display: grid; align-content: center; gap: .5rem; padding: 1.2rem; border-radius: 16px;
  border: 1.5px dashed rgb(240 215 124 / .55); background: rgb(16 10 5 / .45); backdrop-filter: blur(6px); font-size: .9rem; color: rgb(246 247 244 / .85);
  strong { font: 400 1.2rem/1.15 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.warm}; }
`;
const Progress = styled.div`
  position: relative; height: 2px; margin-top: 1.2rem; border-radius: 2px; background: rgb(246 247 244 / .15); overflow: hidden;
  &::after { content: ''; position: absolute; inset: 0; background: ${({ theme }) => theme.color.gold}; transform-origin: left; transform: scaleX(calc((var(--p, 0) + 1) / ${N})); }
`;

export default function FoodJourney() {
  const { wrapper, target, active, goTo } = useScrollSteps(N);
  const [open, setOpen] = useState(null);
  const btns = useRef([]);
  const r = RESTAURANTS[active];

  const onKey = (e, i) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const j = Math.min(N - 1, Math.max(0, i + d));
    btns.current[j]?.focus({ preventScroll: true });
    goTo(j);
  };

  return (
    <Wrapper ref={wrapper} id="donde-comer" aria-labelledby="donde-comer-title">
      <Stage ref={target}>
        <Backs aria-hidden="true">
          {RESTAURANTS.map((x, i) => <img key={x.id} src={x.background} alt="" data-on={i === active} loading={i ? 'lazy' : 'eager'} decoding="async" />)}
        </Backs>
        <Shade />
        <BigNum aria-hidden="true" key={`n${active}`}>{pad(active + 1)}</BigNum>

        <Top>
          <div>
            <p className="eyebrow">Ruta del sabor<span className="wide">&nbsp;· Contenido de ejemplo</span></p>
            <h2 id="donde-comer-title">¿Dónde quieres comer?</h2>
          </div>
          <Nav>
            <div className="bars" aria-hidden="true">{RESTAURANTS.map((x, i) => <i key={x.id} data-on={i === active} />)}</div>
            <p className="count" aria-hidden="true">{pad(active + 1)}<small>/ {pad(N)}</small></p>
            <div className="arrows">
              <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Restaurante anterior"><ChevronLeft /></button>
              <button type="button" onClick={() => goTo(active + 1)} disabled={active === N - 1} aria-label="Restaurante siguiente"><ChevronRight /></button>
            </div>
          </Nav>
        </Top>

        <Info key={r.id}>
          <p className="tags"><span className="cat">{r.category}</span>{r.example && <span className="ej">Ejemplo</span>}</p>
          <h3>{r.name}</h3>
          <p className="dish"><Pot size={20} />{r.dish}</p>
          <p className="desc">{r.description}</p>
          <p className="meta">
            <span><Pin size={16} />{r.sector}</span>
            <span><Clock size={16} />{r.hours}</span>
            <span aria-label={`Precio: ${PRICE[r.price]}`}><b style={{ color: '#F0D77C' }} aria-hidden="true">{'$'.repeat(r.price)}</b>{PRICE[r.price]}</span>
          </p>
          <div className="actions">
            <GoldButton type="button" onClick={() => setOpen(r)} aria-haspopup="dialog"><Storefront size={18} />Ver restaurante<ArrowRight size={16} /></GoldButton>
            {active < N - 1 && <button type="button" className="next" onClick={() => goTo(active + 1)}>Siguiente: {RESTAURANTS[active + 1].name}<ArrowRight size={15} /></button>}
          </div>
          <MiniTip key={`t${active}`}><span className="face" aria-hidden="true"><img src={caballo} alt="" /></span>«{r.tip}»</MiniTip>
        </Info>

        <Guide aria-label="Consejo del caballo">
          <Bubble key={`b${active}`}><small>Consejo de la casa</small>{r.tip}</Bubble>
          <img src={caballo} alt="" />
        </Guide>

        <Rail>
          <Track aria-label="Restaurantes">
            {RESTAURANTS.map((x, i) => (
              <Item key={x.id} style={{ '--i': i }}>
                <Card
                  ref={(el) => { btns.current[i] = el; }}
                  type="button" aria-current={i === active} onClick={() => goTo(i)} onKeyDown={(e) => onKey(e, i)}
                  aria-label={`${i + 1} de ${N}: ${x.name}, ${x.dish}`}
                >
                  <span className="ph"><img src={x.photo} alt="" loading="lazy" decoding="async" />{x.example && <span className="ej">Ejemplo</span>}<span className="now" aria-hidden="true">Viendo</span></span>
                  <span className="bd">
                    <span className="n">{pad(i + 1)}</span>
                    <strong>{x.name}</strong>
                    <span className="c"><Pot size={14} />{x.dish}</span>
                  </span>
                </Card>
              </Item>
            ))}
            <Join aria-hidden={active < N - 2}>
              <strong>¿Tu restaurante aquí?</strong>
              Pronto los negocios de Sotaquirá podrán inscribirse en el directorio oficial de la Alcaldía.
            </Join>
          </Track>
          <Progress aria-hidden="true" />
        </Rail>

        <p className="sr-only" aria-live="polite">{`Restaurante ${active + 1} de ${N}: ${r.name}. ${r.dish}.`}</p>
      </Stage>
      <RestaurantDialog restaurant={open} onClose={() => { setOpen(null); }} />
    </Wrapper>
  );
}
