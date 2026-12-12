import styled from '@emotion/styled';

/*
 * Sendero con una parada por sección (Inicio → Rutas): la parte recorrida es dorada y la transición
 * dibuja el tramo entre la parada de origen y la de destino animando --t (0 → 1).
 */
const W = 1000;
const STOP_Y = [70, 46, 66, 40, 58];
const xs = (n) => Array.from({ length: n }, (_, i) => 80 + (i * (W - 160)) / (n - 1));

// Curva suave que pasa por las paradas (tramos casi iguales: cada parada queda a k/(n-1) del largo).
function pathFor(points) {
  let d = `M${points[0][0]} ${points[0][1]}`;
  for (let i = 1; i < points.length; i++) {
    const [x0, y0] = points[i - 1];
    const [x1, y1] = points[i];
    const mx = (x0 + x1) / 2;
    d += ` C${mx} ${y0} ${mx} ${y1} ${x1} ${y1}`;
  }
  return d;
}

const Svg = styled.svg`
  width: 100%; height: auto; overflow: visible; display: block;
  .base { stroke: rgb(42 33 24 / .35); stroke-dasharray: .01 1.1; stroke-linecap: round; }
  .done { stroke: ${({ theme }) => theme.color.gold}; stroke-linecap: round; }
  .walk { stroke: ${({ theme }) => theme.color.terracotta}; stroke-linecap: round;
    stroke-dasharray: calc(var(--seg) * var(--t, 0)) 100; stroke-dashoffset: calc(var(--start) * -1); }
  circle { fill: ${({ theme }) => theme.color.cream}; stroke: rgb(42 33 24 / .45); stroke-width: 2; }
  circle[data-state='done'] { fill: ${({ theme }) => theme.color.gold}; stroke: ${({ theme }) => theme.color.gold}; }
  circle[data-state='next'] { stroke: ${({ theme }) => theme.color.terracotta}; stroke-width: 3; }
  text { font: 600 15px ${({ theme }) => theme.font.sans}; fill: ${({ theme }) => theme.color.inkSoft}; text-anchor: middle; letter-spacing: .04em; }
  text[data-state='next'] { fill: ${({ theme }) => theme.color.terracotta}; font-weight: 700; }
  @media (max-width: 699px) { text { display: none; } }
`;

export default function Trail({ sections, from, to, static: isStatic }) {
  const n = sections.length;
  const points = xs(n).map((x, i) => [x, STOP_Y[i % STOP_Y.length]]);
  const d = pathFor(points);
  const seg = 100 / (n - 1);
  const start = from * seg;
  return (
    <Svg viewBox={`0 0 ${W} 120`} aria-hidden="true" focusable="false">
      <path className="base" d={d} fill="none" strokeWidth="3" pathLength="100" />
      <path className="done" d={d} fill="none" strokeWidth="3.5" pathLength="100" strokeDasharray={`${start} 100`} />
      <path className="walk" d={d} fill="none" strokeWidth="3.5" pathLength="100" data-trail-progress
        style={{ '--seg': seg * (to - from), '--start': start, '--t': isStatic ? 1 : 0 }} />
      {points.map(([x, y], i) => {
        const state = i <= from ? 'done' : i === to ? 'next' : 'todo';
        return (
          <g key={sections[i].id}>
            <circle cx={x} cy={y} r={i === to ? 9 : 6.5} data-state={state} />
            <text x={x} y={y + 34} data-state={state}>{sections[i].label}</text>
          </g>
        );
      })}
    </Svg>
  );
}
