import { useMemo } from 'react';
import styled from '@emotion/styled';
import { GRADE_COLORS, gradeKind, pointAt, km1 } from './data';

const Fig = styled.figure`
  display: grid; gap: .35rem; margin: 0;
  .head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: .3rem .8rem; }
  .readout { font: 600 .78rem ${({ theme }) => theme.font.sans}; font-variant-numeric: tabular-nums; color: ${({ theme }) => theme.color.warm}; min-height: 1.2em; }
  .readout b { color: ${({ theme }) => theme.color.goldLt}; }
  .legend { display: flex; gap: .7rem; font-size: .68rem; color: ${({ theme }) => theme.color.mist}; }
  .legend i { display: inline-block; width: 14px; height: 4px; border-radius: 2px; margin-right: .3rem; vertical-align: middle; }
  svg { width: 100%; height: auto; display: block; touch-action: pan-y; cursor: crosshair; }
  svg:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; border-radius: 6px; }
  text { font: 600 10px ${({ theme }) => theme.font.sans}; fill: ${({ theme }) => theme.color.mist}; }
  text.tag { fill: ${({ theme }) => theme.color.warm}; font-size: 9.5px; }
  input[type='range'] { width: 100%; accent-color: ${({ theme }) => theme.color.gold}; height: 24px; margin: 0; cursor: pointer; }
  input[type='range']:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  figcaption { font-size: .68rem; line-height: 1.35; color: rgb(227 233 230 / .7); }
`;

const W = 640, H = 150, PAD = { l: 40, r: 10, t: 14, b: 22 };

/**
 * Perfil de elevación interactivo (altitudes del GPX).
 * - Puntero o flechas ← → sobre el perfil → `onCursor(metros)` (el mapa marca ese punto). Esc limpia.
 * - `cursor`: punto señalado desde el mapa o el perfil · `playPos`: avance de la reproducción.
 * - Barra de progreso (range) para mover la reproducción con ratón, dedo o teclado → `onSeek(metros)`.
 * Tramos coloreados por pendiente aproximada (subida > 3 %, bajada < −3 %, llano entre ambos).
 * Distancias escaladas a la distancia oficial de la fuente (aprox.).
 */
export default function ProfileChart({ gpx, stats, cursor, onCursor, playPos, onSeek, name }) {
  const pts = gpx.points;
  const total = pts[pts.length - 1].d;
  const d = useMemo(() => {
    const span = Math.max(1, stats.max - stats.min);
    const lo = stats.min - span * 0.08, hi = stats.max + span * 0.08;
    const x = (m) => PAD.l + (m / total) * (W - PAD.l - PAD.r);
    const y = (e) => PAD.t + (1 - (e - lo) / (hi - lo)) * (H - PAD.t - PAD.b);
    // Un trazo por tipo de pendiente (se dibujan tramo a tramo).
    const segs = { up: '', down: '', flat: '' };
    for (let i = 1; i < pts.length; i += 1) {
      const k = gradeKind((stats.grades[i] + stats.grades[i - 1]) / 2);
      segs[k] += `M${x(pts[i - 1].d).toFixed(1)} ${y(pts[i - 1].ele).toFixed(1)}L${x(pts[i].d).toFixed(1)} ${y(pts[i].ele).toFixed(1)}`;
    }
    const line = pts.map((p, i) => `${i ? 'L' : 'M'}${x(p.d).toFixed(1)} ${y(p.ele).toFixed(1)}`).join('');
    const area = `${line}L${x(total).toFixed(1)} ${H - PAD.b}L${PAD.l} ${H - PAD.b}Z`;
    // Marcas de km (4–6 divisiones redondas sobre la distancia oficial).
    const official = total * stats.scale;
    const stepKm = [0.25, 0.5, 1, 2, 5, 10, 20].find((s) => official / 1000 / s <= 6) || 20;
    const ticks = [];
    for (let k = stepKm; k < official / 1000 - stepKm * 0.4; k += stepKm) ticks.push(k);
    return { x, y, segs, area, ticks, official };
  }, [gpx, stats]); // eslint-disable-line react-hooks/exhaustive-deps

  const kmOf = (m) => km1(m * stats.scale);
  const fromEvent = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    onCursor(Math.max(0, Math.min(total, ((px - PAD.l) / (W - PAD.l - PAD.r)) * total)));
  };
  const onKey = (e) => {
    const step = total / 50;
    if (e.key === 'ArrowRight') { e.preventDefault(); onCursor(Math.min(total, (cursor ?? -step) + step)); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); onCursor(Math.max(0, (cursor ?? total + step) - step)); }
    else if (e.key === 'Home') { e.preventDefault(); onCursor(0); }
    else if (e.key === 'End') { e.preventDefault(); onCursor(total); }
    else if (e.key === 'Escape' && cursor != null) { e.stopPropagation(); onCursor(null); }
  };

  const show = cursor ?? playPos;
  const cur = show != null ? pointAt(pts, show) : null;
  const grade = cur ? stats.grades[cur.i] : null;
  const px = cur ? d.x(cur.d) : 0;

  return (
    <Fig>
      <div className="head">
        <p className="readout" aria-live="polite">
          {cur
            ? <>Km <b>{kmOf(cur.d)}</b> · <b>{Math.round(cur.ele).toLocaleString('es-CO')} m</b> de altitud · pendiente <b>{grade > 0 ? '+' : ''}{Math.round(grade)} %</b></>
            : <>Altitud de <b>{stats.min.toLocaleString('es-CO')}</b> a <b>{stats.max.toLocaleString('es-CO')} m</b></>}
        </p>
        <p className="legend" aria-hidden="true">
          <span><i style={{ background: GRADE_COLORS.up }} />Subida</span>
          <span><i style={{ background: GRADE_COLORS.flat }} />Llano</span>
          <span><i style={{ background: GRADE_COLORS.down }} />Bajada</span>
        </p>
      </div>
      <svg viewBox={`0 0 ${W} ${H}`} tabIndex={0} role="img" data-perfil
        aria-label={`Perfil de elevación de ${name}: de ${stats.min} a ${stats.max} metros. Use las flechas izquierda y derecha para recorrerlo; el mapa marca el punto.`}
        onPointerMove={fromEvent} onPointerDown={fromEvent}
        onPointerLeave={(e) => e.pointerType === 'mouse' && onCursor(null)} onKeyDown={onKey} onBlur={() => onCursor(null)}>
        <defs>
          <linearGradient id="xperfil-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#F0D77C" stopOpacity=".32" /><stop offset="1" stopColor="#F0D77C" stopOpacity=".02" /></linearGradient>
          <clipPath id="xperfil-done"><rect x={PAD.l} y="0" width={playPos != null ? Math.max(0, d.x(playPos) - PAD.l) : 0} height={H} /></clipPath>
        </defs>
        {d.ticks.map((k) => {
          const tx = d.x((k * 1000) / stats.scale);
          return <g key={k}><line x1={tx} x2={tx} y1={PAD.t} y2={H - PAD.b} stroke="rgb(255 255 255 / .07)" /><text x={tx} y={H - 6} textAnchor="middle">{k.toLocaleString('es-CO')}</text></g>;
        })}
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="rgb(255 255 255 / .25)" />
        <path d={d.area} fill="url(#xperfil-g)" />
        {playPos != null && <path d={d.area} fill="rgb(255 255 255 / .16)" clipPath="url(#xperfil-done)" />}
        {Object.entries(d.segs).map(([k, p]) => <path key={k} d={p} fill="none" stroke={GRADE_COLORS[k]} strokeWidth="2.4" strokeLinecap="round" />)}
        <text x={PAD.l - 5} y={d.y(stats.max) + 3} textAnchor="end">{stats.max}</text>
        <text x={PAD.l - 5} y={d.y(stats.min) + 3} textAnchor="end">{stats.min}</text>
        <text x={PAD.l - 5} y={H - 6} textAnchor="end">km</text>
        {/* Máximo y mínimo */}
        <g aria-hidden="true">
          <circle cx={d.x(stats.maxP.d)} cy={d.y(stats.max)} r="3.5" fill="#F6F7F4" />
          <text className="tag" x={Math.min(W - 60, Math.max(PAD.l + 4, d.x(stats.maxP.d) - 26))} y={d.y(stats.max) - 5}>máx. {stats.max} m</text>
          <circle cx={d.x(stats.minP.d)} cy={d.y(stats.min)} r="3.5" fill="#F6F7F4" />
        </g>
        {playPos != null && <line x1={d.x(playPos)} x2={d.x(playPos)} y1={PAD.t} y2={H - PAD.b} stroke="#FFFFFF" strokeWidth="1.5" />}
        {cur && (
          <g aria-hidden="true">
            <line x1={px} x2={px} y1={PAD.t} y2={H - PAD.b} stroke="#F6F7F4" strokeOpacity=".7" strokeDasharray="3 3" />
            <circle cx={px} cy={d.y(cur.ele)} r="5.5" fill="#FFFFFF" stroke="#0B1513" strokeWidth="2.5" />
          </g>
        )}
      </svg>
      {onSeek && (
        <label>
          <span className="sr-only">Posición de la reproducción en el recorrido</span>
          <input type="range" min="0" max={Math.round(total)} step="1" value={Math.round(playPos ?? 0)}
            aria-valuetext={`Kilómetro ${kmOf(playPos ?? 0)} de ${km1(d.official)}`} onChange={(e) => onSeek(+e.target.value)} />
        </label>
      )}
      <figcaption>Calculado del GPX simplificado: altitudes y pendientes aproximadas; distancias ajustadas a la de la fuente.</figcaption>
    </Fig>
  );
}
