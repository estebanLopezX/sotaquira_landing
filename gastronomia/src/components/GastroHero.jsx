import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '../theme';
import { GoldLink } from './GoldButton';
import { ArrowRight, Pot, Barn, Wheat, HomeHeart, Storefront } from './Icons';
import fondo from '../assets/fondo-cocido.webp';
import caballo from '../assets/caballo-v2.webp';

const FEATURES = [
  { label: 'Tradición', icon: Pot },
  { label: 'Producto local', icon: Barn },
  { label: 'Receta boyacense', icon: Wheat },
  { label: 'Sabores de casa', icon: HomeHeart },
];

const fadeUp = keyframes`from { opacity: 0; transform: translateY(18px); } to { opacity: 1; transform: none; }`;
const slideIn = keyframes`from { opacity: 0; transform: translateX(40px); } to { opacity: 1; transform: none; }`;
const breathe = keyframes`from { transform: scale(1.06); } to { transform: scale(1); }`;

const Hero = styled.div`
  position: relative; isolation: isolate; overflow: hidden; color: ${({ theme }) => theme.color.warm};
  background: ${({ theme }) => theme.color.wood};
  display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, .9fr);
  grid-template-areas: 'nav nav' 'title title' 'space horse' 'feats feats';
  padding-bottom: 2.2rem;
  ${mq.desktop} {
    min-height: min(100svh, 900px); padding-bottom: 0;
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, .62fr);
    grid-template-rows: auto auto 1fr;
    grid-template-areas: 'nav nav nav' 'title title horse' 'feats space horse';
  }
`;
const Photo = styled.div`
  position: absolute; inset: 0; z-index: -1; pointer-events: none; overflow: hidden;
  img { width: 100%; height: 100%; object-fit: cover; object-position: 42% 70%; animation: ${breathe} 2.4s ${({ theme }) => theme.ease} both; }
  &::after {
    content: ''; position: absolute; inset: 0;
    background: linear-gradient(180deg, rgb(18 11 6 / .82) 0%, rgb(18 11 6 / .35) 30%, rgb(18 11 6 / .1) 55%, rgb(18 11 6 / .85) 100%);
  }
  ${mq.desktop} {
    img { object-position: 50% 60%; }
    &::after {
      background:
        linear-gradient(90deg, rgb(18 11 6 / .88) 0%, rgb(18 11 6 / .5) 30%, transparent 55%, rgb(18 11 6 / .25) 100%),
        linear-gradient(180deg, rgb(18 11 6 / .7) 0%, transparent 25%, transparent 75%, rgb(18 11 6 / .6) 100%);
    }
  }
`;
const Title = styled.div`
  grid-area: title; position: relative; z-index: 2; padding: 1rem clamp(1rem, 4.5vw, 3.2rem) 0;
  animation: ${fadeUp} .8s ${({ theme }) => theme.ease} both;
  h1 { font: 400 clamp(2.15rem, 5vw, 4.1rem)/1.04 ${({ theme }) => theme.font.serif}; letter-spacing: -.01em; max-width: 15ch; text-wrap: balance; text-shadow: 0 2px 22px rgb(0 0 0 / .55); }
  p { margin-top: .9rem; font-size: clamp(1rem, 1.35vw, 1.15rem); color: ${({ theme }) => theme.color.mist}; }
  ${mq.desktop} { padding-top: clamp(1.6rem, 5vh, 4rem); }
`;
const Feats = styled.div`
  grid-area: feats; position: relative; z-index: 2; padding: 1.4rem clamp(1rem, 4.5vw, 3.2rem) 0;
  animation: ${fadeUp} .8s .15s ${({ theme }) => theme.ease} both;
  ul { display: grid; grid-template-columns: 1fr 1fr; gap: .8rem 1rem; }
  li { display: flex; align-items: center; gap: .7rem; font-weight: 500; font-size: .95rem; text-shadow: 0 1px 8px rgb(0 0 0 / .6); }
  li span { flex: none; display: grid; place-items: center; width: 38px; height: 38px; border-radius: 50%; border: 1.5px solid rgb(240 215 124 / .75); color: ${({ theme }) => theme.color.goldLt}; background: rgb(18 11 6 / .5); backdrop-filter: blur(4px); }
  a { margin-top: 1.5rem; }
  ${mq.desktop} { align-self: start; padding-top: 2rem; ul { grid-template-columns: 1fr; gap: .9rem; } }
`;
const Ghost = styled(GoldLink)`
  background: rgb(18 11 6 / .55); color: ${({ theme }) => theme.color.warm}; border: 1.5px solid ${({ theme }) => theme.color.goldLt};
  box-shadow: none; backdrop-filter: blur(4px); svg:first-of-type { color: ${({ theme }) => theme.color.goldLt}; }
`;
const Horse = styled.div`
  grid-area: horse; position: relative; z-index: 1; min-height: 250px; pointer-events: none;
  img {
    position: absolute; bottom: -2.2rem; right: -4%; width: 112%; max-width: 360px; height: auto;
    filter: drop-shadow(0 18px 30px rgb(0 0 0 / .5)); animation: ${slideIn} 1s .25s ${({ theme }) => theme.ease} both;
  }
  ${mq.tablet} { min-height: 360px; img { max-width: 420px; } }
  ${mq.desktop} { min-height: 0; img { bottom: 0; right: 2%; width: min(100%, 520px); max-width: none; } }
`;
const Note = styled.p`
  display: none;
  ${mq.desktop} {
    display: block; position: absolute; z-index: 3; top: calc(${({ theme }) => theme.navH} + 2.4rem); right: 28%;
    font: 600 clamp(1.4rem, 2vw, 1.9rem)/1.05 ${({ theme }) => theme.font.script}; color: ${({ theme }) => theme.color.warm};
    transform: rotate(-9deg); text-align: center; text-shadow: 0 2px 12px rgb(0 0 0 / .7);
    animation: ${fadeUp} 1s .5s ${({ theme }) => theme.ease} both;
    svg { display: block; margin: .2rem auto 0; color: ${({ theme }) => theme.color.gold}; }
  }
`;
const Credit = styled.p`position: absolute; z-index: 2; left: clamp(1rem, 4.5vw, 3.2rem); bottom: .5rem; font-size: .68rem; color: rgb(246 247 244 / .55);`;

export default function GastroHero({ nav }) {
  return (
    <Hero>
      <Photo aria-hidden="true"><img src={fondo} alt="" /></Photo>
      <div style={{ gridArea: 'nav', position: 'relative', zIndex: 5 }}>{nav}</div>

      <Title>
        <h1>Sabores que cuentan nuestra historia</h1>
        <p>Descubre Sotaquirá a través de sus sabores.</p>
      </Title>

      <Horse><img src={caballo} alt="Caballo, mascota institucional de Sotaquirá, con pañuelo verde" width="700" height="930" /></Horse>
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
      <Credit>Foto ilustrativa</Credit>
    </Hero>
  );
}
