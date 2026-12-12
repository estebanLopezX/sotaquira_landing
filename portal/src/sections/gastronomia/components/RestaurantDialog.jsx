import { useEffect, useRef } from 'react';
import styled from '@emotion/styled';
import { Close, Clock, Pin, Pot } from '@/components/ui/Icons';
import { mq } from '@/styles/theme';

const Dialog = styled.dialog`
  width: min(560px, calc(100vw - 1.5rem)); max-height: calc(100svh - 1.5rem); padding: 0; border: 0; border-radius: 18px;
  background: #FFFDF8; color: ${({ theme }) => theme.color.ink}; box-shadow: 0 30px 80px rgb(0 0 0 / .45); overflow: auto;
  &::backdrop { background: rgb(20 12 6 / .65); backdrop-filter: blur(3px); }
  &[open] { animation: pop .35s ${({ theme }) => theme.ease}; }
  @keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.98); } }
  ${mq.tablet} { width: min(600px, 90vw); }
`;
const ExampleTag = styled.span`
  position: absolute; top: .6rem; left: .6rem; padding: .18rem .55rem; border-radius: 999px; font-size: .68rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase;
  background: rgb(255 253 248 / .92); color: ${({ theme }) => theme.color.terracotta}; border: 1px dashed currentColor;
`;
const Media = styled.div`position: relative; aspect-ratio: 16 / 8; img, svg { width: 100%; height: 100%; object-fit: cover; }`;
const CloseBtn = styled.button`
  position: absolute; top: .6rem; right: .6rem; width: 42px; height: 42px; display: grid; place-items: center; border-radius: 50%;
  border: 0; cursor: pointer; background: rgb(255 253 248 / .92); color: ${({ theme }) => theme.color.ink};
`;
const Body = styled.div`
  padding: 1.2rem 1.4rem 1.5rem; display: grid; gap: .8rem;
  h2 { font: 400 1.6rem/1.15 ${({ theme }) => theme.font.serif}; }
  .cat { font-size: .8rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; color: ${({ theme }) => theme.color.terracotta}; }
  dl { display: grid; gap: .55rem; padding: .9rem 1rem; border-radius: 12px; background: ${({ theme }) => theme.color.cream}; }
  dl div { display: flex; gap: .6rem; align-items: flex-start; font-size: .92rem; }
  dt { flex: none; color: ${({ theme }) => theme.color.gold}; padding-top: .1rem; }
  .note { font-size: .82rem; color: ${({ theme }) => theme.color.inkSoft}; border-left: 3px solid ${({ theme }) => theme.color.terracotta}; padding-left: .7rem; }
`;

export default function RestaurantDialog({ restaurant: r, onClose }) {
  const ref = useRef(null);
  useEffect(() => {
    const d = ref.current;
    if (r && d && !d.open) d.showModal();
  }, [r]);
  if (!r) return null;
  const price = '$'.repeat(r.price);
  return (
    <Dialog ref={ref} aria-labelledby="dlg-title" onClose={onClose} onClick={(e) => e.target === e.currentTarget && ref.current.close()}>
      <Media>
        <img src={r.photo} alt={`Foto ilustrativa: ${r.dish}`} />
        {r.example && <ExampleTag>Ejemplo</ExampleTag>}
        <CloseBtn type="button" onClick={() => ref.current.close()} aria-label="Cerrar"><Close size={20} /></CloseBtn>
      </Media>
      <Body>
        <p className="cat">{r.category}</p>
        <h2 id="dlg-title">{r.name}</h2>
        <p>{r.description}</p>
        <dl>
          <div><dt><Pot size={18} /><span className="sr-only">Plato destacado</span></dt><dd><strong>Para probar:</strong> {r.dish}</dd></div>
          <div><dt><Pin size={18} /><span className="sr-only">Ubicación</span></dt><dd>{r.sector}, Sotaquirá</dd></div>
          <div><dt><Clock size={18} /><span className="sr-only">Horario</span></dt><dd>{r.hours}</dd></div>
          <div><dt aria-hidden="true">$</dt><dd><span className="sr-only">Precio: </span>{price} <span style={{ opacity: .6 }}>{r.price === 1 ? 'económico' : r.price === 2 ? 'moderado' : 'especial'}</span></dd></div>
        </dl>
        {r.example && <p className="note">Restaurante ficticio, creado como contenido de ejemplo; la foto es ilustrativa. Los datos reales los publicará la Alcaldía de Sotaquirá.</p>}
      </Body>
    </Dialog>
  );
}
