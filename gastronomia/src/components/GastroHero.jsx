import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '../theme';
import { GoldLink } from './GoldButton';
import HeroDish from './HeroDish';
import { ArrowRight, Pot, Barn, Wheat, HomeHeart, Storefront } from './Icons';
import fondo from '../assets/iglesia-sol.webp';
import caballo from '../assets/caballo.webp';

const FEATURES = [
  { label: 'Tradición', icon: Pot },
  { label: 'Producto local', icon: Barn },
  { label: 'Receta boyacense', icon: Wheat },
  { label: 'Sabores de casa', icon: HomeHeart },
];

const fadeUp = keyframes`from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; }`;
const slideIn = keyframes`from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; }`;

const Hero = styled.div`
  position: relative; isolation: isolate; overflow: hidden; color: ${({ theme }) => theme.color.warm};
  background: ${({ theme }) => theme.color.wood};
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, .8fr);
  grid-template-areas: 'nav nav' 'title title' 'dish horse' 'feats feats';
  padding-bottom: 2rem;
  ${mq.desktop} {
    min-height: min(100svh, 860px);
    grid-template-columns: minmax(0, .78fr) minmax(0, 1.3fr) minmax(0, .72fr);
    grid-template-rows: auto auto 1fr;
    grid-template-areas: 'nav nav nav' 'title title horse' 'feats dish horse';
    padding-bottom: 0;
  }
`;

/* Fondo: la iglesia al atardecer, desenfocada como si se viera desde la ventana del restaurante, y una mesa de madera. */
const Backdrop = styled.div`
  position: absolute; inset: 0; z-index: -1; pointer-events: none;
  &::before {
    content: ''; position: absolute; inset: -30px; background: url(${fondo}) center 30% / cover no-repeat;
    filter: blur(7px) saturate(.85) brightness(.55);
  }
  &::after {
    content: ''; position: absolute; inset: 0;
    background:
      radial-gradient(60% 50% at 52% 58%, rgb(255 176 90 / .22), transparent 70%),
      linear-gradient(90deg, rgb(20 12 6 / .92) 0%, rgb(20 12 6 / .55) 45%, rgb(20 12 6 / .35) 70%, rgb(20 12 6 / .7) 100%),
      linear-gradient(180deg, rgb(20 12 6 / .75) 0%, transparent 22%);
  }
`;
const Table = styled.div`
  position: absolute; left: 0; right: 0; bottom: 0; height: 46%; z-index: -1; pointer-events: none;
  background:
    linear-gradient(180deg, rgb(0 0 0 / .55), transparent 18%, transparent 70%, rgb(0 0 0 / .5)),
    repeating-linear-gradient(90deg, transparent 0 calc(25% - 2px), rgb(0 0 0 / .22) calc(25% - 2px) 25%),
    repeating-linear-gradient(178deg, rgb(255 255 255 / .03) 0 3px, transparent 3px 9px),
    linear-gradient(180deg, #4A2C18, #2A170B);
  border-top: 2px solid rgb(255 200 140 / .12);
  ${mq.desktop} { height: 36%; }
`;

const Title = styled.div`
  grid-area: title; position: relative; z-index: 2; padding: 1.2rem clamp(1rem, 4.5vw, 3.2rem) 0;
  animation: ${fadeUp} .8s ${({ theme }) => theme.ease} both;
  h1 { font: 400 clamp(2.1rem, 5.2vw, 4rem)/1.05 ${({ theme }) => theme.font.serif}; letter-spacing: -.01em; text-wrap: balance; max-width: 15ch; text-shadow: 0 2px 18px rgb(0 0 0 / .5); }
  p { margin-top: .9rem; font-size: clamp(1rem, 1.4vw, 1.15rem); color: ${({ theme }) => theme.color.mist}; }
  ${mq.desktop} { padding-top: clamp(2rem, 6vh, 4.5rem); }
`;
const Feats = styled.div`
  grid-area: feats; position: relative; z-index: 2; padding: 1.2rem clamp(1rem, 4.5vw, 3.2rem) 0;
  animation: ${fadeUp} .8s .15s ${({ theme }) => theme.ease} both;
  ul { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem 1rem; }
  li { display: flex; align-items: center; gap: .7rem; font-weight: 500; font-size: .95rem; }
  li span { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid rgb(240 215 124 / .7); color: ${({ theme }) => theme.color.goldLt}; background: rgb(20 12 6 / .45); }
  a { margin-top: 1.5rem; }
  ${mq.desktop} {
    align-self: start; padding-top: 1.8rem;
    ul { grid-template-columns: 1fr; gap: .85rem; }
  }
`;
const Ghost = styled(GoldLink)`
  background: rgb(20 12 6 / .55); color: ${({ theme }) => theme.color.warm}; border: 1.5px solid ${({ theme }) => theme.color.goldLt};
  box-shadow: none; svg:first-of-type { color: ${({ theme }) => theme.color.goldLt}; }
`;

const Dish = styled.div`
  grid-area: dish; position: relative; z-index: 1; align-self: end;
  width: 116%; margin: 0 0 -.5rem -4%;
  animation: ${fadeUp} 1s .1s ${({ theme }) => theme.ease} both;
  ${mq.desktop} { width: 112%; max-width: 760px; margin: -3.5rem 0 3% -8%; }
`;

const Horse = styled.div`
  grid-area: horse; position: relative; z-index: 1; min-height: 230px; pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, #000 82%, transparent); mask-image: linear-gradient(180deg, #000 82%, transparent);
  img {
    position: absolute; top: 4px; right: -6%; width: 118%; max-width: none; height: auto;
    filter: drop-shadow(0 18px 26px rgb(0 0 0 / .45)); animation: ${slideIn} 1s .25s ${({ theme }) => theme.ease} both;
  }
  ${mq.tablet} { min-height: 320px; img { width: 100%; right: -4%; } }
  ${mq.desktop} { min-height: 0; img { top: 18%; right: 4%; width: min(92%, 420px); } }
`;
const Note = styled.p`
  display: none;
  ${mq.desktop} {
    display: block; position: absolute; z-index: 3; top: calc(${({ theme }) => theme.navH} + 2.2rem); right: 21%;
    font: 600 clamp(1.4rem, 2vw, 1.85rem)/1.05 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.warm};
    transform: rotate(-9deg); text-align: center; text-shadow: 0 2px 10px rgb(0 0 0 / .6);
    animation: ${fadeUp} 1s .5s ${({ theme }) => theme.ease} both;
    svg { display: block; margin: .2rem auto 0; color: ${({ theme }) => theme.color.gold}; }
  }
`;

export default function GastroHero({ nav }) {
  return (
    <Hero>
      <Backdrop aria-hidden="true" />
      <Table aria-hidden="true" />
      <div style={{ gridArea: 'nav', position: 'relative', zIndex: 5 }}>{nav}</div>

      <Title>
        <h1>Sabores que cuentan nuestra historia</h1>
        <p>Descubre Sotaquirá a través de sus sabores.</p>
      </Title>

      <Dish><HeroDish /></Dish>

      <Horse><img src={caballo} alt="Caballo, mascota institucional de Sotaquirá, con pañuelo verde" width="672" height="1582" /></Horse>
      <Note>
        El buen sabor<br />también es parte<br />de nuestra historia
        <svg width="120" height="14" viewBox="0 0 120 14" aria-hidden="true"><path d="M3 10 C40 2 80 2 117 8" stroke="currentColor" strokeWidth="3" fill="none" strokeLinecap="round" /></svg>
      </Note>

      <Feats>
        <ul aria-label="Lo que encontrarás">
          {FEATURES.map(({ label, icon: Icon }) => <li key={label}><span><Icon size={19} /></span>{label}</li>)}
        </ul>
        <Ghost href="#donde-comer"><Storefront size={18} />Ver restaurantes<ArrowRight size={16} /></Ghost>
      </Feats>
    </Hero>
  );
}
