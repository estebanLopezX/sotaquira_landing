import { useEffect, useRef } from 'react';
import { getLenis } from '@/lib/scroller';
import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { useModalScrollLock } from './useModalScrollLock';
import { Backpack, Clock, Close, Gauge, Pin, Route } from '@/components/ui/Icons';
import { GoldButton } from '@/components/ui/GoldButton';

// <dialog> nativo con showModal(): atrapa el foco, cierra con Esc y deja el resto de la página inerte.
export const Dialog = styled.dialog`
  width: min(640px, calc(100vw - 1.2rem)); max-height: calc(100svh - 1.2rem); padding: 0; border: 1px solid rgb(201 162 39 / .4); border-radius: 18px;
  background: ${({ theme }) => theme.color.deep}; color: ${({ theme }) => theme.color.warm}; box-shadow: 0 30px 80px rgb(0 0 0 / .55); overflow: auto;
  overscroll-behavior: contain;
  &::backdrop { background: rgb(6 12 10 / .72); }
  &[open] { animation: pop .35s ${({ theme }) => theme.ease}; }
  @keyframes pop { from { opacity: 0; transform: translateY(16px) scale(.98); } }
  ${mq.tablet} { width: min(680px, 90vw); }
`;
const Media = styled.div`
  position: relative; aspect-ratio: 16 / 7; background: ${({ theme }) => theme.color.paramo};
  img { width: 100%; height: 100%; object-fit: cover; }
  &::after { content: ''; position: absolute; inset: 0; background: linear-gradient(180deg, transparent 45%, ${({ theme }) => theme.color.deep}); }
`;
export const CloseBtn = styled.button`
  position: absolute; z-index: 1; top: .6rem; right: .6rem; width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%;
  border: 0; cursor: pointer; background: rgb(20 33 31 / .85); color: ${({ theme }) => theme.color.warm};
`;
const Body = styled.div`
  display: grid; gap: 1.1rem; padding: .2rem clamp(1.1rem, 4vw, 1.8rem) 1.6rem; margin-top: -1.6rem; position: relative;
  .kicker { font-size: .72rem; font-weight: 700; letter-spacing: .14em; text-transform: uppercase; color: ${({ theme }) => theme.color.gold}; }
  h2 { font: 400 clamp(1.6rem, 4.5vw, 2.1rem)/1.1 ${({ theme }) => theme.font.serif}; margin-top: .25rem; }
  .intro { color: rgb(246 247 244 / .85); }
  .stats { display: grid; grid-template-columns: repeat(2, 1fr); gap: .5rem; ${mq.tablet} { grid-template-columns: repeat(4, 1fr); } }
  .stats div { padding: .6rem .7rem; border-radius: 12px; background: rgb(255 255 255 / .05); border: 1px solid rgb(255 255 255 / .08); }
  .stats dt { display: flex; align-items: center; gap: .35rem; font-size: .7rem; text-transform: uppercase; letter-spacing: .08em; color: ${({ theme }) => theme.color.mist}; }
  .stats dt svg { color: ${({ theme }) => theme.color.gold}; }
  .stats dd { margin-top: .15rem; font-weight: 700; font-size: 1.05rem; }
  h3 { font: 600 .95rem ${({ theme }) => theme.font.sans}; margin-bottom: .55rem; }
  ol.stops { display: grid; gap: 0; counter-reset: s; }
  ol.stops li { position: relative; padding: 0 0 .9rem 2.4rem; counter-increment: s; }
  ol.stops li::before { content: counter(s); position: absolute; left: 0; top: 0; width: 1.7rem; height: 1.7rem; display: grid; place-items: center; border-radius: 50%; font-size: .78rem; font-weight: 700; background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; }
  ol.stops li:not(:last-child)::after { content: ''; position: absolute; left: .82rem; top: 1.8rem; bottom: .1rem; border-left: 2px dotted rgb(201 162 39 / .6); }
  ol.stops strong { display: block; }
  ol.stops span { font-size: .86rem; color: rgb(246 247 244 / .72); }
  .info { display: grid; gap: .5rem; font-size: .9rem; ${mq.tablet} { grid-template-columns: 1fr 1fr; } }
  .info p { display: flex; gap: .5rem; } .info svg { flex: none; color: ${({ theme }) => theme.color.gold}; margin-top: .1rem; }
  .note { font-size: .8rem; color: ${({ theme }) => theme.color.mist}; border-left: 3px solid ${({ theme }) => theme.color.gold}; padding-left: .7rem; }
  .actions { display: flex; flex-wrap: wrap; gap: .6rem; }
  .ghost { padding: .7rem 1.2rem; border-radius: 999px; border: 1px solid rgb(246 247 244 / .4); background: none; cursor: pointer; font-weight: 600; font-size: .88rem; }
`;

export default function RouteDialog({ route: r, onClose, onShowOnMap }) {
  const ref = useRef(null);
  const afterClose = useRef(null);
  useModalScrollLock(Boolean(r));
  useEffect(() => {
    const d = ref.current;
    if (r && d && !d.open) d.showModal();
  }, [r]);
  if (!r) return null;
  const close = () => ref.current.close();
  // «Ver en el mapa» se ejecuta cuando la ficha ya se cerró: primero vuelve el foco y se reactiva el desplazamiento
  // (Lenis ignora scrollTo mientras está detenido), después se baja al mapa.
  const handleClose = () => {
    onClose();
    const next = afterClose.current; afterClose.current = null;
    if (next) { getLenis()?.start(); requestAnimationFrame(next); }
  };

  return (
    <Dialog ref={ref} data-lenis-prevent aria-labelledby="ruta-titulo" aria-describedby="ruta-intro" onClose={handleClose}
      onClick={(e) => e.target === e.currentTarget && close()}>
      <Media>
        <img src={r.img.lg} srcSet={`${r.img.sm} 480w, ${r.img.lg} 960w`} sizes="(min-width: 700px) 680px, 100vw" alt={`Foto ilustrativa: ${r.img.alt}`} />
        <CloseBtn type="button" onClick={close} aria-label="Cerrar detalles de la ruta"><Close size={20} /></CloseBtn>
      </Media>
      <Body>
        <div>
          <p className="kicker">Ruta temática</p>
          <h2 id="ruta-titulo">{r.name}</h2>
        </div>
        <p className="intro" id="ruta-intro">{r.intro}</p>
        <dl className="stats">
          <div><dt><Route size={14} />Distancia</dt><dd>{r.km != null ? `${String(r.km).replace('.', ',')} km` : 'Por confirmar'}</dd></div>
          <div><dt><Clock size={14} />Duración</dt><dd>{r.hours != null ? `${r.hours} horas` : 'Por confirmar'}</dd></div>
          <div><dt><Gauge size={14} />Dificultad</dt><dd>{r.level || 'Por confirmar'}</dd></div>
          <div><dt><Pin size={14} />Paradas</dt><dd>{r.stops.length} lugares</dd></div>
        </dl>
        <section aria-labelledby="ruta-paradas">
          <h3 id="ruta-paradas">Recorrido</h3>
          <ol className="stops">
            {r.stops.map((s) => <li key={s.name}><strong>{s.name}</strong><span>{s.note}</span></li>)}
          </ol>
        </section>
        <div className="info">
          <p><Pin size={18} /><span><strong>Salida:</strong> {r.start}</span></p>
          <p><Clock size={18} /><span><strong>Mejor momento:</strong> {r.best}</span></p>
          <p style={{ gridColumn: '1 / -1' }}><Backpack size={18} /><span><strong>Qué llevar:</strong> {r.bring.join(', ')}.</span></p>
        </div>
        <div className="actions">
          <GoldButton type="button" onClick={() => { const id = r.id; afterClose.current = () => onShowOnMap(id); close(); }}>Ver en el mapa</GoldButton>
          <button type="button" className="ghost" onClick={close}>Cerrar</button>
        </div>
      </Body>
    </Dialog>
  );
}
