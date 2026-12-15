import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import styled from '@emotion/styled';
import { RESTAURANTS, FEATURED, PRICE_LABEL, GASTRO_STEP_SVH } from './data';
import { useStepScroll } from '@/components/ring/useStepScroll';
import { useRibbon } from '@/components/ring/useRibbon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import NavSpace from '@/components/ui/NavSpace';
import RingCarousel from '@/components/ring/RingCarousel';
import ScrollRail from '@/components/ring/ScrollRail';
import SceneLayers from '@/components/ring/SceneLayers';
import { Card, Kicker as BaseKicker, Name, Location, Summary, Services, Footer, Rate, useReveal } from '@/components/ring/DetailCard';
import { focusWhenShown, Section, Stage, AllRow, DirectoryArea, Intro, Title, Line, More, Sub, Note, useRingIntro } from '@/components/ring/RingLayout';
import { PrimaryButton } from '@/components/ui/Actions';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { ArrowRight, Clock, Pin, Pot, Storefront } from '@/components/ui/Icons';
import { FOTOS_PRUEBA } from '@/lib/fotosPrueba';

/*
 * Gastronomía con el mismo carrusel en anillo de Dónde dormir (components/ring/): título grande, ficha del
 * restaurante, «Ver todos los lugares para comer» y anillo de tarjetas; el fondo cambia con la tarjeta activa.
 * «Ver restaurante» abre la ficha completa y «Ver todos» el listado, ambos dentro de la sección.
 * Tono café cálido propio de la sección (--tint / --card-bg), en lugar del verde de Dónde dormir.
 */
/* La ficha de detalle (galería, qué probar, ubicación) se descarga solo cuando se va a abrir. */
const loadSheet = () => import('./sheet');
const RestaurantSheet = lazy(loadSheet);

const TONE = { '--tint': '16 10 5', '--card-bg': 'rgb(26 17 11 / .9)' };
const RING_LABELS = { list: 'Restaurantes destacados', prev: 'Restaurante anterior', next: 'Restaurante siguiente', pager: 'Paginación de restaurantes' };

/* El título de Gastronomía es más largo que el de Dónde dormir: en teléfonos bajos baja un punto para no quedar bajo la ficha. */
const GastroTitle = styled(Title)`@media (max-width: 699px) and (max-height: 700px) { font-size: 1.4rem; line-height: .98; }`;

/* En teléfonos estrechos la ficha muestra solo el tipo de lugar (la categoría sigue en «Ver todos»), para ganar una línea. */
const GastroKicker = styled(BaseKicker)`@media (max-width: 419px) { .cat { display: none; } }`;

/** Mismos campos que usan el anillo y el fondo: foto de tarjeta (`image`) y foto de fondo (`backdrop`). */
const toRing = (r) => ({ ...r, cardName: r.short, image: r.photo, position: '50% 50%', backdrop: r.background, backdropPosition: '50% 60%' });
const ALL = RESTAURANTS.map(toRing);
const STOPS = FEATURED.map(toRing);

/** Datos que muestra el listado: nombre, especialidad y sector (solo los que existen). */
const PLACES = RESTAURANTS.map((x) => ({
  id: x.id, name: x.name, photo: x.photo, photoAlt: x.photoAlt, kicker: [x.kind, x.category].filter(Boolean).join(' · '), raw: x,
  facts: [x.dish && { icon: <Pot size={14} />, text: x.dish }, x.sector && { icon: <Pin size={14} />, text: x.sector }].filter(Boolean),
}));

/** Ficha del restaurante elegido (misma ficha que la de los alojamientos). */
function GastroDetail({ r, onOpen, openRef, onPrefetch }) {
  const ref = useRef(null);
  useReveal(ref);
  return (
    <Card ref={ref} aria-live="polite" aria-label={`Restaurante seleccionado: ${r.name}`}>
      <GastroKicker data-reveal>{r.kind}{r.category && <span className="cat"> · {r.category}</span>}</GastroKicker>
      <Name data-reveal id={`gastro-${r.id}`}>{r.name}</Name>
      <Location data-reveal><Pin /> {r.sector === 'Sotaquirá' ? 'Sotaquirá, Boyacá' : `${r.sector}, Sotaquirá`}</Location>
      {r.description && <Summary data-reveal>{r.description}</Summary>}
      <Services data-reveal aria-label="Datos del restaurante">
        {r.dish && <li><Pot /><span className="sr-only">Para probar: </span>{r.dish}</li>}
        <li><Clock />{r.hours || 'Horario por confirmar'}</li>
      </Services>
      <Footer data-reveal>
        <Rate><small>Fuente: guía SITUR Sotaquirá</small><strong>{PRICE_LABEL[r.price || 0]}</strong></Rate>
        <PrimaryButton ref={openRef} type="button" onClick={onOpen} onPointerEnter={onPrefetch} onFocus={onPrefetch} aria-haspopup="dialog" aria-describedby={`gastro-${r.id}`}><Storefront />Ver restaurante<ArrowRight /></PrimaryButton>
      </Footer>
    </Card>
  );
}

export default function GastronomiaSection() {
  const sectionRef = useRef(null);
  const itemsRef = useRef([]);
  const listRef = useRef(null);
  const lock = useRef(false);
  const reduced = useReducedMotion();
  const [active, setActive] = useState(0);
  const [list, setList] = useState(false);
  const [sheet, setSheet] = useState(null);
  const saved = useRef(0);
  const allBtn = useRef(null);
  const openBtn = useRef(null);
  const opener = useRef(null);
  const sheetOpener = useRef(null);
  const n = STOPS.length;
  const r = STOPS[active];
  const bgIndex = Math.max(0, ALL.findIndex((x) => x.id === (sheet || r.id)));

  const { moveTo } = useRibbon({ count: n, itemsRef, containerRef: listRef, onChange: setActive, reduced });
  const { scrollToIndex } = useStepScroll({ sectionRef, count: n, onIndex: (i) => { if (!lock.current) moveTo(i); } });

  // Scroll y tarjeta siempre van juntos: elegir una tarjeta lleva el scroll a su tramo.
  const select = useCallback((i) => {
    lock.current = true;
    moveTo(i);
    const unlock = () => { lock.current = false; };
    scrollToIndex(i, unlock);
    setTimeout(unlock, 2400); // seguro si el usuario interrumpe el desplazamiento
  }, [moveTo, scrollToIndex]);

  // Secundaria: listado completo dentro de la sección.
  const openPanel = (from) => { saved.current = active; opener.current = from; setList(true); };
  // Principal (y cada tarjeta del listado): ficha de detalle encima de todo. Al cerrarla, el foco vuelve a quien la abrió
  // y el carrusel o el listado siguen donde estaban.
  const openSheet = (id, el) => { sheetOpener.current = el; setSheet(id); };
  const closeSheet = useCallback(() => { setSheet(null); focusWhenShown(() => sheetOpener.current); }, []);
  // «Volver al recorrido»: conserva la tarjeta que se estaba viendo y devuelve el foco al botón que abrió el panel.
  const closeList = useCallback(() => {
    setList(false);
    if (saved.current !== active) select(saved.current);
    focusWhenShown(() => opener.current?.current);
  }, [active, select]);

  useRingIntro(sectionRef);

  return (
    <Section ref={sectionRef} style={{ ...TONE, '--span': `${n * GASTRO_STEP_SVH}svh` }} aria-label="Gastronomía de Sotaquirá">
      <Stage data-list={list}>
        <SceneLayers items={ALL} active={bgIndex} reduced={reduced} />
        <NavSpace />
        <Intro>
          <GastroTitle>
            <Line><span data-mask style={{ display: 'block' }}>Sabores que cuentan</span></Line>
            <Line><span data-mask style={{ display: 'block' }}>nuestra <More>historia</More></span></Line>
          </GastroTitle>
          <Sub data-fade>La cocina de Sotaquirá, en los restaurantes de la guía SITUR.</Sub>
          <Note data-fade>{FOTOS_PRUEBA ? 'Restaurantes de la guía SITUR Sotaquirá · fotos de prueba (Unsplash) · horarios y precios por confirmar' : 'Restaurantes y fotos de la guía SITUR Sotaquirá · horarios y precios por confirmar'}</Note>
        </Intro>
        {list ? (
          <DirectoryArea>
            <PlaceDirectory
              id="gastro-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} lugares`} title="Todos los lugares para comer"
              items={PLACES} onOpenItem={(x, el) => openSheet(x.id, el)} onClose={closeList}
            />
          </DirectoryArea>
        ) : (
          <GastroDetail key={r.id} r={r} openRef={openBtn} onOpen={() => openSheet(r.id, openBtn.current)} onPrefetch={loadSheet} />
        )}
        {/* El anillo sigue montado (oculto) mientras se ve el listado: conserva su giro y sus medidas. */}
        <div style={{ display: list ? 'none' : 'contents' }}>
          <AllRow>
            <SeeAllButton ref={allBtn} type="button" onClick={() => openPanel(allBtn)}><SeeAllIcon size={18} />Ver todos los lugares para comer</SeeAllButton>
          </AllRow>
          <RingCarousel items={STOPS} active={active} onSelect={select} itemsRef={itemsRef} containerRef={listRef}
            describe={(x) => `${x.name}, ${x.dish || x.category}`} labels={RING_LABELS}
            caption={(x) => <em><small>{x.dish || x.category}</small></em>} />
        </div>
        <ScrollRail sectionRef={sectionRef} />
      </Stage>
      {sheet && (
        <Suspense fallback={null}>
          <RestaurantSheet restaurant={RESTAURANTS.find((x) => x.id === sheet)} onClose={closeSheet} />
        </Suspense>
      )}
    </Section>
  );
}
