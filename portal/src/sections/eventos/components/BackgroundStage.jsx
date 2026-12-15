import styled from '@emotion/styled';
import { imgResp } from '@/lib/fotosPrueba';

const Layer = styled.div`position: absolute; inset: 0; z-index: -1; overflow: hidden; background: ${({ theme }) => theme.color.deep};`;
const Img = styled.img`
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
  opacity: ${({ active }) => (active ? 1 : 0)};
  transform: scale(${({ active }) => (active ? 1 : 1.08)});
  transition: opacity 1.1s ease, transform 2.8s ${({ theme }) => theme.ease};
`;
const Shade = styled.div`
  position: absolute; inset: 0;
  background:
    linear-gradient(180deg, rgb(8 16 14 / .72) 0%, rgb(8 16 14 / .12) 22%, rgb(8 16 14 / .1) 42%, rgb(10 20 18 / .82) 70%, rgb(10 20 18 / .97) 100%),
    linear-gradient(90deg, rgb(8 16 14 / .5) 0%, transparent 45%);
`;

/** Todas las fotos se montan una vez y se fusionan por opacidad (crossfade sin parpadeo). */
export default function BackgroundStage({ photos, activeSrc }) {
  return (
    <Layer aria-hidden="true">
      {photos.map((p, i) => (
        <Img key={p.src} src={p.src} {...imgResp(p.src)} alt="" active={p.src === activeSrc} style={{ objectPosition: p.position }}
          loading={i === 0 ? 'eager' : 'lazy'} decoding="async" />
      ))}
      <Shade />
    </Layer>
  );
}
