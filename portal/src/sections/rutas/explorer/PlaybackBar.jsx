import styled from '@emotion/styled';
import { SPEEDS } from './usePlayback';
import { pointAt, km1 } from './data';

const Bar = styled.div`
  display: grid; gap: .5rem;
  .ctl { display: flex; flex-wrap: wrap; align-items: center; gap: .45rem; }
  button.play {
    display: inline-flex; align-items: center; gap: .45rem; min-height: 40px; padding: .4rem 1rem .4rem .8rem; border: 0; border-radius: 999px; cursor: pointer;
    font: 700 .84rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.cocoaDk}; background: linear-gradient(180deg, #E6C14E, ${({ theme }) => theme.color.mustard});
  }
  button.sm, select {
    min-height: 36px; padding: .3rem .7rem; border-radius: 999px; border: 1px solid rgb(246 247 244 / .3); background: rgb(255 255 255 / .06); cursor: pointer;
    font: 600 .76rem ${({ theme }) => theme.font.sans}; color: ${({ theme }) => theme.color.warm};
  }
  select option { color: #111; }
  label.chk { display: inline-flex; align-items: center; gap: .35rem; font-size: .76rem; cursor: pointer; min-height: 36px; }
  label.chk input { accent-color: ${({ theme }) => theme.color.gold}; width: 16px; height: 16px; }
  button:focus-visible, select:focus-visible, label.chk:has(input:focus-visible) { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
  dl { display: grid; grid-template-columns: repeat(4, minmax(0, 1fr)); gap: .3rem; }
  dl div { padding: .35rem .45rem; border-radius: 8px; background: rgb(255 255 255 / .05); }
  dt { font-size: .6rem; letter-spacing: .06em; text-transform: uppercase; color: ${({ theme }) => theme.color.mist}; }
  dd { font: 700 .86rem ${({ theme }) => theme.font.sans}; font-variant-numeric: tabular-nums; }
  .sim { font-size: .66rem; color: rgb(227 233 230 / .65); }
`;

const PlayIco = () => <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l12.5-7.5z" fill="currentColor" /></svg>;
const PauseIco = () => <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.5 4.5h4v15h-4zM13.5 4.5h4v15h-4z" fill="currentColor" /></svg>;

/** Controles de la reproducción animada y lectura de avance (distancias aprox., escaladas a la fuente). */
export default function PlaybackBar({ pb, gpx, stats, follow, onFollow }) {
  const pts = gpx.points, total = pts[pts.length - 1].d;
  const pos = pb.pos ?? 0;
  const p = pointAt(pts, pos);
  const label = pb.playing ? 'Pausar' : pb.pos == null ? 'Reproducir recorrido' : pb.pos >= total ? 'Volver a reproducir' : 'Continuar';
  return (
    <Bar>
      <div className="ctl">
        <button type="button" className="play" onClick={pb.playing ? pb.pause : pb.play} aria-label={label}>
          {pb.playing ? <PauseIco /> : <PlayIco />}{label}
        </button>
        {pb.pos != null && <button type="button" className="sm" onClick={pb.restart}>Reiniciar</button>}
        {pb.pos != null && <button type="button" className="sm" onClick={pb.stop}>Quitar</button>}
        <label>
          <span className="sr-only">Velocidad de la reproducción</span>
          <select value={pb.speed} onChange={(e) => pb.setSpeed(+e.target.value)}>
            {SPEEDS.map((s) => <option key={s} value={s}>{s.toLocaleString('es-CO')}×</option>)}
          </select>
        </label>
        <label className="chk"><input type="checkbox" checked={follow} onChange={(e) => onFollow(e.target.checked)} />Seguir con la cámara</label>
      </div>
      {pb.pos != null && (
        <dl aria-live="off" data-avance>
          <div><dt>Recorrido</dt><dd>{km1(pos * stats.scale)} km</dd></div>
          <div><dt>Restante</dt><dd>{km1((total - pos) * stats.scale)} km</dd></div>
          <div><dt>Altitud</dt><dd>{p.ele != null ? `${Math.round(p.ele).toLocaleString('es-CO')} m` : '—'}</dd></div>
          <div><dt>Avance</dt><dd>{Math.round((pos / total) * 100)} %</dd></div>
        </dl>
      )}
      <p className="sim">Simulación: el marcador avanza a ritmo constante; no muestra el tiempo ni la velocidad reales.</p>
    </Bar>
  );
}
