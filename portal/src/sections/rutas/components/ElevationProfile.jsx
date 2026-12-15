import { useMemo } from 'react';
import styled from '@emotion/styled';

const Figure = styled.figure`
  display: grid; gap: .3rem;
  svg { width: 100%; height: auto; display: block; }
  figcaption { font-size: .72rem; color: ${({ theme }) => theme.color.mist}; }
  text { font: 600 9px ${({ theme }) => theme.font.sans}; fill: ${({ theme }) => theme.color.mist}; }
`;

/** Perfil de elevación a partir de los puntos del GPX (solo si todos traen altitud). */
export default function ElevationProfile({ gpx }) {
  const W = 600, H = 150, PAD = { l: 38, r: 8, t: 10, b: 20 };
  const d = useMemo(() => {
    const pts = gpx.points;
    const step = Math.max(1, Math.floor(pts.length / 300));
    const s = pts.filter((_, i) => i % step === 0 || i === pts.length - 1);
    const min = Math.min(...s.map((p) => p.ele)), max = Math.max(...s.map((p) => p.ele));
    const span = Math.max(1, max - min), total = gpx.distance || 1;
    const x = (p) => PAD.l + (p.d / total) * (W - PAD.l - PAD.r);
    const y = (p) => PAD.t + (1 - (p.ele - min) / span) * (H - PAD.t - PAD.b);
    const line = s.map((p, i) => `${i ? 'L' : 'M'}${x(p).toFixed(1)} ${y(p).toFixed(1)}`).join('');
    const area = `${line}L${x(s[s.length - 1]).toFixed(1)} ${H - PAD.b}L${PAD.l} ${H - PAD.b}Z`;
    return { line, area, min: Math.round(min), max: Math.round(max), km: (total / 1000).toLocaleString('es-CO', { maximumFractionDigits: 1 }) };
  }, [gpx]);

  return (
    <Figure>
      <svg viewBox={`0 0 ${W} ${H}`} role="img" aria-label={`Perfil de elevación: de ${d.min} a ${d.max} metros sobre el nivel del mar en ${d.km} km`}>
        <defs><linearGradient id="perfil-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#C9A227" stopOpacity=".55" /><stop offset="1" stopColor="#C9A227" stopOpacity=".05" /></linearGradient></defs>
        <line x1={PAD.l} x2={W - PAD.r} y1={PAD.t} y2={PAD.t} stroke="rgb(255 255 255 / .12)" />
        <line x1={PAD.l} x2={W - PAD.r} y1={H - PAD.b} y2={H - PAD.b} stroke="rgb(255 255 255 / .25)" />
        <path d={d.area} fill="url(#perfil-g)" />
        <path d={d.line} fill="none" stroke="#F0D77C" strokeWidth="2" strokeLinejoin="round" />
        <text x={PAD.l - 4} y={PAD.t + 3} textAnchor="end">{d.max} m</text>
        <text x={PAD.l - 4} y={H - PAD.b} textAnchor="end">{d.min} m</text>
        <text x={PAD.l} y={H - 5}>0 km</text>
        <text x={W - PAD.r} y={H - 5} textAnchor="end">{d.km} km</text>
      </svg>
      <figcaption>Perfil de elevación calculado con las altitudes del archivo GPX.</figcaption>
    </Figure>
  );
}
