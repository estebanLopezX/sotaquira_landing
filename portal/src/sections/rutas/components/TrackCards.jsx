import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { Clock, Gauge, Route } from '@/components/ui/Icons';
import { fmtKm, fmtGain, fmtTime } from '../tracks';

const List = styled.ul`
  display: grid; grid-auto-flow: column; grid-auto-columns: min(80vw, 300px); gap: .8rem;
  overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: clamp(1rem, 4.5vw, 3.2rem);
  padding: .3rem clamp(1rem, 4.5vw, 3.2rem) .9rem; margin-inline: calc(-1 * clamp(1rem, 4.5vw, 3.2rem));
  scrollbar-width: thin; scrollbar-color: rgb(201 162 39 / .5) transparent;
  ${mq.desktop} { grid-auto-flow: row; grid-template-columns: repeat(3, minmax(0, 1fr)); overflow: visible; padding: .3rem 0 0; margin: 0; }
`;
const Card = styled.li`
  position: relative; scroll-snap-align: start; display: grid; gap: .55rem; align-content: start; padding: .9rem 1rem 1rem; border-radius: 14px;
  background: rgb(14 24 22 / .9); border: 1px solid rgb(201 162 39 / .32); box-shadow: 0 12px 28px rgb(0 0 0 / .3);
  transition: transform .35s ${({ theme }) => theme.ease}, border-color .35s;
  &:hover, &:focus-within, &.on { transform: translateY(-3px); border-color: ${({ theme }) => theme.color.gold}; }
  .top { display: flex; flex-wrap: wrap; gap: .35rem; align-items: center; }
  .chip { font-size: .62rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; padding: .14rem .5rem; border-radius: 999px; background: rgb(201 162 39 / .18); color: ${({ theme }) => theme.color.goldLt}; }
  .chip.warn { background: none; border: 1px dashed rgb(240 215 124 / .7); }
  h4 { font: 400 1.04rem/1.22 ${({ theme }) => theme.font.serif}; }
  h4 button { all: unset; cursor: pointer; }
  h4 button::after { content: ''; position: absolute; inset: 0; z-index: 1; }
  &:has(button:focus-visible) { outline: 2px solid ${({ theme }) => theme.color.gold}; outline-offset: 3px; }
  dl { display: grid; grid-template-columns: repeat(3, auto); justify-content: start; gap: .1rem 1rem; }
  dt { display: flex; align-items: center; gap: .25rem; font-size: .62rem; text-transform: uppercase; letter-spacing: .06em; color: ${({ theme }) => theme.color.mist}; }
  dt svg { color: ${({ theme }) => theme.color.gold}; }
  dd { font-weight: 700; font-size: .92rem; font-variant-numeric: tabular-nums; }
  .src { font-size: .72rem; color: rgb(227 233 230 / .72); }
`;

export default function TrackCards({ tracks, active, onOpen }) {
  return (
    <List>
      {tracks.map((t) => (
        <Card key={t.id} className={active === t.id ? 'on' : undefined}>
          <div className="top">
            <span className="chip">{t.mode}</span>
            {t.shape && <span className="chip">{t.shape}</span>}
            {t.accessConfirmed === false && <span className="chip warn">Acceso por confirmar</span>}
          </div>
          <h4><button type="button" aria-haspopup="dialog" onClick={(e) => onOpen(t.id, e.currentTarget)}>{t.name}</button></h4>
          <dl>
            <div><dt><Route size={12} />Distancia</dt><dd>{fmtKm(t)}</dd></div>
            <div><dt><Gauge size={12} />Desnivel +</dt><dd>{fmtGain(t)}</dd></div>
            <div><dt><Clock size={12} />Tiempo</dt><dd>{fmtTime(t)}</dd></div>
          </dl>
          <p className="src">Fuente: {t.source.provider}{t.source.ref ? ` · ${t.source.ref}` : ''}{t.level ? ` · ${t.level}` : ''}</p>
        </Card>
      ))}
    </List>
  );
}
