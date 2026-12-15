import { useState } from 'react';
import styled from '@emotion/styled';
import { ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import { imgResp } from '@/lib/fotosPrueba';

const Row = styled.div`
  grid-area: thumbs; display: flex; align-items: center; justify-content: center; gap: .55rem;
  padding: .6rem clamp(.8rem, 2vw, 1.6rem) clamp(1rem, 4svh, 2.5rem) clamp(1rem, 4.5vw, 3.2rem);
  /* En móviles bajos no hay espacio vertical: se omite para que nada se solape. */
  @media (max-width: 699px) and (max-height: 720px) { display: none; }
`;
const Arrow = styled.button`
  flex: none; display: grid; place-items: center; width: 30px; height: 30px; border-radius: 50%; cursor: pointer;
  background: rgb(20 33 31 / .75); border: 1px solid rgb(246 247 244 / .35); backdrop-filter: blur(6px); transition: border-color .3s, opacity .3s;
  &:hover:not(:disabled) { border-color: ${({ theme }) => theme.color.goldLt}; }
  &:disabled { opacity: .3; cursor: default; }
`;
const Thumbs = styled.div`display: flex; gap: .55rem;`;
const Thumb = styled.button`
  position: relative; flex: none; width: clamp(74px, 8.6vw, 132px); aspect-ratio: .82; padding: 0; overflow: hidden; cursor: pointer;
  border-radius: ${({ theme }) => theme.radius}; background: ${({ theme }) => theme.color.paramo};
  border: 2px solid ${({ active, theme }) => (active ? theme.color.gold : 'rgb(246 247 244 / .8)')};
  box-shadow: ${({ active }) => (active ? '0 0 0 3px rgb(201 162 39 / .3), ' : '')}0 8px 20px rgb(0 0 0 / .4);
  transition: border-color .3s, transform .4s ${({ theme }) => theme.ease};
  &:hover { transform: translateY(-3px); }
  img { width: 100%; height: 100%; object-fit: cover; }
`;

/** Miniaturas del evento: ventana de 2 fotos con flechas; elegir una la lleva al fondo. */
export default function PhotoStrip({ photos, activeIdx, onSelect }) {
  const [offset, setOffset] = useState(0);
  const n = photos.length;
  const shown = Math.min(2, n);
  const move = (d) => setOffset((o) => (o + d + n) % n);
  return (
    <Row role="group" aria-label="Fotografías del evento">
      <Arrow type="button" onClick={() => move(-1)} disabled={n <= shown} aria-label="Fotos anteriores"><ChevronLeft /></Arrow>
      <Thumbs>
        {Array.from({ length: shown }, (_, k) => {
          const idx = (offset + k) % n;
          const p = photos[idx];
          return (
            <Thumb key={`${p.src}-${idx}`} type="button" active={idx === activeIdx} aria-pressed={idx === activeIdx} aria-label={`Ver foto: ${p.alt}`} onClick={() => onSelect(idx)}>
              <img src={p.src} {...imgResp(p.src, '260px')} alt="" loading="lazy" decoding="async" style={{ objectPosition: p.position }} />
            </Thumb>
          );
        })}
      </Thumbs>
      <Arrow type="button" onClick={() => move(1)} disabled={n <= shown} aria-label="Fotos siguientes"><ChevronRight /></Arrow>
    </Row>
  );
}
