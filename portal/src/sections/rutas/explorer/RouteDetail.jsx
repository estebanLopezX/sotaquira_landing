import styled from '@emotion/styled';
import { ChevronLeft } from '@/components/ui/Icons';
import { asset } from '@/lib/asset';
import { fmtKm, fmtGain } from '../tracks';
import { colorOf, levelOf, linkTo, meters } from './data';

const Box = styled.article`
  display: grid; gap: .9rem; align-content: start;
  button.back { justify-self: start; display: inline-flex; align-items: center; gap: .2rem; min-height: 36px; padding: .2rem .6rem .2rem .3rem; border: 0; border-radius: 999px; background: rgb(255 255 255 / .07); color: ${({ theme }) => theme.color.warm}; font: 600 .78rem ${({ theme }) => theme.font.sans}; cursor: pointer; }
  .chips { display: flex; flex-wrap: wrap; gap: .3rem; }
  .chip { font-size: .62rem; font-weight: 800; letter-spacing: .08em; text-transform: uppercase; padding: .16rem .55rem; border-radius: 999px; background: rgb(201 162 39 / .18); color: ${({ theme }) => theme.color.goldLt}; }
  .chip.warn { background: none; border: 1px dashed rgb(240 215 124 / .7); }
  h3 { font: 400 clamp(1.3rem, 2.2vw, 1.6rem)/1.15 ${({ theme }) => theme.font.serif}; display: flex; gap: .55rem; align-items: baseline; }
  h3 .sw { flex: none; width: 12px; height: 12px; border-radius: 50%; border: 2px solid #0B1513; transform: translateY(-.1em); }
  .desc { font-size: .84rem; color: rgb(246 247 244 / .85); }
  dl.facts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .4rem; }
  dl.facts div { padding: .45rem .6rem; border-radius: 10px; background: rgb(255 255 255 / .05); border: 1px solid rgb(255 255 255 / .07); }
  dl.facts dt { display: flex; justify-content: space-between; gap: .3rem; font-size: .62rem; letter-spacing: .05em; text-transform: uppercase; color: ${({ theme }) => theme.color.mist}; }
  dl.facts dd { margin-top: .1rem; font: 700 .95rem ${({ theme }) => theme.font.sans}; font-variant-numeric: tabular-nums; }
  dl.facts dd.pending { font-weight: 600; font-size: .8rem; color: rgb(227 233 230 / .7); }
  .o { font-size: .56rem; letter-spacing: .04em; text-transform: none; padding: 0 .35rem; border-radius: 4px; }
  .o.src { background: rgb(201 162 39 / .22); color: ${({ theme }) => theme.color.goldLt}; }
  .o.calc { background: rgb(79 179 217 / .2); color: #A9DDF0; }
  .note { font-size: .74rem; line-height: 1.4; color: rgb(227 233 230 / .78); }
  .note a { color: ${({ theme }) => theme.color.goldLt}; }
  .warn-box { padding: .55rem .7rem; border-radius: 10px; border: 1px dashed rgb(240 215 124 / .6); font-size: .76rem; line-height: 1.4; }
  h4 { font: 700 .66rem ${({ theme }) => theme.font.sans}; letter-spacing: .12em; text-transform: uppercase; color: ${({ theme }) => theme.color.goldLt}; margin-bottom: .35rem; }
  .acts { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: .4rem; }
  .acts a, .acts button {
    display: inline-flex; align-items: center; justify-content: center; gap: .35rem; min-height: 40px; padding: .35rem .6rem; border-radius: 10px; cursor: pointer; text-align: center;
    border: 1px solid rgb(246 247 244 / .28); background: rgb(255 255 255 / .06); color: ${({ theme }) => theme.color.warm}; font: 600 .76rem/1.15 ${({ theme }) => theme.font.sans}; text-decoration: none;
  }
  .acts a:hover, .acts button:not([aria-disabled='true']):hover { border-color: ${({ theme }) => theme.color.gold}; background: rgb(201 162 39 / .14); }
  .acts [aria-disabled='true'] { cursor: not-allowed; opacity: .55; border-style: dashed; }
  .acts [aria-pressed='true'] { border-color: ${({ theme }) => theme.color.gold}; color: ${({ theme }) => theme.color.goldLt}; }
  .acts small { display: block; font-size: .6rem; font-weight: 500; opacity: .85; }
  a:focus-visible, button:focus-visible { outline: 2px solid ${({ theme }) => theme.color.goldLt}; outline-offset: 2px; }
`;

const Fact = ({ label, value, origin }) => (
  <div>
    <dt>{label}{origin && <span className={`o ${origin === 'Fuente' ? 'src' : 'calc'}`}>{origin}</span>}</dt>
    <dd className={value ? undefined : 'pending'}>{value || 'Por confirmar'}</dd>
  </div>
);

async function copy(text) {
  // navigator.clipboard solo existe con HTTPS; en http se usa el método clásico.
  if (navigator.clipboard && window.isSecureContext) { await navigator.clipboard.writeText(text); return; }
  const ta = document.createElement('textarea');
  ta.value = text; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;opacity:0;left:-9999px';
  document.body.appendChild(ta); ta.select();
  const ok = document.execCommand('copy'); ta.remove();
  if (!ok) throw new Error('copy');
}

/**
 * Ficha detallada del recorrido elegido, con el origen de cada dato (Fuente / Calculado) y las acciones.
 * Lo que aún no está autorizado o verificado aparece desactivado con su motivo (no se oculta).
 */
export default function RouteDetail({ track: t, stats, fav, onFav, onBack, notify, children }) {
  const url = linkTo(t.id);
  const level = levelOf(t);
  const share = `https://wa.me/?text=${encodeURIComponent(`${t.name} · Recorridos GPS de Sotaquirá: ${url}`)}`;
  const onCopy = () => copy(url).then(() => notify('Enlace copiado')).catch(() => notify('No se pudo copiar. Enlace: ' + url));
  return (
    <Box aria-labelledby={`ficha-${t.id}`} data-ficha-recorrido={t.id}>
      {onBack && <button type="button" className="back" onClick={onBack}><ChevronLeft size={16} />Todos los recorridos</button>}
      <div className="chips">
        <span className="chip">{t.mode}</span>
        {t.shape && <span className="chip">{t.shape}</span>}
        {t.accessConfirmed === false && <span className="chip warn">Acceso por confirmar</span>}
      </div>
      <h3 id={`ficha-${t.id}`} tabIndex={-1}><span className="sw" style={{ background: colorOf(t.id) }} aria-hidden="true" />{t.name}</h3>
      <p className="desc">{t.origin}</p>

      {children}

      <dl className="facts">
        <Fact label="Distancia" value={fmtKm(t)} origin="Fuente" />
        <Fact label="Duración registrada" value={t.time || (t.source.provider === 'Wikiloc' ? 'Sin dato en la fuente' : null)} origin={t.time ? 'Fuente' : null} />
        <Fact label="Desnivel +" value={`${fmtGain(t)}`} origin="Fuente" />
        <Fact label="Desnivel −" value={stats?.down != null ? `≈ ${meters(stats.down)}` : null} origin={stats?.down != null ? 'Calculado' : null} />
        <Fact label="Altitud máx." value={stats?.max != null ? meters(stats.max) : null} origin={stats?.max != null ? 'Calculado' : null} />
        <Fact label="Altitud mín." value={stats?.min != null ? meters(stats.min) : null} origin={stats?.min != null ? 'Calculado' : null} />
        <Fact label="Dificultad" value={level} origin={level ? 'Fuente' : null} />
        <Fact label="Tipo" value={t.shape} origin={t.shape ? 'Fuente' : null} />
        <Fact label="Superficie" value={null} />
        <Fact label="Salida" value={t.start} origin={t.start ? 'Fuente' : null} />
      </dl>
      <p className="note">
        <b>Fuente</b>: dato publicado en {t.source.provider}. <b>Calculado</b>: obtenido del trazado simplificado; puede diferir de la fuente.
        {t.source.provider === 'Strava' && ' El trazado omite los primeros y últimos 300 m por privacidad.'}
        {' '}Fuente: <a href={t.source.url} target="_blank" rel="noopener noreferrer">{t.source.provider}{t.source.author ? ` · ${t.source.author}` : ''}<span className="sr-only"> (se abre en otra pestaña)</span></a>.
      </p>
      {t.accessConfirmed === false && (
        <p className="warn-box">Recorrido publicado por la comunidad. El acceso vigente (predios, caminos, permisos) está por confirmar: no es todavía un itinerario recomendado.</p>
      )}
      <div>
        <h4>Recomendaciones</h4>
        <p className="note">Por confirmar con la Alcaldía. Se publicarán solo recomendaciones verificadas para este recorrido.</p>
      </div>

      <div>
        <h4>Acciones</h4>
        <div className="acts">
          <button type="button" aria-pressed={fav} onClick={() => onFav(t.id)}>{fav ? '★ En favoritos' : '☆ Guardar en favoritos'}</button>
          <button type="button" onClick={onCopy}>Copiar enlace</button>
          <a href={share} target="_blank" rel="noopener noreferrer">Compartir por WhatsApp<span className="sr-only"> (se abre en otra pestaña)</span></a>
          <a href={t.source.url} target="_blank" rel="noopener noreferrer">Ver en {t.source.provider}<span className="sr-only"> (se abre en otra pestaña)</span></a>
          {t.gpx && (
            <a href={asset(t.gpx)} download={t.gpx.split('/').pop()} data-descargar-gpx>
              Descargar GPX<small>Simplificado · autor: {t.source.author || t.source.provider}</small>
            </a>
          )}
          <button type="button" aria-disabled="true" onClick={() => notify('Cómo llegar: punto de partida por confirmar')}>Cómo llegar (Maps / Waze)<small>Punto de partida por confirmar</small></button>
        </div>
      </div>
    </Box>
  );
}
