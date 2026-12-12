import styled from '@emotion/styled';

/*
 * Número de parada que "rueda" de una cifra a otra (como un cuentakilómetros).
 * La transición anima la variable CSS --roll de 0 a 1; aquí solo hay transform (sin re-render).
 */
const Box = styled.span`
  display: inline-flex; overflow: hidden; height: 1em; line-height: 1; vertical-align: top;
  .col { display: flex; flex-direction: column; transform: translateY(calc(var(--roll, 0) * var(--dist) * -1em)); }
  .col span { height: 1em; }
`;

export default function DigitRoll({ from, to, static: isStatic }) {
  if (isStatic) return <span>{to}</span>;
  // Cada columna recorre las cifras desde la de origen hasta la de destino.
  const digits = to.split('').map((d, i) => {
    const a = Number(from[i] ?? 0);
    const b = Number(d);
    const list = [];
    for (let n = a; n !== b; n = (n + 1) % 10) list.push(n);
    list.push(b);
    return list;
  });
  return (
    <Box data-roll aria-label={to}>
      {digits.map((list, i) => (
        // eslint-disable-next-line react/no-array-index-key
        <span key={i} className="col" style={{ '--dist': list.length - 1 }}>
          {list.map((n, k) => <span key={k}>{n}</span>)}
        </span>
      ))}
    </Box>
  );
}
