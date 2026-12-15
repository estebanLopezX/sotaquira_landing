import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { Close } from '@/components/ui/Icons';
import { Dialog, CloseBtn } from '../components/RouteDialog';
import { useModalScrollLock } from '../components/useModalScrollLock';
import { TRACKS, fmtKm, fmtGain } from '../tracks';
import { colorOf, levelOf, meters } from './data';

const Body = styled.div`
  padding: 1.2rem clamp(1rem, 3vw, 1.6rem) 1.4rem; display: grid; gap: .8rem;
  h2 { font: 400 1.5rem ${({ theme }) => theme.font.serif}; padding-right: 3rem; }
  .scroll { overflow-x: auto; }
  table { width: 100%; border-collapse: collapse; font-size: .82rem; min-width: 460px; }
  th, td { padding: .5rem .55rem; text-align: left; border-bottom: 1px solid rgb(255 255 255 / .1); vertical-align: top; }
  thead th { font: 400 .95rem/1.2 ${({ theme }) => theme.font.serif}; }
  thead th i { display: inline-block; width: 10px; height: 10px; border-radius: 50%; margin-right: .35rem; border: 2px solid #0B1513; }
  tbody th { font: 700 .66rem ${({ theme }) => theme.font.sans}; letter-spacing: .08em; text-transform: uppercase; color: ${({ theme }) => theme.color.mist}; white-space: nowrap; }
  td { font-variant-numeric: tabular-nums; font-weight: 600; }
  td.best { color: ${({ theme }) => theme.color.goldLt}; }
  .o { font-size: .6rem; font-weight: 600; text-transform: none; letter-spacing: 0; opacity: .75; }
  p { font-size: .72rem; color: rgb(227 233 230 / .75); }
`;

/** Tabla comparativa de 2 o 3 recorridos (datos de la fuente y calculados, marcados). */
export default function CompareDialog({ ids, data, open, onClose }) {
  const ref = useRef(null);
  useModalScrollLock(open);
  useEffect(() => {
    const d = ref.current; if (!d) return;
    if (open && !d.open) d.showModal(); else if (!open && d.open) d.close();
  }, [open]);
  const list = ids.map((id) => TRACKS.find((t) => t.id === id)).filter(Boolean);
  const st = (t) => data[t.id]?.stats || {};
  const rows = [
    ['Modalidad', (t) => t.mode],
    ['Distancia', (t) => fmtKm(t), 'fuente'],
    ['Desnivel +', (t) => fmtGain(t), 'fuente'],
    ['Desnivel −', (t) => (st(t).down != null ? `≈ ${meters(st(t).down)}` : 'Por confirmar'), 'calculado'],
    ['Altitud máx.', (t) => (st(t).max != null ? meters(st(t).max) : 'Por confirmar'), 'calculado'],
    ['Altitud mín.', (t) => (st(t).min != null ? meters(st(t).min) : 'Por confirmar'), 'calculado'],
    ['Duración registrada', (t) => t.time || 'Sin dato', 'fuente'],
    ['Dificultad', (t) => levelOf(t) || 'Por confirmar', 'fuente'],
    ['Tipo', (t) => t.shape || 'Por confirmar'],
    ['Acceso', (t) => (t.accessConfirmed === false ? 'Por confirmar' : '—')],
    ['Fuente', (t) => `${t.source.provider}${t.source.author ? ` · ${t.source.author}` : ''}`],
  ];
  return (
    <Dialog ref={ref} onClose={onClose} onCancel={onClose} aria-labelledby="comparar-titulo" data-lenis-prevent style={{ width: 'min(860px, calc(100vw - 1.2rem))' }}>
      {open && (
        <Body>
          <CloseBtn type="button" onClick={onClose} aria-label="Cerrar comparación"><Close size={20} /></CloseBtn>
          <h2 id="comparar-titulo">Comparar recorridos</h2>
          <div className="scroll">
            <table>
              <thead><tr><td />{list.map((t) => <th key={t.id} scope="col"><i style={{ background: colorOf(t.id) }} aria-hidden="true" />{t.name}</th>)}</tr></thead>
              <tbody>
                {rows.map(([label, fn, o]) => (
                  <tr key={label}><th scope="row">{label}{o && <span className="o"> · {o}</span>}</th>{list.map((t) => <td key={t.id}>{fn(t)}</td>)}</tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>«Fuente»: publicado en Strava o Wikiloc. «Calculado»: obtenido del trazado simplificado (aproximado). Los recorridos de Strava omiten 300 m al inicio y al final por privacidad.</p>
        </Body>
      )}
    </Dialog>
  );
}
