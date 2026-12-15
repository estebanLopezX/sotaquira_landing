import { Suspense, lazy, useCallback, useRef, useState } from 'react';
import { LODGINGS, FEATURED_LODGINGS, STAY_STEP_SVH, formatCop, priceLabel } from './data';
import { AMENITIES } from './components/amenities';
import { useStepScroll } from '@/components/ring/useStepScroll';
import { useRibbon } from '@/components/ring/useRibbon';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import NavSpace from '@/components/ui/NavSpace';
import StayDetail from './components/StayDetail';
import RingCarousel from '@/components/ring/RingCarousel';
import ScrollRail from '@/components/ring/ScrollRail';
import SceneLayers from '@/components/ring/SceneLayers';
import PlaceDirectory, { SeeAllButton, SeeAllIcon } from '@/components/directory/PlaceDirectory';
import { Building } from '@/components/ui/Icons';
import { focusWhenShown, Section, Stage, AllRow, DirectoryArea, Intro, Title, Line, More, Sub, Note, useRingIntro } from '@/components/ring/RingLayout';
import { FOTOS_PRUEBA } from '@/lib/fotosPrueba';

/* La ficha de detalle (galería, servicios, ubicación) se descarga solo cuando se va a abrir. */
const loadSheet = () => import('./sheet');
const LodgingSheet = lazy(loadSheet);

const RING_LABELS = { list: 'Alojamientos disponibles', prev: 'Alojamiento anterior', next: 'Alojamiento siguiente', pager: 'Paginación de alojamientos' };

/** Datos del listado: nombre, tipo y hasta dos servicios distintivos (solo los que existen). */
const PLACES = LODGINGS.map((l) => ({
  id: l.id, name: l.name, photo: l.image, position: l.position, kicker: l.type, raw: l,
  facts: [
    l.type && { icon: <Building size={14} />, text: l.type },
    ...(l.amenities || []).slice(0, 2).filter((k) => AMENITIES[k]).map((k) => ({ icon: AMENITIES[k].icon, text: AMENITIES[k].label })),
  ].filter(Boolean),
}));

export default function StayHero() {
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
  const n = FEATURED_LODGINGS.length;
  const bgIndex = Math.max(0, LODGINGS.findIndex((l) => l.id === (sheet || FEATURED_LODGINGS[active].id)));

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
    <Section ref={sectionRef} style={{ '--span': `${n * STAY_STEP_SVH}svh` }} aria-label="Dónde dormir en Sotaquirá">
      <Stage data-list={list}>
        <SceneLayers items={LODGINGS} active={bgIndex} reduced={reduced} />
        <NavSpace />
        <Intro>
          <Title>
            <Line><span data-mask style={{ display: 'block' }}>Quédate</span></Line>
            <Line><span data-mask style={{ display: 'block' }}>un poco <More>más</More></span></Line>
          </Title>
          <Sub data-fade>Descansa rodeado de la tranquilidad de nuestras montañas.</Sub>
          <Note data-fade>{FOTOS_PRUEBA ? 'Alojamientos de la guía SITUR Sotaquirá · fotos de prueba (Unsplash) · tarifas por confirmar' : 'Alojamientos y fotos de la guía SITUR Sotaquirá · tarifas por confirmar'}</Note>
        </Intro>
        {list ? (
          <DirectoryArea>
            <PlaceDirectory
              id="dormir-todos" kicker={`Guía SITUR Sotaquirá · ${PLACES.length} alojamientos`} title="Todos los alojamientos"
              items={PLACES} onOpenItem={(x, el) => openSheet(x.id, el)} onClose={closeList}
            />
          </DirectoryArea>
        ) : (
          <StayDetail key={FEATURED_LODGINGS[active].id} lodging={FEATURED_LODGINGS[active]}
            openRef={openBtn} onOpen={() => openSheet(FEATURED_LODGINGS[active].id, openBtn.current)} onPrefetch={loadSheet} />
        )}
        {/* El anillo sigue montado (oculto) mientras se ve el listado: conserva su giro y sus medidas. */}
        <div style={{ display: list ? 'none' : 'contents' }}>
          <AllRow>
            <SeeAllButton ref={allBtn} type="button" onClick={() => openPanel(allBtn)}><SeeAllIcon size={18} />Ver todos los alojamientos</SeeAllButton>
          </AllRow>
          <RingCarousel items={FEATURED_LODGINGS} active={active} onSelect={select} itemsRef={itemsRef} containerRef={listRef}
            describe={(l) => `${l.name}, ${l.type}, ${priceLabel(l)}`} labels={RING_LABELS}
            caption={(l) => (l.price ? <em>${formatCop(l.price)} <small>COP</small> / noche</em> : <em><small>{l.type}</small></em>)} />
        </div>
        <ScrollRail sectionRef={sectionRef} />
      </Stage>
      {sheet && (
        <Suspense fallback={null}>
          <LodgingSheet lodging={LODGINGS.find((l) => l.id === sheet)} onClose={closeSheet} />
        </Suspense>
      )}
    </Section>
  );
}
