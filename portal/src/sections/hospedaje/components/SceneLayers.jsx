import styled from '@emotion/styled';
import { asset } from '@/lib/asset';

/**
 * Escena en capas independientes (de atrás hacia adelante): fondo → caballo → sombras.
 * El fondo y el caballo se mueven a distinta velocidad (parallax) y se pueden reemplazar por separado.
 */
const Scene = styled.div`position: absolute; inset: 0; z-index: -1; overflow: hidden; background: ${({ theme }) => theme.color.deep};`;
const BgImg = styled.img`
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 60% 50%; will-change: transform;
  /* Retrato (móvil / tablet vertical): la escena completa arriba; el degradado la funde con el contenido. */
  @media (max-aspect-ratio: 1/1) { height: clamp(300px, 56svh, 760px); object-position: 70% 0%; }
`;
const Horse = styled.img`
  position: absolute; right: -14vw; bottom: -5svh; height: 88svh; width: auto; max-width: none; pointer-events: none; will-change: transform;
  filter: drop-shadow(0 24px 40px rgb(0 0 0 / .45));
  @media (max-aspect-ratio: 1/1) {
    right: -6vw; bottom: auto; top: calc(${({ theme }) => theme.navH} + 1svh); height: 30svh;
    -webkit-mask-image: linear-gradient(180deg, #000 72%, transparent 100%); mask-image: linear-gradient(180deg, #000 72%, transparent 100%);
  }
`;
const Shade = styled.div`position: absolute; inset: 0; pointer-events: none; background:
  linear-gradient(180deg, rgb(8 16 14 / .6) 0%, transparent 20%),
  linear-gradient(0deg, rgb(8 16 14 / .97) 0%, rgb(8 16 14 / .8) 24%, transparent 54%),
  linear-gradient(90deg, rgb(8 16 14 / .72) 0%, rgb(8 16 14 / .3) 42%, transparent 68%);`;

export default function SceneLayers() {
  return (
    <Scene aria-hidden="true">
      <div data-parallax="bg" style={{ position: 'absolute', inset: 0 }}>
        <BgImg src={asset('img/hospedaje/fondo-casa.webp')} loading="lazy" alt="" fetchPriority="high" decoding="async" />
      </div>
      <Horse data-parallax="horse" src={asset('img/hospedaje/caballo-mochila.webp')} loading="lazy" alt="" width="880" height="1199" decoding="async" />
      <Shade />
    </Scene>
  );
}
