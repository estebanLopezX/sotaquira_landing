import styled from '@emotion/styled';
import { PLACES } from '../places';
import { mq } from '@/styles/theme';

const Panel = styled.section`
  position: relative; display: grid; gap: .9rem; padding: 1rem; border-radius: 18px;
  /* Fondo opaco en lugar de vidrio esmerilado: sobre un video, el desenfoque cuesta en cada fotograma. */
  background: linear-gradient(160deg, rgb(20 33 31 / .86), rgb(12 22 20 / .9)); border: 1px solid rgb(201 162 39 / .35);
  box-shadow: 0 20px 50px rgb(0 0 0 / .35);
  ${mq.tablet} { grid-template-columns: minmax(0, 1fr) auto; align-items: center; padding: 1.1rem 1.3rem; }
  header { display: flex; align-items: center; gap: .5rem; grid-column: 1 / -1; }
  h2 { font: 600 .95rem ${({ theme }) => theme.font.sans}; letter-spacing: .02em; }
  .tag { margin-left: auto; font-size: .64rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; border: 1px dashed currentColor; border-radius: 999px; padding: .12rem .5rem; }
`;
const Map = styled.svg`
  width: 100%; max-width: min(300px, 72vw); ${mq.desktop} { max-width: 250px; } margin-inline: auto; height: auto; overflow: visible;
  .pin { cursor: pointer; }
  .pin circle { transition: r .25s, fill .25s, opacity .25s; }
  .pin text { font: 700 9px ${({ theme }) => theme.font.sans}; fill: ${({ theme }) => theme.color.deep}; pointer-events: none; }
  .pin.dim { opacity: .35; }
  .pin.on .halo { r: 15; opacity: .35; }
  .route { stroke-dasharray: 5 5; animation: march 1.6s linear infinite; }
  @keyframes march { to { stroke-dashoffset: -20; } }
  @media (prefers-reduced-motion: reduce) { .route { animation: none; } }
`;
const List = styled.ol`
  display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .1rem .8rem; counter-reset: p;
  ${mq.tablet} { grid-template-columns: 1fr; min-width: 13.5rem; }
  button {
    display: flex; align-items: center; gap: .6rem; width: 100%; padding: .32rem .4rem; border: 0; border-radius: 8px; background: none; cursor: pointer;
    text-align: left; font-size: .86rem; color: ${({ theme }) => theme.color.warm};
  }
  button:hover, button[aria-pressed='true'] { background: rgb(201 162 39 / .16); }
  button.dim { opacity: .5; }
  .n { flex: none; width: 1.5rem; font-weight: 700; font-variant-numeric: tabular-nums; color: ${({ theme }) => theme.color.gold}; }
`;

const byId = Object.fromEntries(PLACES.map((p) => [p.id, p]));

export default function TourMap({ route, place, onPlace }) {
  const inRoute = (id) => !route || route.points.includes(id);
  const path = route ? route.points.map((id) => `${byId[id].x},${byId[id].y}`).join(' ') : null;

  return (
    <Panel aria-labelledby="mapa-titulo" id="mapa">
      <header>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#C9A227" strokeWidth="1.8" aria-hidden="true"><path d="M3 6.5 9 4l6 2.5L21 4v13.5L15 20l-6-2.5L3 20z" /><path d="M9 4v13.5M15 6.5V20" /></svg>
        <h2 id="mapa-titulo">Mapa turístico</h2>
        <span className="tag" title="Mapa y ubicaciones ilustrativas">Ilustrativo</span>
      </header>

      <Map viewBox="0 0 300 300" role="img" aria-label={route ? `Mapa ilustrativo con la ${route.name} resaltada` : 'Mapa ilustrativo de Sotaquirá con 8 puntos de interés'}>
        <defs>
          <radialGradient id="g-terreno" cx="50%" cy="50%" r="55%"><stop offset="0" stopColor="#2c4a42" /><stop offset="1" stopColor="#152520" /></radialGradient>
        </defs>
        <path d="M150 8c70 0 138 50 138 140s-60 144-140 144S12 232 12 150 78 8 150 8Z" fill="url(#g-terreno)" stroke="rgb(201 162 39 / .45)" />
        {/* curvas de nivel */}
        <g fill="none" stroke="rgb(240 215 124 / .12)" strokeWidth="1">
          <path d="M40 90c40-30 90-50 150-40s80 30 90 60" /><path d="M30 130c50-30 100-40 160-30s80 40 92 70" />
          <path d="M210 30c20 20 50 30 70 60" /><path d="M24 210c40 10 70 40 130 46s90-10 120-40" />
        </g>
        {/* quebrada */}
        <path d="M290 120c-30 10-30 40-40 60s-20 40-10 70" fill="none" stroke="#6FA3B5" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" />
        {/* vías */}
        <g fill="none" stroke="rgb(246 247 244 / .28)" strokeWidth="1.6" strokeLinecap="round">
          <path d="M20 160 C80 150 120 152 150 150 S240 140 290 150" /><path d="M150 20 C150 70 152 110 150 150 S160 240 150 290" />
          <path d="M150 150 C190 110 210 90 236 62" /><path d="M150 150 C200 160 230 165 258 170" /><path d="M150 150 C110 130 90 120 70 110" />
        </g>
        {/* manzanas del casco urbano */}
        <g fill="rgb(246 247 244 / .1)">
          {[[118,118],[136,118],[160,112],[178,112],[116,160],[166,160],[184,160],[134,170],[152,172],[100,140],[196,136]].map(([x, y]) => <rect key={`${x}-${y}`} x={x} y={y} width="13" height="11" rx="1.5" />)}
        </g>
        <rect x="142" y="142" width="16" height="16" rx="2" fill="none" stroke="#C9A227" strokeOpacity=".6" />
        {path && <polyline className="route" points={path} fill="none" stroke="#F0D77C" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />}
        {PLACES.map((p) => {
          const cls = ['pin', place === p.id && 'on', !inRoute(p.id) && 'dim'].filter(Boolean).join(' ');
          return (
            <g key={p.id} className={cls} onClick={() => onPlace(place === p.id ? null : p.id)} aria-hidden="true">
              <circle className="halo" cx={p.x} cy={p.y} r="0" fill="#F0D77C" opacity="0" />
              <circle cx={p.x} cy={p.y} r={place === p.id ? 10 : 8} fill={place === p.id ? '#F0D77C' : '#C9A227'} stroke="#14211F" strokeWidth="1.5" />
              <text x={p.x} y={p.y + 3.2} textAnchor="middle">{p.id}</text>
            </g>
          );
        })}
        {/* rosa de los vientos */}
        <g transform="translate(36 40)" aria-hidden="true"><path d="M0-14 4 0 0 14-4 0Z" fill="none" stroke="#F0D77C" strokeWidth="1" /><path d="M0-14 4 0H-4Z" fill="#F0D77C" /><text y="-18" textAnchor="middle" fontSize="8" fill="#F0D77C" fontWeight="700">N</text></g>
      </Map>

      <List aria-label="Puntos de interés">
        {PLACES.map((p) => (
          <li key={p.id}>
            <button type="button" aria-pressed={place === p.id} className={inRoute(p.id) ? undefined : 'dim'} onClick={() => onPlace(place === p.id ? null : p.id)}>
              <span className="n" aria-hidden="true">{String(p.id).padStart(2, '0')}</span>{p.name}
            </button>
          </li>
        ))}
      </List>
    </Panel>
  );
}
