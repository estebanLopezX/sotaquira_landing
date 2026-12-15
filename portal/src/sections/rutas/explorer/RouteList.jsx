import { useState } from 'react';
import styled from '@emotion/styled';
import { TRACKS, fmtKm, fmtGain, kmNumber } from '../tracks';
import { colorOf, minutesOf, levelOf, DISTANCE_BUCKETS, DURATION_BUCKETS, difficultyOptions, SORTS, MODE_SHORT } from './data';

const DIFFS = difficultyOptions();
const MODES = [...new Set(TRACKS.map((t) => t.mode))];

export const EMPTY_FILTERS = { mode: [], dist: [], diff: [], dur: [], fav: false, sort: 'orden' };

/** Aplica filtros y orden. Dentro de cada grupo las opciones se suman (o); entre grupos se combinan (y). */
export function applyFilters(f, favs) {
  const any = (sel, test) => !sel.length || sel.some(test);
  const list = TRACKS.filter((t) => any(f.mode, (m) => t.mode === m)
    && any(f.dist, (id) => DISTANCE_BUCKETS.find((b) => b.id === id).test(kmNumber(t)))
    && any(f.diff, (id) => DIFFS.find((d) => d.id === id).test(t))
    && any(f.dur, (id) => DURATION_BUCKETS.find((b) => b.id === id).test(minutesOf(t)))
    && (!f.fav || favs.includes(t.id)));
  const s = SORTS.find((x) => x.id === f.sort)?.fn;
  return s ? [...list].sort(s) : list;
}
export const activeCount = (f) => f.mode.length + f.dist.length + f.diff.length + f.dur.length + (f.fav ? 1 : 0);

const Wrap = styled.div`
  display: grid; gap: .7rem; align-content: start;
  .bar { display: flex; flex-wrap: wrap; gap: .4rem; align-items: center; }
  button.tog, select {
    min-height: 36px; padding: .3rem .75rem; border-radius: 999px; border: 1px solid rgb(246 247 244 / .3); background: rgb(255 255 255 / .06); cursor: pointer;
    font: 600 .76rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.warm};
  }
  select { max-width: 100%; }
  select option { color: #111; }
  button.tog[aria-expanded='true'] { border-color: ${({ theme }) => theme.color.gold}; }
  .badge { display: inline-grid; place-items: center; min-width: 1.2rem; height: 1.2rem; margin-left: .3rem; border-radius: 999px; background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; font-size: .66rem; font-weight: 800; }
  fieldset { border: 0; padding: 0; margin: 0; display: grid; gap: .3rem; }
  legend { font: 700 .62rem ${({ theme }) => theme.font.sans}; letter-spacing: .12em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; margin-bottom: .2rem; }
  .filters { display: grid; gap: .7rem; padding: .7rem; border-radius: 12px; background: rgb(255 255 255 / .04); border: 1px solid rgb(255 255 255 / .08); }
  .opts { display: flex; flex-wrap: wrap; gap: .3rem; }
  .opts label { position: relative; }
  .opts input { position: absolute; opacity: 0; width: 1px; height: 1px; }
  .opts span { display: inline-flex; align-items: center; min-height: 32px; padding: .2rem .65rem; border-radius: 999px; border: 1px solid rgb(246 247 244 / .25); font-size: .74rem; cursor: pointer; }
  .opts input:checked + span { background: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.deep}; border-color: ${({ theme }) => theme.color.gold}; font-weight: 700; }
  .opts input:focus-visible + span { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  .reset { justify-self: start; background: none; border: 0; padding: 0; color: ${({ theme }) => theme.color.goldLt}; text-decoration: underline; font-size: .74rem; cursor: pointer; min-height: 28px; }
  .count { font-size: .74rem; color: rgb(227 233 230 / .75); }
  ul.items { display: grid; gap: .45rem; }
  li.item {
    position: relative; display: grid; grid-template-columns: auto minmax(0, 1fr) auto; gap: .15rem .6rem; align-items: start; padding: .6rem .6rem .6rem .7rem; border-radius: 12px;
    background: rgb(255 255 255 / .04); border: 1px solid rgb(255 255 255 / .08); transition: border-color .2s, background .2s;
  }
  li.item:hover, li.item.on { border-color: rgb(201 162 39 / .7); background: rgb(201 162 39 / .1); }
  li.item:has(button.pick:focus-visible) { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  .sw { width: 10px; height: 10px; margin-top: .35rem; border-radius: 50%; border: 2px solid #0B1513; box-shadow: 0 0 0 1px rgb(255 255 255 / .3); }
  button.pick { all: unset; cursor: pointer; display: grid; gap: .2rem; min-width: 0; }
  button.pick::after { content: ''; position: absolute; inset: 0; border-radius: 12px; }
  .name { font: 400 .98rem/1.2 ${({ theme }) => theme.font.serif}; }
  .meta { font-size: .74rem; font-variant-numeric: tabular-nums; color: rgb(227 233 230 / .85); }
  .meta b { color: ${({ theme }) => theme.color.goldLt}; font-weight: 700; }
  .tags { font-size: .62rem; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; color: ${({ theme }) => theme.color.gold}; }
  .side { position: relative; z-index: 1; display: grid; gap: .15rem; justify-items: end; }
  .side button.star { width: 36px; height: 36px; border: 0; border-radius: 50%; background: none; color: ${({ theme }) => theme.color.goldLt}; font-size: 1.1rem; cursor: pointer; }
  .side label { display: inline-flex; align-items: center; gap: .25rem; font-size: .66rem; cursor: pointer; min-height: 28px; color: ${({ theme }) => theme.color.mist}; }
  .side input { accent-color: ${({ theme }) => theme.color.gold}; width: 15px; height: 15px; }
  .side button:focus-visible, .side label:has(input:focus-visible) { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  .empty { font-size: .82rem; padding: .8rem; border-radius: 10px; background: rgb(255 255 255 / .04); }
  button.cmp {
    display: inline-flex; align-items: center; justify-content: center; min-height: 40px; padding: .4rem 1rem; border: 0; border-radius: 999px; cursor: pointer;
    font: 700 .82rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.cocoaDk}; background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard});
  }
  button.cmp:disabled { opacity: .45; cursor: not-allowed; }
  button:focus-visible, select:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
`;

function Group({ legend, name, options, value, onChange }) {
  return (
    <fieldset>
      <legend>{legend}</legend>
      <div className="opts">
        {options.map((o) => (
          <label key={o.id}>
            <input type="checkbox" name={name} checked={value.includes(o.id)}
              onChange={(e) => onChange(e.target.checked ? [...value, o.id] : value.filter((v) => v !== o.id))} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Lista de recorridos con filtros, orden, favoritos y selección para comparar (máx. 3). */
export default function RouteList({ list, filters, setFilters, favs, onFav, selected, onSelect, compare, onCompare, onOpenCompare, onHover }) {
  const [open, setOpen] = useState(false);
  const n = activeCount(filters);
  const set = (k) => (v) => setFilters((f) => ({ ...f, [k]: v }));
  return (
    <Wrap>
      <div className="bar">
        <button type="button" className="tog" aria-expanded={open} aria-controls="filtros-recorridos" onClick={() => setOpen((o) => !o)}>
          Filtros{n > 0 && <span className="badge" aria-label={`${n} activos`}>{n}</span>}
        </button>
        <label>
          <span className="sr-only">Ordenar recorridos</span>
          <select value={filters.sort} onChange={(e) => set('sort')(e.target.value)}>
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </label>
      </div>
      {open && (
        <div className="filters" id="filtros-recorridos">
          <Group legend="Modalidad" name="mode" options={MODES.map((m) => ({ id: m, label: m }))} value={filters.mode} onChange={set('mode')} />
          <Group legend="Distancia" name="dist" options={DISTANCE_BUCKETS} value={filters.dist} onChange={set('dist')} />
          <Group legend="Dificultad (según la fuente)" name="diff" options={DIFFS} value={filters.diff} onChange={set('diff')} />
          <Group legend="Duración registrada" name="dur" options={DURATION_BUCKETS} value={filters.dur} onChange={set('dur')} />
          <fieldset>
            <legend>Favoritos</legend>
            <div className="opts"><label><input type="checkbox" checked={filters.fav} onChange={(e) => set('fav')(e.target.checked)} /><span>Solo mis favoritos ({favs.length})</span></label></div>
          </fieldset>
          {n > 0 && <button type="button" className="reset" onClick={() => setFilters((f) => ({ ...EMPTY_FILTERS, sort: f.sort }))}>Quitar filtros</button>}
        </div>
      )}
      <p className="count" role="status">{list.length === TRACKS.length ? `${list.length} recorridos` : `${list.length} de ${TRACKS.length} recorridos`} · el mapa muestra los mismos</p>
      {list.length === 0 && <p className="empty">Ningún recorrido cumple esos filtros.</p>}
      <ul className="items">
        {list.map((t) => {
          const fav = favs.includes(t.id), cmp = compare.includes(t.id);
          return (
            <li key={t.id} className={`item${selected === t.id ? ' on' : ''}`} onPointerEnter={() => onHover?.(t.id)} onPointerLeave={() => onHover?.(null)}>
              <span className="sw" style={{ background: colorOf(t.id) }} aria-hidden="true" />
              <button type="button" className="pick" data-pick={t.id} aria-pressed={selected === t.id} onClick={() => onSelect(t.id)}>
                <span className="tags">{MODE_SHORT[t.mode] || t.mode}{t.shape ? ` · ${t.shape}` : ''}{levelOf(t) ? ` · ${levelOf(t)}` : ''}{t.accessConfirmed === false ? ' · Acceso por confirmar' : ''}</span>
                <span className="name">{t.name}</span>
                <span className="meta"><b>{fmtKm(t)}</b> · +{fmtGain(t)} · {t.time || 'tiempo sin dato'}</span>
              </button>
              <div className="side">
                <button type="button" className="star" aria-pressed={fav} aria-label={`${fav ? 'Quitar de' : 'Guardar en'} favoritos: ${t.name}`} onClick={() => onFav(t.id)}>{fav ? '★' : '☆'}</button>
                <label><input type="checkbox" checked={cmp} disabled={!cmp && compare.length >= 3} onChange={() => onCompare(t.id)} />Comparar<span className="sr-only"> {t.name}</span></label>
              </div>
            </li>
          );
        })}
      </ul>
      <button type="button" className="cmp" disabled={compare.length < 2} onClick={onOpenCompare}>
        {compare.length < 2 ? 'Marque 2 o 3 para comparar' : `Comparar ${compare.length} recorridos`}
      </button>
    </Wrap>
  );
}
