import { useEffect, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { keyframes } from '@emotion/react';
import { mq } from '../theme';
import { CATEGORIES } from '../data/restaurants';
import { fetchRestaurants } from '../data/api';
import { useInfiniteList } from '../hooks/useInfiniteList';
import RestaurantCard from './RestaurantCard';
import RestaurantDialog from './RestaurantDialog';
import { ArrowUp } from './Icons';

const PAGE = 8;

const Section = styled.section`
  position: relative; overflow: hidden; scroll-margin-top: 0;
  .leaves { display: none; } ${mq.desktop} { .leaves { display: block; } }
  padding: clamp(1.8rem, 4vw, 2.6rem) clamp(1rem, 4.5vw, 3.2rem) 4rem;
  background:
    radial-gradient(70% 40% at 50% 0%, rgb(255 255 255 / .6), transparent 70%),
    ${({ theme }) => theme.color.cream};
`;
const Inner = styled.div`position: relative; z-index: 1; max-width: 1320px; margin: 0 auto;`;
const Head = styled.div`
  display: flex; flex-wrap: wrap; align-items: baseline; justify-content: space-between; gap: .4rem 1rem; margin-bottom: 1rem;
  h2 { font: 400 clamp(1.5rem, 2.6vw, 2rem)/1.15 ${({ theme }) => theme.font.serif}; color: ${({ theme }) => theme.color.ink}; }
  p { font-size: .9rem; color: ${({ theme }) => theme.color.inkSoft}; }
`;
const Sample = styled.p`
  display: block; margin: 0 0 1.1rem; padding: .7rem .9rem; border-radius: 12px;
  font-size: .88rem; color: ${({ theme }) => theme.color.ink}; background: rgb(169 80 44 / .08); border: 1px dashed rgb(169 80 44 / .55);
  strong { color: ${({ theme }) => theme.color.terracotta}; }
`;
const Chips = styled.div`
  display: flex; gap: .55rem; margin: 0 calc(-1 * clamp(1rem, 4.5vw, 3.2rem)) 1.4rem; padding: .2rem clamp(1rem, 4.5vw, 3.2rem) .5rem;
  overflow-x: auto; scroll-snap-type: x proximity; scroll-padding-inline: clamp(1rem, 4.5vw, 3.2rem); scrollbar-width: none; &::-webkit-scrollbar { display: none; }
  ${mq.desktop} { flex-wrap: wrap; overflow: visible; margin-inline: 0; padding-inline: 0; }
`;
const Chip = styled.button`
  flex: none; scroll-snap-align: start; display: inline-flex; align-items: center; gap: .45rem; min-height: 40px; padding: .45rem 1rem;
  border-radius: 999px; cursor: pointer; font-size: .86rem; font-weight: 500;
  border: 1px solid rgb(31 59 54 / .28); background: #FFFDF8; color: ${({ theme }) => theme.color.ink};
  transition: background .25s, color .25s, border-color .25s;
  svg { color: ${({ theme }) => theme.color.gold}; }
  &:hover { border-color: ${({ theme }) => theme.color.paramo}; }
  &[aria-pressed='true'] { background: ${({ theme }) => theme.color.paramo}; border-color: ${({ theme }) => theme.color.paramo}; color: ${({ theme }) => theme.color.warm}; font-weight: 600; }
  &[aria-pressed='true'] svg { color: ${({ theme }) => theme.color.goldLt}; }
`;
const Feed = styled.div`
  display: grid; gap: 1.1rem; grid-template-columns: 1fr;
  @media (min-width: 560px) { grid-template-columns: repeat(2, minmax(0, 1fr)); }
  ${mq.desktop} { grid-template-columns: repeat(4, minmax(0, 1fr)); gap: 1.3rem; }
`;
const shimmer = keyframes`from { background-position: 200% 0; } to { background-position: -200% 0; }`;
const Skeleton = styled.div`
  border-radius: ${({ theme }) => theme.radius}; overflow: hidden; background: #FFFDF8; box-shadow: 0 10px 26px -14px rgb(42 33 24 / .3);
  div, span { display: block; border-radius: 6px; background: linear-gradient(90deg, #EFE6D4 25%, #F8F2E6 50%, #EFE6D4 75%) 0 0 / 200% 100%; animation: ${shimmer} 1.4s linear infinite; }
  div { aspect-ratio: 16 / 9; border-radius: 0; }
  span { height: .8rem; margin: .9rem 1rem 0; } span:nth-of-type(2) { width: 55%; } span:last-of-type { width: 40%; margin-bottom: 1.2rem; }
`;
const Foot = styled.div`
  display: grid; justify-items: center; gap: .8rem; margin-top: 2rem; text-align: center; color: ${({ theme }) => theme.color.inkSoft}; font-size: .9rem;
  button { display: inline-flex; align-items: center; gap: .5rem; min-height: 44px; padding: .6rem 1.3rem; border-radius: 999px; cursor: pointer; font-weight: 600;
    border: 1.5px solid ${({ theme }) => theme.color.paramo}; background: transparent; color: ${({ theme }) => theme.color.paramo}; }
  button:hover { background: ${({ theme }) => theme.color.paramo}; color: ${({ theme }) => theme.color.warm}; }
`;
const Sentinel = styled.div`height: 1px;`;

/* Hojas decorativas en las esquinas, como en el diseño. */
const Leaves = ({ side }) => (
  <svg aria-hidden="true" className="leaves" viewBox="0 0 120 160" width="120" height="160"
    style={{ position: 'absolute', zIndex: 0, opacity: .5, pointerEvents: 'none', [side]: -24, top: side === 'left' ? 10 : 'auto', bottom: side === 'right' ? 0 : 'auto', transform: side === 'right' ? 'scaleX(-1)' : undefined }}>
    <g fill="none" stroke="#6E8B5A" strokeWidth="2.5" strokeLinecap="round">
      <path d="M10 150 C40 110 50 70 44 20" />
      {[[44, 30, 80, 14], [46, 60, 90, 52], [42, 90, 84, 96], [30, 116, 66, 132], [44, 40, 10, 22], [40, 76, 4, 66]].map(([x1, y1, x2, y2], i) => (
        <path key={i} d={`M${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.min(y1, y2) - 14} ${x2} ${y2} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + 4} ${x1} ${y1}Z`} fill="#8FAA78" fillOpacity=".35" />
      ))}
    </g>
  </svg>
);

export default function RestaurantsSection() {
  const [category, setCategory] = useState('todos');
  const [open, setOpen] = useState(null);
  const { items, total, done, loading, error, loadMore } = useInfiniteList(fetchRestaurants, category, PAGE);
  const sentinel = useRef(null);
  const firstNew = useRef(null);
  const focusIndex = useRef(null); // índice de la primera tarjeta nueva tras «Cargar más» con teclado
  const prevCount = useRef(0);
  const lastOpener = useRef(null);
  const [announce, setAnnounce] = useState('');

  // Scroll infinito: cuando el centinela se acerca a la pantalla se pide la siguiente página.
  useEffect(() => {
    const el = sentinel.current;
    if (!el || done || error || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver((entries) => { if (entries[0].isIntersecting) loadMore(); }, { rootMargin: '0px 0px 500px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [loadMore, done, error, items.length]);

  // Anuncio para lectores de pantalla y foco después de «Cargar más».
  useEffect(() => {
    if (total == null) return;
    const added = items.length - prevCount.current;
    if (added > 0) setAnnounce(`${prevCount.current === 0 ? 'Se muestran' : `Se cargaron ${added} restaurantes más. Se muestran`} ${items.length} de ${total}.`);
    prevCount.current = items.length;
    if (focusIndex.current != null && firstNew.current) { firstNew.current.focus(); focusIndex.current = null; }
  }, [items.length, total]);

  const choose = (id) => { if (id === category) return; prevCount.current = 0; setCategory(id); };
  const onMore = () => { focusIndex.current = items.length; loadMore(); };
  const openDetails = (r) => { lastOpener.current = document.activeElement; setOpen(r); };
  const closeDetails = () => { setOpen(null); lastOpener.current?.focus?.(); };
  const toList = () => document.getElementById('donde-comer')?.scrollIntoView({ block: 'start' });

  const pageStart = Math.max(0, items.length - PAGE);
  const skeletons = loading ? Math.min(PAGE, total == null ? 4 : Math.max(0, total - items.length) || 4) : 0;

  return (
    <Section id="donde-comer" aria-labelledby="donde-comer-title" tabIndex={-1}>
      <Leaves side="left" /><Leaves side="right" />
      <Inner>
        <Head>
          <h2 id="donde-comer-title">¿Dónde quieres comer?</h2>
          {total != null && <p aria-hidden="true">{items.length} de {total} lugares</p>}
        </Head>

        <Sample><strong>Contenido de ejemplo.</strong> Los restaurantes, ilustraciones, horarios y ubicaciones de esta sección son ficticios. Sirven para mostrar el diseño mientras la Alcaldía confirma el directorio oficial.</Sample>

        <Chips role="group" aria-label="Filtrar por tipo de lugar">
          {CATEGORIES.map(({ id, label, icon: Icon }) => (
            <Chip key={id} type="button" aria-pressed={category === id} aria-controls="lista-restaurantes" onClick={() => choose(id)}>
              {id !== 'todos' && <Icon size={16} />}{label}
            </Chip>
          ))}
        </Chips>

        <Feed id="lista-restaurantes" role="feed" aria-busy={loading} aria-labelledby="donde-comer-title">
          {items.map((r, i) => (
            <RestaurantCard
              key={`${category}-${r.id}`} r={r} index={i} setSize={total}
              delay={i >= pageStart ? (i - pageStart) * 70 : 0}
              ref={i === focusIndex.current ? firstNew : undefined}
              onOpen={openDetails}
            />
          ))}
          {Array.from({ length: skeletons }, (_, i) => <Skeleton key={`s${i}`} aria-hidden="true"><div /><span /><span /><span /></Skeleton>)}
        </Feed>
        <Sentinel ref={sentinel} aria-hidden="true" />

        <Foot>
          <p className="sr-only" role="status">{loading ? 'Cargando restaurantes…' : announce}</p>
          {error && <p role="alert">No se pudieron cargar más restaurantes. <button type="button" onClick={loadMore}>Reintentar</button></p>}
          {!done && !error && <button type="button" onClick={onMore} disabled={loading} aria-describedby="donde-comer-title">{loading ? 'Cargando…' : 'Cargar más restaurantes'}</button>}
          {done && items.length > 0 && (
            <>
              <p>Ya viste los {total} lugares de {category === 'todos' ? 'todas las categorías' : `«${CATEGORIES.find((c) => c.id === category).label}»`}.</p>
              <button type="button" onClick={toList}><ArrowUp size={16} />Volver a los filtros</button>
            </>
          )}
        </Foot>
      </Inner>
      <RestaurantDialog restaurant={open} onClose={closeDetails} />
    </Section>
  );
}
