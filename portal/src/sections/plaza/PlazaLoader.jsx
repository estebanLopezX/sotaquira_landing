import styled from '@emotion/styled';
import { asset } from '@/lib/asset';
import outline from './escudo-contorno.json';

/*
 * Cargador de la plaza: escudo de Sotaquirá con un contorno dorado en 3 tramos.
 * Cada tramo se completa con un evento real (modelo descargado, escena compilada, primer fotograma);
 * no hay contadores simulados.
 */
export const STAGES = ['Abriendo el modelo', 'Preparando la plaza', 'Mostrando la plaza'];
const vbW = outline.w + 2 * outline.pad;
const vbH = outline.h + 2 * outline.pad;
const pct = (v, t) => `${((v / t) * 100).toFixed(4)}%`;
const SEG = 95.6;

const Wrap = styled.div`
  position: absolute; inset: 0; z-index: 30; display: flex; flex-direction: column; align-items: center; justify-content: center;
  gap: clamp(14px, 3vh, 26px); padding: 24px 20px; text-align: center; color: ${({ theme }) => theme.color.marfil};
  background: radial-gradient(ellipse at 50% 42%, ${({ theme }) => theme.color.bosque} 0%, ${({ theme }) => theme.color.bosqueDk} 62%);
  transition: opacity .6s ease .12s, visibility 0s linear .75s;
  &[data-listo='true'] { opacity: 0; visibility: hidden; }
`;
const Shield = styled.div`
  position: relative; aspect-ratio: ${vbW} / ${vbH}; width: min(380px, 78vw, calc((100svh - 170px) * ${vbW / vbH}));
  img { position: absolute; left: ${pct(outline.pad, vbW)}; top: ${pct(outline.pad, vbH)}; width: ${pct(outline.w, vbW)}; height: auto; filter: drop-shadow(0 6px 18px rgb(0 0 0 / .35)); }
  svg { position: absolute; inset: 0; width: 100%; height: 100%; overflow: visible; fill: none; stroke-linecap: round; stroke-linejoin: round; }
  path { vector-effect: non-scaling-stroke; stroke: ${({ theme }) => theme.color.gold}; }
  .guia { stroke-width: 1.6px; opacity: .26; stroke-dasharray: ${SEG} 300; }
  .guia[data-activo='true'] { animation: pulso 1.5s ease-in-out infinite; }
  .tramo { stroke-width: 2.2px; transition: stroke-dasharray .45s cubic-bezier(.3,.6,.2,1); }
  @keyframes pulso { 0%, 100% { opacity: .26; } 50% { opacity: .62; } }
`;
const Status = styled.p`
  max-width: 34ch; font: 400 15px/1.35 ${({ theme }) => theme.font.sans}; letter-spacing: .02em; color: ${({ theme }) => theme.color.marfilDk};
  b { font: 400 clamp(21px, 2.2vw, 26px)/1.1 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.marfil}; margin-right: .3em; }
`;

/** `stage`: 1–3 en curso; `fill`: [0–1, 0–1, 0–1] avance de cada tramo; `error`: texto. */
export default function PlazaLoader({ stage, fill, done, error }) {
  return (
    <Wrap data-listo={done} aria-hidden={done}>
      <Shield>
        <img src={asset('img/comun/escudo.webp')} alt="Escudo de Sotaquirá: Virtud y Fortaleza" decoding="sync" />
        <svg viewBox={`0 0 ${vbW} ${vbH}`} aria-hidden="true" focusable="false">
          {[0, 1, 2].map((i) => (
            <path key={`g${i}`} className="guia" d={outline.d} pathLength="300" style={{ strokeDashoffset: -2.2 - i * 100 }} data-activo={!error && stage === i + 1} />
          ))}
          {[0, 1, 2].map((i) => (
            <path key={`t${i}`} className="tramo" d={outline.d} pathLength="300"
              style={{ strokeDashoffset: -2.2 - i * 100, strokeDasharray: `${(fill[i] * SEG).toFixed(2)} 300`, opacity: fill[i] > 0 ? 1 : 0 }} />
          ))}
        </svg>
      </Shield>
      <Status role="status" aria-live="polite">
        {error ? <>No se pudo cargar la escena 3D. {error}</> : <><b>0{stage} / 03</b>— {STAGES[stage - 1]}</>}
      </Status>
    </Wrap>
  );
}
