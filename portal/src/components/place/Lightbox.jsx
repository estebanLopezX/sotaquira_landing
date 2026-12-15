import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { ChevronLeft, ChevronRight, Close } from '@/components/ui/Icons';
import { useSwipe } from './useSwipe';
import { imgResp } from '@/lib/fotosPrueba';

/*
 * Foto ampliada de la galería: pantalla completa sobre la ficha.
 * Flechas en pantalla, ← / → del teclado, deslizar con el dedo; Escape o la X cierran y el foco vuelve a la foto principal.
 * Solo esta foto se descarga en grande; las vecinas se piden en segundo plano para que el cambio sea inmediato.
 */
const fade = keyframes`from { opacity: 0; } to { opacity: 1; }`;
const Shade = styled.div`
  position: fixed; inset: 0; z-index: 10; display: grid; grid-template-rows: auto minmax(0, 1fr) auto;
  background: rgb(14 11 8 / .985); color: ${({ theme }) => theme.color.marfil};
  animation: ${fade} .25s ease both; touch-action: pan-y pinch-zoom;
  @media (prefers-reduced-motion: reduce) { animation: none; } html[data-movimiento='reducido'] & { animation: none; }
`;
const Top = styled.div`
  display: flex; align-items: center; justify-content: space-between; gap: 1rem; padding: .7rem clamp(.8rem, 2.4vw, 1.6rem);
  font: 600 .9rem ${({ theme }) => theme.font.sans}; letter-spacing: .04em;
`;
const Figure = styled.figure`
  position: relative; margin: 0; min-height: 0; display: grid; place-items: center; padding: 0 clamp(.5rem, 6vw, 5.5rem);
  img { max-width: 100%; max-height: calc(100vh - 150px); max-height: calc(100svh - 150px); object-fit: contain; border-radius: 10px; box-shadow: 0 30px 60px rgb(0 0 0 / .55); user-select: none; -webkit-user-drag: none; }
`;
const Caption = styled.p`
  margin: 0; padding: .8rem clamp(1rem, 4vw, 3rem) max(1rem, env(safe-area-inset-bottom)); text-align: center;
  font-size: .92rem; line-height: 1.4; color: rgb(247 240 225 / .86);
`;
const Round = styled.button`
  display: grid; place-items: center; width: 48px; height: 48px; flex: none; border-radius: 50%; cursor: pointer;
  color: ${({ theme }) => theme.color.goldLt}; background: rgb(255 255 255 / .06); border: 1.5px solid ${({ theme }) => theme.color.gold};
  transition: background .25s, transform .25s;
  &:hover { background: rgb(201 162 39 / .22); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 3px; }
`;
const Side = styled(Round)`
  position: absolute; top: 50%; margin-top: -24px; z-index: 1;
  &[data-dir='prev'] { left: clamp(.4rem, 1.6vw, 1.4rem); } &[data-dir='next'] { right: clamp(.4rem, 1.6vw, 1.4rem); }
  @media (max-width: 699px) { background: rgb(14 11 8 / .55); }
`;

export default function Lightbox({ photos, index, onIndex, onClose, title }) {
  const closeRef = useRef(null);
  const n = photos.length;
  const photo = photos[index];
  const go = (d) => onIndex((index + d + n) % n);
  const swipe = useSwipe((dir) => n > 1 && go(dir));

  useEffect(() => { closeRef.current?.focus({ preventScroll: true }); }, []);
  // Precarga de las fotos vecinas.
  useEffect(() => {
    if (n < 2) return;
    [photos[(index + 1) % n], photos[(index - 1 + n) % n]].forEach((p) => { const im = new Image(); im.src = p.src; });
  }, [index, n, photos]);

  const onKeyDown = (e) => {
    if (e.key === 'Escape') { e.stopPropagation(); onClose(); }
    if (n > 1 && e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (n > 1 && e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };

  return (
    <Shade role="dialog" aria-modal="true" aria-label={`Foto ampliada: ${title}`} onKeyDown={onKeyDown} data-lenis-prevent>
      <Top>
        <span aria-live="polite">{n > 1 ? `Foto ${index + 1} de ${n}` : title}</span>
        <Round ref={closeRef} type="button" onClick={onClose} aria-label="Cerrar foto ampliada (Escape)"><Close size={22} /></Round>
      </Top>
      <Figure {...swipe}>
        <img key={photo.src} src={photo.src} {...imgResp(photo.src)} alt={photo.alt} decoding="async" draggable="false" />
        {n > 1 && <>
          <Side type="button" data-dir="prev" onClick={() => go(-1)} aria-label="Foto anterior"><ChevronLeft size={24} /></Side>
          <Side type="button" data-dir="next" onClick={() => go(1)} aria-label="Foto siguiente"><ChevronRight size={24} /></Side>
        </>}
      </Figure>
      <Caption>{photo.alt}</Caption>
    </Shade>
  );
}
