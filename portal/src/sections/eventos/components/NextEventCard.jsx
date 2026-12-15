import styled from '@emotion/styled';
import { ArrowRight } from '@/components/ui/Icons';
import { imgResp } from '@/lib/fotosPrueba';

const Card = styled.button`
  display: grid; grid-template-columns: 1fr auto; align-items: center; gap: .4rem 1rem; width: 100%; padding: 1rem 1.25rem; text-align: left; cursor: pointer; text-decoration: none; color: inherit;
  border: 1.5px solid rgb(246 247 244 / .3); border-radius: 22px; background: rgb(20 33 31 / .6); backdrop-filter: blur(10px);
  transition: border-color .35s, transform .4s ${({ theme }) => theme.ease};
  &:hover { border-color: ${({ theme }) => theme.color.goldLt}; transform: translateY(-3px); }
  small { grid-column: 1 / -1; font-size: .85rem; color: ${({ theme }) => theme.color.mist}; }
  strong { grid-column: 1 / -1; font-size: clamp(.9rem, 1.2vw, 1.05rem); font-weight: 600; line-height: 1.25; }
`;
const Meta = styled.span`display: flex; align-items: center; gap: .8rem; grid-column: 1 / -1; justify-content: space-between; margin-top: .3rem;`;
const Left = styled.span`display: flex; align-items: center; gap: .8rem; min-width: 0;`;
const Thumb = styled.img`width: 52px; height: 52px; flex: none; border-radius: 50%; object-fit: cover; border: 2px solid rgb(246 247 244 / .8);`;
const Month = styled.span`display: grid; color: ${({ theme }) => theme.color.goldLt}; font-weight: 500; font-size: .95rem; em { font-style: normal; font-size: .75rem; color: ${({ theme }) => theme.color.mist}; }`;

export default function NextEventCard({ next, onGo }) {
  // Después del último evento registrado: no se inventa nada, se ofrece volver al comienzo del año.
  if (!next) {
    return (
      <Card type="button" onClick={onGo} aria-label="No hay más eventos registrados este año. Volver a enero">
        <small>No hay más eventos registrados este año</small>
        <strong>Volver a enero</strong>
        <Meta><span /><ArrowRight size={20} /></Meta>
      </Card>
    );
  }
  return (
    <Card type="button" onClick={onGo} aria-label={`Ir al próximo evento: ${next.name}, ${next.month}`}>
      <small>Próximo evento</small>
      <strong>{next.name}</strong>
      <Meta>
        <Left>
          <Thumb src={next.photos[0].src} {...imgResp(next.photos[0].src, '200px')} alt="" loading="lazy" style={{ objectPosition: next.photos[0].position }} />
          <Month>{next.month}<em>{next.dateLabel}</em></Month>
        </Left>
        <ArrowRight size={20} />
      </Meta>
    </Card>
  );
}
