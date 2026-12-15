import { useCallback, useRef, useState } from 'react';
import NavSpace from '@/components/ui/NavSpace';
import { useScrollSteps } from '@/hooks/useScrollSteps';
import {
  Wrapper, Stage, Backs, Shade, Main, Editorial, Info, BigNum, Aside, Postal, DirectoryArea,
  Controls, ControlRow, Bar, NavBox, Minis, Mini, pad, useActiveMiniInView, miniKeys,
} from '@/components/carousel/Carousel';
import { PrimaryButton } from '@/components/ui/Actions';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { ArrowRight, Building, ChevronLeft, ChevronRight, HomeHeart, Pin } from '@/components/ui/Icons';
import { LODGINGS, FEATURED_LODGINGS, formatCop } from './data';
import { AMENITIES } from './components/amenities';

/*
 * Dónde dormir con el mismo carrusel que Gastronomía (components/carousel/Carousel.jsx):
 * información y «Conocer alojamiento» a la izquierda, foto del alojamiento enmarcada a la derecha,
 * contador, flechas, barra de avance y miniaturas abajo. Un único índice (`active`) decide fondo, postal,
 * ficha, contador y miniatura resaltada, así todo cambia a la vez.
 * «Conocer alojamiento» abre la ficha completa y «Ver todos los alojamientos» el listado, ambos dentro de la sección.
 */
const N = FEATURED_LODGINGS.length;
/* Mismo tono verde de montaña que tenía la sección (no el café de Gastronomía). */
const TINT = { '--tint': '8 16 14', '--bg': '#14211F' };

/** Datos del listado: nombre, tipo y hasta dos servicios distintivos (solo los que existen). */
const PLACES = LODGINGS.map((l) => ({
  id: l.id, name: l.name, photo: l.image, position: l.position, kicker: l.type, raw: l,
  facts: [
    l.type && { icon: <Building size={14} />, text: l.type },
    ...(l.amenities || []).slice(0, 2).filter((k) => AMENITIES[k]).map((k) => ({ icon: AMENITIES[k].icon, text: AMENITIES[k].label })),
  ].filter(Boolean),
}));

function LodgingDetail({ raw: l }) {
  return (
    <>
      {l.location && <p style={{ display: 'flex', alignItems: 'center', gap: '.4rem', fontSize: '.92rem' }}><Pin size={16} />{l.location}</p>}
      {l.summary && <p className="desc">{l.summary}</p>}
      {l.amenities?.length > 0 && (
        <ul className="chips" aria-label="Servicios">
          {l.amenities.filter((k) => AMENITIES[k]).map((k) => <li key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</li>)}
        </ul>
      )}
      <p className="note">Fuente: guía SITUR Sotaquirá · Tarifa por confirmar con el alojamiento.</p>
    </>
  );
}

export default function HospedajeSection() {
  const { wrapper, target, active, goTo } = useScrollSteps(N);
  const [list, setList] = useState(false);
  const [preview, setPreview] = useState(null);
  const [initial, setInitial] = useState(null);
  const saved = useRef(0);
  const opener = useRef(null);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const minis = useRef(null);
  const btns = useRef([]);
  const l = FEATURED_LODGINGS[active];
  const bgId = (list && preview) || l.id;

  // En móvil, la miniatura activa se mantiene a la vista dentro de la tira (que también se recorre con el dedo).
  useActiveMiniInView(minis, btns, active);
  const onKey = miniKeys(btns, N, goTo);

  // Principal: ficha del alojamiento que se muestra. Secundaria: listado completo. Ambas dentro de la sección.
  const openPanel = (id, from) => { saved.current = active; opener.current = from; setInitial(id); setList(true); };
  // «Volver al recorrido»: conserva el alojamiento que se estaba viendo y devuelve el foco al botón que abrió el panel.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) goTo(saved.current);
    requestAnimationFrame(() => opener.current?.current?.focus({ preventScroll: true }));
  }, [active, goTo]);

  const services = (l.amenities || []).filter((k) => AMENITIES[k]).slice(0, 3);

  return (
    <Wrapper n={N} ref={wrapper} style={TINT} aria-label="Dónde dormir en Sotaquirá" role="region">
      <Stage ref={target} style={{ '--n': N }}>
        <Backs aria-hidden="true">
          {LODGINGS.map((x) => (
            <img key={x.id} src={x.backdrop} alt="" data-on={x.id === bgId} decoding="async"
              loading={x.id === bgId ? 'eager' : 'lazy'} style={{ objectPosition: x.backdropPosition }} />
          ))}
        </Backs>
        <Shade />

        <NavSpace area="auto" />

        <Main>
          <Editorial>
            <h2>Quédate un poco más</h2>
            <p>Alojamientos y fotos de la guía SITUR Sotaquirá · tarifas por confirmar</p>
          </Editorial>

          {list ? (
            <DirectoryArea>
              <PlaceDirectory
                id="dormir-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} alojamientos`} title="Todos los alojamientos"
                items={PLACES} renderDetail={LodgingDetail} onClose={closeList} onPreview={setPreview} initialId={initial}
              />
            </DirectoryArea>
          ) : (
            <>
              <BigNum aria-hidden="true" key={`n${active}`}>{pad(active + 1)}</BigNum>
              <Aside>
                <Postal key={`p${active}`} aria-hidden="true">
                  <img src={l.image} alt="" decoding="async" style={{ objectPosition: l.position }} />
                  <figcaption>{l.type}</figcaption>
                </Postal>
              </Aside>

              <Info>
                <div className="anim" key={l.id}>
                  <p className="tags"><span className="cat">{l.type}</span></p>
                  <h3 id="dormir-actual">{l.name}</h3>
                  <p className="dish"><Pin size={20} />{l.location}</p>
                  {l.summary && <p className="desc">{l.summary}</p>}
                  <p className="meta">
                    {services.map((k) => <span key={k}>{AMENITIES[k].icon}{AMENITIES[k].label}</span>)}
                    <span>{l.price ? `Desde $${formatCop(l.price)} COP / noche` : 'Tarifa por confirmar'}</span>
                  </p>
                </div>
                <div className="actions">
                  <PrimaryButton ref={openBtn} type="button" onClick={() => openPanel(l.id, openBtn)} aria-describedby="dormir-actual">
                    <HomeHeart />Conocer alojamiento<ArrowRight />
                  </PrimaryButton>
                </div>
              </Info>
            </>
          )}
        </Main>

        <Controls style={{ display: list ? 'none' : undefined }}>
          <ControlRow>
            <SeeAllButton ref={allBtn} type="button" onClick={() => openPanel(null, allBtn)}><SeeAllIcon size={18} />Ver todos los alojamientos</SeeAllButton>
            <NavBox>
              <p className="count" aria-hidden="true">{pad(active + 1)}<small>/ {pad(N)}</small></p>
              <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Alojamiento anterior"><ChevronLeft /></button>
              <button type="button" onClick={() => goTo(active + 1)} disabled={active === N - 1} aria-label="Alojamiento siguiente"><ChevronRight /></button>
            </NavBox>
          </ControlRow>
          <Bar aria-hidden="true"><i /></Bar>
          <Minis ref={minis} aria-label="Alojamientos destacados" tabIndex={-1}>
            {FEATURED_LODGINGS.map((x, i) => (
              <li key={x.id}>
                <Mini
                  ref={(el) => { btns.current[i] = el; }} type="button"
                  aria-current={i === active} onClick={() => goTo(i)} onKeyDown={(e) => onKey(e, i)}
                  aria-label={`Alojamiento ${i + 1} de ${N}: ${x.name}, ${x.type}`}
                >
                  <span className="ph"><img src={x.image} alt="" decoding="async" style={{ objectPosition: x.position }} /></span>
                  <span className="tx">
                    <span className="n">{pad(i + 1)}</span>
                    <strong>{x.name}</strong>
                    <span className="d">{x.type}</span>
                  </span>
                </Mini>
              </li>
            ))}
          </Minis>
        </Controls>

        <p className="sr-only" aria-live="polite">{list ? '' : `Alojamiento ${active + 1} de ${N}: ${l.name}. ${l.type}.`}</p>
      </Stage>
    </Wrapper>
  );
}
