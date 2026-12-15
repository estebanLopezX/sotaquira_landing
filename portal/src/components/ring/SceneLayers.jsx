import styled from '@emotion/styled';
import { imgResp } from '@/lib/fotosPrueba';

/**
 * Escena en capas (de atrás hacia adelante): fondo → sombras. El fondo tiene un parallax suave.
 * El fondo es la foto del lugar activo (alojamiento o restaurante): todas las fotos quedan apiladas y la activa aparece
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
const Shade = styled.div`position: absolute; inset: 0; pointer-events: none; background:
  linear-gradient(180deg, rgb(var(--tint, 8 16 14) / .6) 0%, transparent 20%),
  linear-gradient(0deg, rgb(var(--tint, 8 16 14) / .97) 0%, rgb(var(--tint, 8 16 14) / .8) 24%, transparent 54%),
  linear-gradient(90deg, rgb(var(--tint, 8 16 14) / .72) 0%, rgb(var(--tint, 8 16 14) / .3) 42%, transparent 68%);`;

export default function SceneLayers({ items, active, reduced }) {
  return (
    <Scene aria-hidden="true">
      <div data-parallax="bg" style={{ position: 'absolute', inset: 0 }}>
        {items.map((l, i) => (
          <BgImg key={l.id} src={l.backdrop} {...imgResp(l.backdrop)} alt="" decoding="async" data-on={i === active} data-reduced={reduced}
            loading={i === active ? 'eager' : 'lazy'} fetchPriority={i === active ? 'high' : 'low'} style={{ objectPosition: l.backdropPosition }} />
        ))}
      </div>
      <Shade />
    </Scene>
  );
}
