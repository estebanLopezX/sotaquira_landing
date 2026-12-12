import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { asset } from '@/lib/asset';

const Cell = styled.div`
  grid-area: horse; position: relative; overflow: hidden; min-height: 150px; pointer-events: none;
  -webkit-mask-image: linear-gradient(180deg, #000 80%, transparent 100%); mask-image: linear-gradient(180deg, #000 90%, transparent 100%);
`;
/* Móvil: solo la cabeza, dentro de su propia celda. Tablet/escritorio: cabeza + pañuelo, recortado sobre las miniaturas. */
const Img = styled.img`
  position: absolute; top: -20%; left: 80%; height: 255%; width: auto; max-width: none; transform: translateX(-50%); margin-left: 150px;
  filter: drop-shadow(0 18px 24px rgb(0 0 0 / .4));
  ${mq.tablet} { top: auto; bottom: 0; left: -7%; height: min(138%, calc(var(--col) * 2.35)); transform: translateY(28.6%); }
`;

export default function HorseMascot() {
  return (
    <Cell data-anim="horse">
      <Img src={asset('img/eventos/caballo.webp')} loading="lazy" decoding="async" alt="Caballo, mascota institucional de Sotaquirá, con pañuelo verde" width="672" height="1582" />
    </Cell>
  );
}
