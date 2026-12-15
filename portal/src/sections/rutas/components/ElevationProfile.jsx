import { useMemo, useState } from 'react';
import styled from '@emotion/styled';

const Figure = styled.figure`
  display: grid; gap: .3rem;
  svg { width: 100%; height: auto; display: block; touch-action: pan-y; }
  svg.interactive { cursor: crosshair; }
  svg:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; border-radius: 6px; }
  figcaption { font-size: .72rem; color: ${({ theme }) => theme.color.mist}; }
  text { font: 600 9px ${({ theme }) => theme.font.sans}; fill: ${({ theme }) => theme.color.mist}; }
`;

/**
 * Perfil de elevación a partir de los puntos del GPX (solo si todos traen altitud).
 * `onPoint(punto | null)`: al pasar el puntero o usar ← → sobre el perfil, avisa qué punto del trazado se señala
 * (el mapa lo resalta).
 */
export default function ElevationProfile({ gpx, onPoint, officialKm }) {
  const [hi, setHi] = useState(null);
  const W = 600, H = 150, PAD = { l: 38, r: 8, t: 10, b: 20 };
  const d = useMemo(() => {
    const pts = gpx.points;
    const step = Math.max(1, Math.floor(pts.length / 300));
    const s = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
    const min = Math.min(...s.map((p) => p.ele)), max = Math.max(...s.map((p) => p.ele));
    const span = Math.max(1, max - min), total = gpx.distance || 1;
    // El GPX está simplificado y mide algo menos: el eje se escala a la distancia oficial de la fuente.
    const scale = officialKm ? (officialKm * 1000) / total : 1;
    const kmAt = (p) => ((p.d * scale) / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 });
    const x = (p) => PAD.l + (p.d / total) * (W - PAD.l - PAD.r);
    const y = (p) => PAD.t + (1 - (p.ele - min) / span) * (H - PAD.t - PAD.b);
    const line = s.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p).toFixed(1)}`).join('');
    const area = `${line}L${x(s[s.length - 1]).toFixed(1)} ${H - PAD.b}L${PAD.l} ${H - PAD.b}Z`;
    return { s, x, y, kmAt, line, area, min: Math.round(min), max: Math.round(max), km: ((total * scale) / 1000).toLocaleString('es-CO', { maximumFractionDigits: 2 }) };
  }, [gpx, officialKm]);
  const pick = (i) => { const v = i == null ? null : Math.max(0, Math.min(d.s.length - 1, i)); setHi(v); onPoint?.(v == null ? null : d.s[v]); };
  const fromEvent = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - r.left) / r.width) * W;
    let best = 0, bd = Infinity;
    d.s.forEach((p, i) => { const dd = Math.abs(d.x(p) - px); if (dd < bd) { bd = dd; best = i; } });
    pick(best);
  };
  const onKey = (e) => {
    const step = Math.max(1, Math.round(d.s.length / 40));
    if (e.key === 'ArrowRight') { e.preventDefault(); pick((hi ?? -1) + step); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); pick((hi ?? d.s.length) - step); }
    else if (e.key === 'Escape' && hi != null) { e.stopPropagation(); pick(null); }
  };
  const cur = hi != null ? d.s[hi] : null;

  return (
    <Figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" className={onPoint ? 'interactive' : undefined}
        aria-label={`Perfil de elevación: de ${d.min} a ${d.max} metros sobre el nivel del mar en ${d.km} km${onPoint ? '. Use las flechas izquierda y derecha para señalar un punto en el mapa' : ''}`}
        {...(onPoint ? { tabIndex: 0, onPointerMove: fromEvent, onPointerDown: fromEvent, onPointerLeave: (e) => e.pointerType === 'mouse' && pick(null), onKeyDown: onKey, onBlur: () => pick(null) } : {})}>
        <defs><linearGradient id="perfil-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9A227" stopOpacity=".55" /><stop offset="1" stopColor="#C9A227" stopOpacity=".05" /></linearGradient></defs>
        <line x1={PAD.l} x2={W - PAD.r} y1={PAD.t} y2={PAD.t} stroke="rgb(255 255 255 / .12)" />
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="rgb(255 255 255 / .25)" />
        <path d={d.area} fill="url(#perfil-g)" />
        <path d={d.line} fill="none" stroke="#F0D77C" strokeWidth="2" strokeLinejoin="round" />
        <text x={PAD.l - 4} y={PAD.t + 3} textAnchor="end">{d.max} m</text>
        <text x={PAD.l - 4} y={H - PAD.b} textAnchor="end">{d.min} m</text>
        <text x={PAD.l} y={H - 5}>0 km</text>
        <text x={W - PAD.r} y={H - 5} textAnchor="end">{d.km} km</text>
        {cur && (
          <g aria-hidden="true">
            <line x1={d.x(cur)} x2={d.x(cur)} y1={PAD.t} y2={H - PAD.b} stroke="#F6F7F4" strokeOpacity=".6" strokeDasharray="3 3" />
            <circle cx={d.x(cur)} cy={d.y(cur)} r="5" fill="#F0D77C" stroke="#14211F" strokeWidth="2" />
            <text x={Math.min(W - 70, d.x(cur) + 8)} y={PAD.t + 12} style={{ fill: '#F6F7F4' }}>{d.kmAt(cur)} km · {Math.round(cur.ele)} m</text>
          </g>
        )}
      </svg>
      {onPoint && <p className="sr-only" aria-live="polite">{cur ? `Kilómetro ${d.kmAt(cur)} aproximado, ${Math.round(cur.ele)} metros` : ''}</p>}
      <figcaption>Perfil de elevación con las altitudes del GPX. Distancias aproximadas, ajustadas a la distancia de la fuente.</figcaption>
    </Figure>
  );
}
