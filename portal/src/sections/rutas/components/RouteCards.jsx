import styled from '@emotion/styled';
import { mq } from '@/styles/theme';
import { Clock, Gauge, Pin, Route } from '@/components/ui/Icons';

const List = styled.ul`
  display: grid; grid-auto-flow: column; grid-auto-columns: min(78vw, 290px); gap: .9rem;
  overflow-x: auto; scroll-snap-type: x mandatory; scroll-padding-inline: clamp(1rem, 4.5vw, 3.2rem);
  padding: .3rem clamp(1rem, 4.5vw, 3.2rem) 1rem; margin-inline: calc(-1 * clamp(1rem, 4.5vw, 3.2rem));
  scrollbar-width: thin; scrollbar-color: rgb(201 162 39 / .5) transparent;
  ${mq.desktop} { grid-auto-flow: row; grid-template-columns: repeat(4, minmax(0, 1fr)); overflow: visible; padding: .3rem 0 0; margin: 0; }
  /* Variante cuadrícula (sección «Todas las rutas»): sin carrusel en móvil. */
  &.grid { grid-auto-flow: row; grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr)); overflow: visible; padding: .3rem 0 0; margin: 0; }
`;
const Card = styled.li`
  position: relative; scroll-snap-align: start; display: flex; flex-direction: column; border-radius: 16px; overflow: hidden;
  background: rgb(14 24 22 / .9); border: 1px solid rgb(201 162 39 / .38); box-shadow: 0 14px 34px rgb(0 0 0 / .35);
  transition: transform .35s ${({ theme }) => theme.ease}, border-color .35s;
  &:hover, &:focus-within, &.on { transform: translateY(-4px); border-color: ${({ theme }) => theme.color.gold}; }
  .media { position: relative; aspect-ratio: 16 / 10; ${mq.desktop} { aspect-ratio: 16 / 8.5; } background: ${({ theme }) => theme.color.paramo}; }
  img { width: 100%; height: 100%; object-fit: cover; transition: transform .6s ${({ theme }) => theme.ease}; }
  &:hover img { transform: scale(1.04); }
  .ej { position: absolute; top: .55rem; left: .55rem; padding: .12rem .5rem; border-radius: 999px; font-size: .62rem; font-weight: 700; letter-spacing: .08em; text-transform: uppercase; background: rgb(20 33 31 / .85); color: ${({ theme }) => theme.color.goldLt}; border: 1px dashed currentColor; }
  .body { display: grid; gap: .5rem; padding: .85rem 1rem .9rem; }
  h3 { font: 400 1.12rem/1.2 ${({ theme }) => theme.font.serif}; }
  /* Botón estirado: toda la tarjeta es clicable, pero en el árbol de accesibilidad es un solo botón con nombre claro. */
  h3 button { all: unset; cursor: pointer; }
  h3 button::after { content: ''; position: absolute; inset: 0; z-index: 1; }
  h3 button:focus-visible { outline: none; }
  &:has(button:focus-visible) { outline: 2px solid ${({ theme }) => theme.color.gold}; outline-offset: 3px; }
  dl { display: flex; flex-wrap: wrap; gap: .3rem .85rem; font-size: .76rem; color: ${({ theme }) => theme.color.mist}; }
  dl div { display: inline-flex; align-items: center; gap: .3rem; }
  dt { color: ${({ theme }) => theme.color.gold}; }
  p { font-size: .84rem; line-height: 1.45; color: rgb(246 247 244 / .82); }
  .more { margin-top: auto; padding: 0 1rem .9rem; font-size: .76rem; font-weight: 700; color: ${({ theme }) => theme.color.goldLt}; }
`;

export default function RouteCards({ routes, active, onOpen, onPreview = () => {}, grid = false }) {
  return (
    <List className={grid ? 'grid' : undefined}>
      {routes.map((r) => (
        <Card key={r.id} className={active === r.id ? 'on' : undefined}
          onMouseEnter={() => onPreview(r.id)} onMouseLeave={() => onPreview(null)}
          onFocus={() => onPreview(r.id)} onBlur={() => onPreview(null)}>
          <div className="media">
            <img src={r.img.sm} srcSet={`${r.img.sm} 480w, ${r.img.lg} 960w`} sizes="(min-width: 1024px) 24vw, 290px"
              alt="" width="480" height="300" loading="lazy" decoding="async" />
            {r.example && <span className="ej">Ejemplo</span>}
          </div>
          <div className="body">
            <h3><button type="button" aria-haspopup="dialog" onClick={(e) => onOpen(r.id, e.currentTarget)}>{r.name}</button></h3>
            <dl>
              <div><dt><Route size={14} /><span className="sr-only">Distancia</span></dt><dd>{String(r.km).replace('.', ',')} km</dd></div>
              <div><dt><Clock size={14} /><span className="sr-only">Duración</span></dt><dd>{r.hours} h</dd></div>
              <div><dt><Gauge size={14} /><span className="sr-only">Dificultad</span></dt><dd>{r.level}</dd></div>
              <div><dt><Pin size={14} /><span className="sr-only">Paradas</span></dt><dd>{r.stops.length} lugares</dd></div>
            </dl>
            <p>{r.summary}</p>
          </div>
          <span className="more" aria-hidden="true">Ver detalles →</span>
        </Card>
      ))}
    </List>
  );
}
