import styled from '@emotion/styled';
import { asset } from '@/lib/asset';

/**
 * Escena en capas independientes (de atrás hacia adelante): fondo → caballo → sombras.
 * El fondo y el caballo se mueven a distinta velocidad (parallax) y se pueden reemplazar por separado.
 * El fondo es la foto del alojamiento activo: todas las fotos quedan apiladas y la activa aparece
 * con un fundido suave (y un leve acercamiento). Con movimiento reducido el cambio es inmediato.
 */
const Scene = styled.div`position: absolute; inset: 0; z-index: -1; overflow: hidden; background: ${({ theme }) => theme.color.deep};`;
const BgImg = styled.img`
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover; object-position: 60% 50%;
  opacity: 0; transform: scale(1.045); transition: opacity 1.1s ease, transform 2.4s cubic-bezier(.22, .8, .24, 1);
  &[data-on='true'] { opacity: 1; transform: none; }
  &[data-reduced='true'] { transition: none; transform: none; }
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

export default function SceneLayers({ lodgings, active, reduced }) {
  return (
    <Scene aria-hidden="true">
      <div data-parallax="bg" style={{ position: 'absolute', inset: 0 }}>
        {lodgings.map((l, i) => (
          <BgImg key={l.id} src={l.backdrop} alt="" decoding="async" data-on={i === active} data-reduced={reduced}
            loading={i === active ? 'eager' : 'lazy'} fetchPriority={i === active ? 'high' : 'low'} style={{ objectPosition: l.backdropPosition }} />
        ))}
      </div>
      <Horse data-parallax="horse" src={asset('img/hospedaje/caballo-mochila.webp')} loading="lazy" alt="" width="880" height="1199" decoding="async" />
      <Shade />
    </Scene>
  );
}
