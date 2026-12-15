import { useRef } from 'react';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { ChevronLeft, ChevronRight } from '@/components/ui/Icons';
import { useSwipe } from './useSwipe';
import { imgResp } from '@/lib/fotosPrueba';

/*
 * Galería de la ficha: foto principal amplia y fila de miniaturas debajo.
 * - Cada miniatura cambia la foto principal. Flechas en la foto, ← / → con el foco en la galería, deslizar con el dedo.
 * - Pulsar la foto (o «Ampliar») abre la foto en grande (Lightbox).
 * - La foto se muestra completa (contain) sobre una copia desenfocada de sí misma: así las verticales, las panorámicas
 *   y las cuadradas de la guía SITUR se ven bien sin recortes raros.
 * - Con una sola foto no hay miniaturas, flechas ni contador.
 */
const Wrap = styled.div`display: grid; gap: .7rem; min-width: 0;`;
const Main = styled.div`
  position: relative; overflow: hidden; border-radius: 18px; background: ${({ theme }) => theme.color.cocoaDk};
  aspect-ratio: 4 / 3; box-shadow: 0 22px 44px -22px rgb(46 32 23 / .8);
  ${mq.tablet} { aspect-ratio: 16 / 10; }
  .blur { position: absolute; inset: -30px; width: calc(100% + 60px); height: calc(100% + 60px); object-fit: cover; filter: blur(26px) saturate(1.15) brightness(.78); transform: scale(1.05); }
  .ph { position: absolute; inset: 0; width: 100%; height: 100%; object-fit: contain; }
`;
const Zoom = styled.button`
  position: absolute; inset: 0; z-index: 1; width: 100%; padding: 0; border: 0; background: none; cursor: zoom-in;
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: -5px; border-radius: 18px; }
`;
const Badge = styled.span`
  position: absolute; z-index: 2; left: .8rem; bottom: .8rem; display: inline-flex; align-items: center; gap: .4rem; pointer-events: none;
  padding: .34rem .75rem; border-radius: 999px; font: 700 .74rem ${({ theme }) => theme.font.sans}; letter-spacing: .04em;
  color: ${({ theme }) => theme.color.marfil}; background: rgb(20 14 9 / .72); backdrop-filter: blur(6px);
  &[data-pos='right'] { left: auto; right: .8rem; }
`;
const Arrow = styled.button`
  position: absolute; z-index: 2; top: 50%; margin-top: -22px; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 50%; cursor: pointer;
  color: ${({ theme }) => theme.color.cocoaDk}; background: rgb(251 246 234 / .9); border: 0; box-shadow: 0 6px 16px rgb(0 0 0 / .3);
  transition: transform .25s, background .25s;
  &:hover { transform: scale(1.06); background: #FFFDF8; }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.mustard}; outline-offset: 2px; }
  &[data-dir='prev'] { left: .7rem; } &[data-dir='next'] { right: .7rem; }
`;
const Thumbs = styled.ul`
  display: flex; gap: .55rem; margin: 0; padding: 2px 2px 4px; list-style: none; overflow-x: auto; scroll-snap-type: x proximity;
  scrollbar-width: thin; scrollbar-color: ${({ theme }) => theme.color.paperDk} transparent;
  li { flex: none; scroll-snap-align: start; }
`;
const Thumb = styled.button`
  display: block; width: 84px; aspect-ratio: 4 / 3; padding: 0; overflow: hidden; border-radius: 10px; cursor: pointer; position: relative;
  border: 2px solid transparent; background: ${({ theme }) => theme.color.paperDk}; opacity: .78; transition: opacity .25s, border-color .25s, transform .25s;
  ${mq.desktop} { width: 104px; }
  img { display: block; width: 100%; height: 100%; object-fit: cover; }
  &:hover { opacity: 1; transform: translateY(-1px); }
  &[aria-current='true'] { opacity: 1; border-color: ${({ theme }) => theme.color.mustard}; box-shadow: 0 0 0 3px rgb(217 178 58 / .28); }
  &:focus-visible { outline: 3px solid ${({ theme }) => theme.color.bosque}; outline-offset: 2px; }
  .k { position: absolute; left: 4px; bottom: 4px; padding: .05rem .35rem; border-radius: 6px; font: 700 .6rem ${({ theme }) => theme.font.sans};
    letter-spacing: .04em; color: ${({ theme }) => theme.color.marfil}; background: rgb(20 14 9 / .72); }
`;

const KIND = { plato: 'Plato', lugar: 'El lugar' };

export default function Gallery({ photos, index, onIndex, onZoom, zoomRef, name }) {
  const n = photos.length;
  const photo = photos[index];
  const moved = useRef(false);
  const go = (d) => onIndex((index + d + n) % n);
  const swipe = useSwipe((dir) => { moved.current = true; if (n > 1) go(dir); });
  const onKeyDown = (e) => {
    if (n < 2) return;
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  };
  const hasDishes = photos.some((p) => p.kind === 'plato');

  return (
    <Wrap role="group" aria-roledescription="galería" aria-label={`Fotos de ${name}`} onKeyDown={onKeyDown}>
      <Main {...swipe}>
        <img className="blur" src={photo.thumb} alt="" aria-hidden="true" />
        <img className="ph" key={photo.src} src={photo.src} {...imgResp(photo.src, '(max-width: 900px) 100vw, 920px')} alt={photo.alt} decoding="async" fetchpriority={index === 0 ? 'high' : undefined} />
        <Zoom ref={zoomRef} type="button" aria-label={`Ampliar foto${n > 1 ? ` ${index + 1} de ${n}` : ''}: ${photo.alt}`}
          onClick={() => { if (moved.current) { moved.current = false; return; } onZoom(); }} />
        {n > 1 && <>
          <Arrow type="button" data-dir="prev" onClick={() => go(-1)} aria-label="Foto anterior"><ChevronLeft /></Arrow>
          <Arrow type="button" data-dir="next" onClick={() => go(1)} aria-label="Foto siguiente"><ChevronRight /></Arrow>
          <Badge data-pos="right" aria-hidden="true">{index + 1} / {n}</Badge>
        </>}
        {hasDishes && <Badge aria-hidden="true">{KIND[photo.kind] || KIND.lugar}</Badge>}
      </Main>
      {n > 1 && (
        <Thumbs aria-label="Miniaturas">
          {photos.map((p, i) => (
            <li key={p.src}>
              <Thumb type="button" aria-current={i === index ? 'true' : undefined} aria-label={`Ver foto ${i + 1}: ${p.alt}`} onClick={() => onIndex(i)}>
                <img src={p.thumb} alt="" loading="lazy" decoding="async" />
                {hasDishes && p.kind === 'plato' && <span className="k" aria-hidden="true">Plato</span>}
              </Thumb>
            </li>
          ))}
        </Thumbs>
      )}
    </Wrap>
  );
}
