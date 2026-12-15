import { useCallback, useRef, useState } from 'react';
import NavSpace from '@/components/ui/NavSpace';
import { RESTAURANTS, FEATURED, PRICE_LABEL } from './data';
import { useScrollSteps } from '@/hooks/useScrollSteps';
import {
  Wrapper, Stage, Backs, Shade, Main, Editorial, Info, BigNum, Aside, Postal, DirectoryArea,
  Controls, ControlRow, Bar, NavBox, Minis, Mini, pad, useActiveMiniInView, miniKeys,
} from '@/components/carousel/Carousel';
import { PrimaryButton } from '@/components/ui/Actions';
import RestaurantDialog from './components/RestaurantDialog';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { ArrowRight, ChevronLeft, ChevronRight, Clock, Pin, Pot, Storefront } from '@/components/ui/Icons';

/*
 * Portada y recorrido en una sola sección.
 * La forma (estilos, teclado de miniaturas) es compartida con Dónde dormir: components/carousel/Carousel.jsx.
 * Un único índice (`active`) decide fondo, ficha, consejo, contador, miniatura resaltada y ficha del diálogo.
 * El contenedor mide varias pantallas de alto y el escenario queda fijo (sticky): el scroll vertical avanza de parada.
 * El recorrido muestra hasta cuatro lugares destacados; «Ver todos los lugares para comer» convierte el área del
 * carrusel en el listado completo (PlaceDirectory), sin salir de la sección.
 */
const N = FEATURED.length;

/** Datos que muestra el listado: nombre, especialidad y sector (solo los que existen). */
const toPlace = (x) => ({
  id: x.id, name: x.name, photo: x.photo, photoAlt: x.photoAlt, kicker: [x.kind, x.category].filter(Boolean).join(' · '), raw: x,
  facts: [x.dish && { icon: <Pot size={14} />, text: x.dish }, x.sector && { icon: <Pin size={14} />, text: x.sector }].filter(Boolean),
});
const PLACES = RESTAURANTS.map(toPlace);

function RestaurantDetail({ raw: r }) {
  return (
    <>
      {r.description && <p className="desc">{r.description}</p>}
      <dl>
        {r.dish && <div><dt><Pot size={18} /><span className="sr-only">Especialidad</span></dt><dd><strong>Para probar:</strong> {r.dish}</dd></div>}
        {r.sector && <div><dt><Pin size={18} /><span className="sr-only">Ubicación</span></dt><dd>{r.sector === 'Sotaquirá' ? 'Sotaquirá, Boyacá' : `${r.sector}, Sotaquirá`}</dd></div>}
        {r.hours && <div><dt><Clock size={18} /><span className="sr-only">Horario</span></dt><dd>{r.hours}</dd></div>}
        {r.price ? <div><dt aria-hidden="true">$</dt><dd><span className="sr-only">Precio: </span>{PRICE_LABEL[r.price]}</dd></div> : null}
      </dl>
      <p className="note">Información y fotos de la guía SITUR Sotaquirá.</p>
    </>
  );
}

export default function GastronomiaSection() {
  const { wrapper, target, active, goTo } = useScrollSteps(N);
  const [open, setOpen] = useState(null);
  const [list, setList] = useState(false);
  const [preview, setPreview] = useState(null);
  const saved = useRef(0);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const minis = useRef(null);
  const btns = useRef([]);
  const r = FEATURED[active];
  const bgId = (list && preview) || r.id;

  // En móvil, la miniatura activa se mantiene a la vista dentro de la tira.
  useActiveMiniInView(minis, btns, active);

  const openList = () => { saved.current = active; setList(true); };
  // «Volver al recorrido»: regresa a la tarjeta que se estaba viendo al abrir el listado.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) goTo(saved.current);
    requestAnimationFrame(() => allBtn.current?.focus({ preventScroll: true }));
  }, [active, goTo]);

  const onKey = miniKeys(btns, N, goTo);

  return (
    <Wrapper n={N} ref={wrapper} aria-label="Gastronomía de Sotaquirá" role="region">
      <Stage ref={target} style={{ '--n': N }}>
        <Backs aria-hidden="true">
          {RESTAURANTS.map((x) => <img key={x.id} src={x.background} alt="" data-on={x.id === bgId} decoding="async" />)}
        </Backs>
        <Shade />

        <NavSpace area="auto" />

        <div style={{ display: 'contents' }}>
        <Main>
          <Editorial>
            <h2>Sabores que cuentan nuestra historia</h2>
            <p>Ruta del sabor · Restaurantes de la guía SITUR Sotaquirá</p>
          </Editorial>

          {list ? (
            <DirectoryArea>
              <PlaceDirectory
                id="gastro-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} lugares`} title="Todos los lugares para comer"
                items={PLACES} renderDetail={RestaurantDetail} onClose={closeList} onPreview={setPreview}
              />
            </DirectoryArea>
          ) : (
            <>
              <BigNum aria-hidden="true" key={`n${active}`}>{pad(active + 1)}</BigNum>
              <Aside>
                <Postal key={`p${active}`} aria-hidden="true">
                  <img src={r.photo} alt="" decoding="async" />
                  <figcaption>{r.dish}</figcaption>
                </Postal>
              </Aside>

              <Info>
                <div className="anim" key={r.id}>
                  <p className="tags"><span className="cat">{r.kind} · {r.category}</span></p>
                  <h3 id="parada-actual"><span className="sr-only">{r.kind} </span>{r.short}</h3>
                  <p className="dish"><Pot size={20} />{r.dish}</p>
                  <p className="desc">{r.description}</p>
                  <p className="meta">
                    <span><Pin size={16} />{r.sector}</span>
                    <span><Clock size={16} />{r.hours || 'Horario por confirmar'}</span>
                    <span>{r.price ? <b aria-hidden="true">{'$'.repeat(r.price)}</b> : null}<span className="sr-only">Precio: </span>{PRICE_LABEL[r.price || 0]}</span>
                  </p>
                </div>
                <div className="actions">
                  <PrimaryButton ref={openBtn} type="button" onClick={() => setOpen(r)} aria-haspopup="dialog" aria-describedby="parada-actual"><Storefront />Ver restaurante<ArrowRight /></PrimaryButton>
                </div>
              </Info>
            </>
          )}
        </Main>

        <Controls style={{ display: list ? 'none' : undefined }}>
          <ControlRow>
          <SeeAllButton ref={allBtn} type="button" onClick={openList}><SeeAllIcon size={18} />Ver todos los lugares para comer</SeeAllButton>
          <NavBox>
            <p className="count" aria-hidden="true">{pad(active + 1)}<small>/ {pad(N)}</small></p>
            <button type="button" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label="Restaurante anterior"><ChevronLeft /></button>
            <button type="button" onClick={() => goTo(active + 1)} disabled={active === N - 1} aria-label="Restaurante siguiente"><ChevronRight /></button>
          </NavBox>
          </ControlRow>
          <Bar aria-hidden="true"><i /></Bar>
          <Minis ref={minis} id="paradas" aria-label="Lugares destacados del recorrido" tabIndex={-1}>
            {FEATURED.map((x, i) => (
              <li key={x.id}>
                <Mini
                  ref={(el) => { btns.current[i] = el; }} type="button"
                  aria-current={i === active} onClick={() => goTo(i)} onKeyDown={(e) => onKey(e, i)}
                  aria-label={`Parada ${i + 1} de ${N}: ${x.name}, ${x.dish}`}
                >
                  <span className="ph"><img src={x.photo} alt="" decoding="async" /></span>
                  <span className="tx">
                    <span className="n">{pad(i + 1)}</span>
                    <strong>{x.short}</strong>
                    <span className="d">{x.dish}</span>
                  </span>
                </Mini>
              </li>
            ))}
          </Minis>
        </Controls>

        </div>
        <p className="sr-only" aria-live="polite">{list ? '' : `Parada ${active + 1} de ${N}: ${r.name}. ${r.dish}.`}</p>
      </Stage>
      <RestaurantDialog restaurant={open} onClose={() => setOpen(null)} />
    </Wrapper>
  );
}
